-- pgvector storage for document retrieval.
create extension if not exists vector;

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

-- RLS is enabled with no policies: only the service role key (server-side) can
-- read or write. Add policies if the anon/authenticated roles need access.
alter table public.documents enable row level security;

create index if not exists documents_embedding_idx
  on public.documents using hnsw (embedding vector_cosine_ops);

create or replace function public.match_documents(
  query_embedding vector(1536),
  match_count int default 5
)
returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity double precision
)
language sql
stable
as $$
  select
    d.id,
    d.content,
    d.metadata,
    1 - (d.embedding <=> query_embedding) as similarity
  from public.documents d
  where d.embedding is not null
  order by d.embedding <=> query_embedding
  limit greatest(match_count, 1);
$$;
