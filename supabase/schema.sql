-- Enable pgvector extension
create extension if not exists vector;

-- Table for storing Knowledge Base articles scraped from Notion/React
create table kb_articles (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text unique not null,
  title text not null,
  content text not null,
  url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table for storing chunks and their vectors
create table kb_chunks (
  id uuid primary key default gen_random_uuid(),
  article_id uuid references kb_articles(id) on delete cascade,
  content text not null,
  embedding vector(768), -- nomic-embed-text generates 768-dimensional embeddings
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for vector search (HNSW index for fast approximate nearest neighbor search)
create index on kb_chunks using hnsw (embedding vector_cosine_ops);

-- Support Tickets (Escalations)
create table support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_email text,
  question text not null,
  context text,
  status text default 'open', -- open, in_progress, resolved, escalated
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Chat History Logging
create table chat_logs (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  user_message text not null,
  bot_response text not null,
  confidence_score float,
  escalated boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Function for hybrid search (Vector + Keyword BM25)
create or replace function match_kb_chunks(
  query_embedding vector(768),
  query_text text,
  match_count int default 10,
  full_text_weight float default 1,
  semantic_weight float default 1,
  rrf_k int default 50
)
returns table (
  id uuid,
  article_id uuid,
  content text,
  title text,
  url text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  with semantic_search as (
    select
      kb_chunks.id,
      rank() over (order by kb_chunks.embedding <=> query_embedding) as semantic_rank
    from kb_chunks
    order by kb_chunks.embedding <=> query_embedding
    limit match_count
  ),
  keyword_search as (
    select
      kb_chunks.id,
      rank() over (order by ts_rank_cd(to_tsvector('english', kb_chunks.content), plainto_tsquery('english', query_text)) desc) as keyword_rank
    from kb_chunks
    where to_tsvector('english', kb_chunks.content) @@ plainto_tsquery('english', query_text)
    order by ts_rank_cd(to_tsvector('english', kb_chunks.content), plainto_tsquery('english', query_text)) desc
    limit match_count
  )
  select
    c.id,
    c.article_id,
    c.content,
    a.title,
    a.url,
    -- Reciprocal Rank Fusion
    coalesce(1.0 / (rrf_k + ss.semantic_rank), 0.0) * semantic_weight +
    coalesce(1.0 / (rrf_k + ks.keyword_rank), 0.0) * full_text_weight as similarity
  from kb_chunks c
  join kb_articles a on c.article_id = a.id
  full outer join semantic_search ss on ss.id = c.id
  full outer join keyword_search ks on ks.id = c.id
  where ss.id is not null or ks.id is not null
  order by similarity desc
  limit match_count;
end;
$$;
