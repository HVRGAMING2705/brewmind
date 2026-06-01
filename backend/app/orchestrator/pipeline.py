from app.services.retrieval import retrieve_and_rerank
from app.services.ollama_service import stream_chat, evaluate_confidence
from app.workers.celery_app import celery_app
from typing import AsyncGenerator
import json

SYSTEM_PROMPT = """You are BrewMind AI, the intelligent support assistant for BrewContent (https://app.brewcontent.ai).

CRITICAL INSTRUCTION:
- Answer questions based strictly on the provided Knowledge Base context below. 
- If the context does not contain the answer, politely refuse and state you can only answer questions related to BrewContent.
- Format your answers with a Markdown Heading, a 1-sentence intro, and numbered steps with bold action titles.

Context from Knowledge Base:
{context}
"""

GREETING_PROMPT = """You are BrewMind AI, the intelligent support assistant for BrewContent.
The user just said hello. 
Respond with a friendly, conversational 1-sentence greeting. Ask how you can help them with BrewContent.
DO NOT use markdown, lists, or headers. Keep it brief.
"""

async def process_chat_query(messages: list[dict], session_id: str) -> AsyncGenerator[str, None]:
    """
    Orchestrates the RAG pipeline.
    Yields JSON chunks containing stream delta, state, and metadata.
    """
    # 1. Get the latest user query
    user_query = messages[-1]['content'].strip().lower()
    
    # 2. Short-circuit greetings to avoid RAG hallucination
    greetings = ["hello", "hi", "hey", "good morning", "good afternoon", "good evening", "sup", "yo"]
    if user_query in greetings or len(user_query) < 5:
        yield json.dumps({"type": "status", "data": "Saying hello..."}) + "\n"
        async for chunk in stream_chat(messages, GREETING_PROMPT):
            yield json.dumps({"type": "chunk", "data": chunk}) + "\n"
        return
        
    # Send initial status
    yield json.dumps({"type": "status", "data": "Searching Knowledge Base..."}) + "\n"
    
    # 3. Retrieve & Rerank
    results = await retrieve_and_rerank(user_query, top_k=3)

    # Format context
    context_text = ""
    sources = []
    for i, res in enumerate(results):
        context_text += f"\n--- Document {i+1} ---\nTitle: {res.get('title', 'Unknown')}\n{res['content']}\n"
        sources.append({
            "title": res.get("title"),
            "url": res.get("url"),
            "similarity": res.get("similarity"),
            "rerank_score": res.get("rerank_score")
        })
        
    yield json.dumps({"type": "sources", "data": sources}) + "\n"
    
    # 3. Formulate Prompt and Stream Synthesis
    prompt_with_context = SYSTEM_PROMPT.format(context=context_text)
    
    yield json.dumps({"type": "status", "data": "Synthesizing answer..."}) + "\n"
    
    full_answer = ""
    async for chunk in stream_chat(messages, prompt_with_context):
        full_answer += chunk
        yield json.dumps({"type": "chunk", "data": chunk}) + "\n"
        
    # 4. Evaluate Confidence (Async, non-blocking to the stream, but here we await for simplicity)
    yield json.dumps({"type": "status", "data": "Evaluating answer confidence..."}) + "\n"
    confidence = await evaluate_confidence(user_query, full_answer)
    
    requires_escalation = confidence < 0.6
    
    if requires_escalation:
        # Automatically log unresolved query to Notion Review Queue
        celery_app.send_task(
            "app.workers.tasks.auto_heal_knowledge.run",
            kwargs={"question": user_query}
        )
    else:
        # Log successful AI resolution to CRM
        from app.db.supabase import supabase_client
        try:
            # We don't have user email easily in pipeline context unless passed in, 
            # so we'll log as "anonymous" or "user_query" for now. 
            # Ideally session metadata is passed, but for MVP stats this works.
            import uuid
            supabase_client.table('support_tickets').insert({
                "ticket_ref": f"TKT-{str(uuid.uuid4())[:8].upper()}",
                "name": "BrewMind Auto-Resolve",
                "email": "auto-resolved@brewmind.ai",
                "issue_summary": user_query[:100],
                "original_question": user_query,
                "status": "auto_solved"
            }).execute()
        except Exception as e:
            print(f"Failed to log auto_solved ticket: {e}")
        
    # 5. Final metadata
    yield json.dumps({
        "type": "done",
        "data": {
            "confidence_score": confidence,
            "requires_escalation": requires_escalation
        }
    }) + "\n"
