create extension if not exists pgcrypto;

create table if not exists chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  anon_session_id text,
  title text not null default 'New chat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chats_owner_check check (
    (user_id is not null and anon_session_id is null) or
    (user_id is null and anon_session_id is not null)
  )
);

create index if not exists chats_user_id_idx on chats(user_id, updated_at desc);
create index if not exists chats_anon_session_id_idx on chats(anon_session_id, updated_at desc);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references chats(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_chat_id_created_at_idx on messages(chat_id, created_at asc);

create table if not exists attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages(id) on delete cascade,
  kind text not null check (kind in ('image', 'document')),
  name text not null,
  mime_type text not null,
  storage_path text not null,
  public_url text,
  created_at timestamptz not null default now()
);

create index if not exists attachments_message_id_idx on attachments(message_id);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references chats(id) on delete cascade,
  name text not null,
  mime_type text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create index if not exists documents_chat_id_idx on documents(chat_id);

create table if not exists document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists document_chunks_document_id_idx on document_chunks(document_id, chunk_index);
create index if not exists document_chunks_content_idx on document_chunks using gin (to_tsvector('simple', content));

create table if not exists anonymous_usage (
  anon_session_id text primary key,
  questions_used integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter publication supabase_realtime add table chats;
alter publication supabase_realtime add table messages;
