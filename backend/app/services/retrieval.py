from sentence_transformers import CrossEncoder
from app.db.supabase import supabase_client
from app.core.config import settings
from app.services.ollama_service import generate_embedding
import logging

logger = logging.getLogger(__name__)

# Load reranker model (this downloads it once on startup and keeps it in memory)
try:
    reranker = CrossEncoder(settings.RERANKER_MODEL, max_length=512)
except Exception as e:
    logger.warning(f"Could not load CrossEncoder model. Reranking will be disabled. Error: {e}")
    reranker = None

async def retrieve_and_rerank(query: str, top_k: int = 3) -> list[dict]:
    """
    1. Generates embedding for query
    2. Calls Supabase RPC for Hybrid Search (BM25 + Vector + RRF)
    3. Reranks the results using CrossEncoder
    """
    try:
        # 1. Generate embedding
        query_embedding = await generate_embedding(query)
        
        # Zero-pad or truncate to 384 dimensions to match cloud DB schema
        if query_embedding:
            if len(query_embedding) > 384:
                query_embedding = query_embedding[:384]
            else:
                query_embedding = query_embedding + [0.0] * (384 - len(query_embedding))

        
        # 2. Vector search via RPC (Not Hybrid, simple pgvector search)
        rpc_response = supabase_client.rpc(
            'match_kb_chunks',
            {
                'query_embedding': query_embedding,
                'match_count': 15 # get top 15 from vector
            }
        ).execute()
        
        results = rpc_response.data
        if not results:
            return []
            
        # 3. Rerank using CrossEncoder
        if reranker:
            # Prepare pairs of (query, chunk_content)
            pairs = [[query, doc['content']] for doc in results]
            
            # Predict scores
            scores = reranker.predict(pairs)
            
            # Assign scores to results and filter out irrelevant ones
            valid_results = []
            for idx, doc in enumerate(results):
                score = float(scores[idx])
                doc['rerank_score'] = score
                # ms-marco logits > 0 generally indicate relevance. 
                # If it's below 0, it's irrelevant and we shouldn't show it to the LLM.
                if score > 0.0:
                    valid_results.append(doc)
                
            valid_results.sort(key=lambda x: x['rerank_score'], reverse=True)
            return valid_results[:top_k]
        else:
            # Fallback if reranker is disabled
            valid_results = [doc for doc in results if doc.get('similarity', 0) > 0.4]
            return valid_results[:top_k]
        
    except Exception as e:
        logger.error(f"Error in retrieve_and_rerank: {e}")
        return []
