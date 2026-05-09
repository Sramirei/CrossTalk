-- =========================================================================
-- Fix: get_my_chatrooms - cast explicitos para alinear tipos
-- "structure of query does not match function result type"
-- =========================================================================

drop function if exists public.get_my_chatrooms();

create or replace function public.get_my_chatrooms()
returns table (
    chatroom_id    uuid,
    friend_id      uuid,
    friend_name    text,
    last_message   text,
    last_msg_type  smallint,
    last_at        timestamptz,
    unread_count   integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
    v_uid uuid := auth.uid();
begin
    if v_uid is null then
        raise exception 'No autenticado';
    end if;

    return query
    with my_rooms as (
        select c.id,
               case when c.remitente = v_uid then c.destinatario else c.remitente end as friend
        from public.chatrooms c
        where v_uid in (c.remitente, c.destinatario)
          and (
              (c.remitente = v_uid    and c.deleted_by_a = false) or
              (c.destinatario = v_uid and c.deleted_by_b = false)
          )
    ),
    last_msgs as (
        select distinct on (m.chatroom_id)
               m.chatroom_id,
               m.body,
               m.msg_type,
               m.created_at
        from public.messages m
        where m.chatroom_id in (select id from my_rooms)
          and m.msg_type <> 0
        order by m.chatroom_id, m.created_at desc
    ),
    unread as (
        select m.chatroom_id, count(*)::integer as cnt
        from public.messages m
        where m.destinatario = v_uid
          and m.is_leido = false
          and m.msg_type <> 0
          and m.chatroom_id in (select id from my_rooms)
        group by m.chatroom_id
    )
    select
        r.id::uuid                                  as chatroom_id,
        r.friend::uuid                              as friend_id,
        p.full_name::text                           as friend_name,
        coalesce(lm.body, '')::text                 as last_message,
        coalesce(lm.msg_type, 1::smallint)::smallint as last_msg_type,
        coalesce(lm.created_at, now())::timestamptz as last_at,
        coalesce(u.cnt, 0)::integer                 as unread_count
    from my_rooms r
    join public.profiles p on p.id = r.friend
    left join last_msgs lm on lm.chatroom_id = r.id
    left join unread    u  on u.chatroom_id = r.id
    order by last_at desc;
end;
$$;

grant execute on function public.get_my_chatrooms() to authenticated;
