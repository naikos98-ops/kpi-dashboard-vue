create extension if not exists "uuid-ossp";

create table if not exists conversation_state (
  id uuid primary key default uuid_generate_v4(),
  user_message text not null,
  assistant_reply text,
  json_action jsonb,
  created_at timestamp with time zone default now()
);
