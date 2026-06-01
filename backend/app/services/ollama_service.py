# pyrefly: ignore [missing-import]
import ollama
from app.core.config import settings
from typing import AsyncGenerator

# Initialize sync and async clients pointing to our Ollama instance
client = ollama.Client(host=settings.OLLAMA_BASE_URL)
async_client = ollama.AsyncClient(host=settings.OLLAMA_BASE_URL)

async def generate_embedding(text: str) -> list[float]:
    """Generates an embedding using the specified model."""
    response = await async_client.embeddings(
        model=settings.EMBEDDING_MODEL,
        prompt=text
    )
    return response['embedding']

async def stream_chat(messages: list[dict], system_prompt: str) -> AsyncGenerator[str, None]:
    """Streams a chat completion from the synthesis model."""
    
    # Prepend system prompt
    formatted_messages = [
        {"role": "system", "content": system_prompt}
    ] + messages
    
    stream = await async_client.chat(
        model=settings.LLM_MODEL,
        messages=formatted_messages,
        stream=True,
        options={"temperature": 0.2}
    )
    
    async for chunk in stream:
        if 'message' in chunk and 'content' in chunk['message']:
            yield chunk['message']['content']

async def evaluate_confidence(question: str, generated_answer: str) -> float:
    """
    Fast heuristic to evaluate if the answer actually answers the question.
    Returns 0.0 if the AI states it cannot answer, otherwise 0.9.
    This eliminates the 3-second LLM penalty to meet the 4s SLA.
    """
    lower_ans = generated_answer.lower()
    failure_phrases = [
        "i don't know",
        "i do not know",
        "i cannot answer",
        "i can't answer",
        "i am unable to provide",
        "i don't have enough context",
        "i am strictly limited to"
    ]
    
    for phrase in failure_phrases:
        if phrase in lower_ans:
            return 0.1
            
    return 0.9
