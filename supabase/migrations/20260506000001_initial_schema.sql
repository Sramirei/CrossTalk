-- =========================================================================
-- CrossTalk - Migracion inicial
-- Crea tablas: profiles, chatrooms, messages
-- Habilita Row Level Security y politicas
-- =========================================================================

-- Extensiones requeridas
create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- =========================================================================
-- TABLA: profiles
-- =========================================================================
create table if not exists public.profiles (
    id          uuid primary key references auth.users(id) on delete cascade,
    full_name   text not null,
    created_at  timestamptz not null default now()
);

comment on table public.profiles is 'Perfil de usuario, ligado a auth.users';

-- =========================================================================
-- TABLA: chatrooms
-- =========================================================================
create table if not exists public.chatrooms (
    id              uuid primary key default uuid_generate_v4(),
    remitente       uuid not null references public.profiles(id) on delete cascade,
    destinatario    uuid not null references public.profiles(id) on delete cascade,
    created_at      timestamptz not null default now(),
    deleted_by_a    boolean not null default false,
    deleted_by_b    boolean not null default false,
    constraint chatroom_users_diff check (remitente <> destinatario)
);

create index if not exists idx_chatrooms_remitente on public.chatrooms(remitente);
create index if not exists idx_chatrooms_destinatario on public.chatrooms(destinatario);

-- Indice unico para evitar duplicados (independiente de orden)
create unique index if not exists idx_chatrooms_pair_unique
    on public.chatrooms (least(remitente, destinatario), greatest(remitente, destinatario));

comment on table public.chatrooms is 'Sala de chat 1 a 1 entre dos usuarios';

-- =========================================================================
-- TABLA: messages
-- =========================================================================
create table if not exists public.messages (
    id              uuid primary key default uuid_generate_v4(),
    created_at      timestamptz not null default now(),
    chatroom_id     uuid not null references public.chatrooms(id) on delete cascade,
    remitente       uuid not null references public.profiles(id) on delete cascade,
    destinatario    uuid not null references public.profiles(id) on delete cascade,
    body            text not null,
    is_leido        boolean not null default false,
    msg_type        smallint not null default 1,
    id_ref          uuid null references public.messages(id) on delete set null,
    msg_extra_data  jsonb not null default '{}'::jsonb,
    constraint messages_body_len check (char_length(body) <= 300),
    constraint messages_type_valid check (msg_type in (0, 1))
);

create index if not exists idx_messages_chatroom_created
    on public.messages(chatroom_id, created_at desc);
create index if not exists idx_messages_remitente on public.messages(remitente);
create index if not exists idx_messages_destinatario on public.messages(destinatario);
create index if not exists idx_messages_unread on public.messages(destinatario, is_leido)
    where is_leido = false;

comment on table public.messages is 'Mensajes intercambiados en chatrooms';

-- =========================================================================
-- ROW LEVEL SECURITY
-- =========================================================================
alter table public.profiles  enable row level security;
alter table public.chatrooms enable row level security;
alter table public.messages  enable row level security;

-- profiles: cada usuario lee todos los perfiles para mostrar nombres,
-- pero solo modifica el propio.
drop policy if exists "profiles_read_all" on public.profiles;
create policy "profiles_read_all"
    on public.profiles for select
    to authenticated
    using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
    on public.profiles for update
    to authenticated
    using (id = auth.uid())
    with check (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
    on public.profiles for insert
    to authenticated
    with check (id = auth.uid());

-- chatrooms: solo participantes acceden
drop policy if exists "chatrooms_select_participants" on public.chatrooms;
create policy "chatrooms_select_participants"
    on public.chatrooms for select
    to authenticated
    using (auth.uid() in (remitente, destinatario));

drop policy if exists "chatrooms_insert_self" on public.chatrooms;
create policy "chatrooms_insert_self"
    on public.chatrooms for insert
    to authenticated
    with check (auth.uid() in (remitente, destinatario));

drop policy if exists "chatrooms_update_participants" on public.chatrooms;
create policy "chatrooms_update_participants"
    on public.chatrooms for update
    to authenticated
    using (auth.uid() in (remitente, destinatario))
    with check (auth.uid() in (remitente, destinatario));

-- messages: solo participantes leen, solo remitente inserta, solo remitente modifica/borra
drop policy if exists "messages_select_participants" on public.messages;
create policy "messages_select_participants"
    on public.messages for select
    to authenticated
    using (auth.uid() in (remitente, destinatario));

drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own"
    on public.messages for insert
    to authenticated
    with check (remitente = auth.uid());

drop policy if exists "messages_update_participants" on public.messages;
create policy "messages_update_participants"
    on public.messages for update
    to authenticated
    using (auth.uid() in (remitente, destinatario))
    with check (auth.uid() in (remitente, destinatario));

drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own"
    on public.messages for delete
    to authenticated
    using (remitente = auth.uid());

-- =========================================================================
-- REALTIME: agregar tabla messages al publication
-- =========================================================================
do $$
begin
    if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and tablename = 'messages'
    ) then
        execute 'alter publication supabase_realtime add table public.messages';
    end if;
exception when others then
    null;
end $$;
