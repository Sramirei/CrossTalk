-- =========================================================================
-- Fix: Asegurar que get_my_chatrooms retorna correctamente como table
-- Problema: "column reference \"chatroom_id\" is ambiguous"
-- Solución: Usar alias claros en todas las JOINs para evitar ambigüedad
-- =========================================================================

drop function if exists public.get_my_chatrooms() cascade;

create or replace function public.get_my_chatrooms()
returns table (
    chatroom_id    uuid,
    friend_id      uuid,
    friend_name    text,
    last_message   text,
    last_msg_type  smallint,
    last_at        timestamptz,
    unread_count   integer
) language sql security definer set search_path = public as $$
  with my_chatrooms as (
    -- Obtener todos los chatrooms del usuario autenticado
    select
      cr.id as cr_id,
      case when cr.remitente = auth.uid()
        then cr.destinatario
        else cr.remitente
      end as friend_user_id
    from public.chatrooms cr
    where auth.uid() in (cr.remitente, cr.destinatario)
      and (
        (cr.remitente = auth.uid() and cr.deleted_by_a = false) or
        (cr.destinatario = auth.uid() and cr.deleted_by_b = false)
      )
  ),
  latest_messages as (
    -- Obtener el último mensaje de cada chatroom
    select distinct on (msg.chatroom_id)
      msg.chatroom_id as msg_chatroom_id,
      msg.body as msg_body,
      msg.msg_type as msg_type_val,
      msg.created_at as msg_created_at
    from public.messages msg
    where msg.chatroom_id in (select cr_id from my_chatrooms)
      and msg.msg_type <> 0
    order by msg.chatroom_id, msg.created_at desc
  ),
  unread_counts as (
    -- Contar mensajes no leídos por chatroom
    select
      msg.chatroom_id as unread_chatroom_id,
      count(*)::integer as unread_cnt
    from public.messages msg
    where msg.destinatario = auth.uid()
      and msg.is_leido = false
      and msg.msg_type <> 0
      and msg.chatroom_id in (select cr_id from my_chatrooms)
    group by msg.chatroom_id
  )
  select
    mc.cr_id as chatroom_id,
    mc.friend_user_id as friend_id,
    prof.full_name::text as friend_name,
    coalesce(lm.msg_body, '')::text as last_message,
    coalesce(lm.msg_type_val, 1::smallint)::smallint as last_msg_type,
    coalesce(lm.msg_created_at, now())::timestamptz as last_at,
    coalesce(uc.unread_cnt, 0)::integer as unread_count
  from my_chatrooms mc
  join public.profiles prof on prof.id = mc.friend_user_id
  left join latest_messages lm on lm.msg_chatroom_id = mc.cr_id
  left join unread_counts uc on uc.unread_chatroom_id = mc.cr_id
  order by coalesce(lm.msg_created_at, now()) desc
$$;

grant execute on function public.get_my_chatrooms() to authenticated;
