-- =========================================================================
-- CrossTalk - Funciones RPC
-- =========================================================================

-- -------------------------------------------------------------------------
-- check_chatroom_exist(current_id, friend_id)
-- Devuelve el id del chatroom entre los dos usuarios; si no existe lo crea.
-- -------------------------------------------------------------------------
create or replace function public.check_chatroom_exist(
    current_id uuid,
    friend_id  uuid
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
    v_room_id uuid;
begin
    if current_id is null or friend_id is null then
        raise exception 'Parametros invalidos';
    end if;

    if current_id = friend_id then
        raise exception 'No se puede crear chatroom consigo mismo';
    end if;

    -- Solo permitimos al usuario autenticado consultar/crear sus propios chatrooms
    if auth.uid() is not null and auth.uid() <> current_id then
        raise exception 'No autorizado';
    end if;

    select id into v_room_id
    from public.chatrooms
    where (remitente = current_id and destinatario = friend_id)
       or (remitente = friend_id  and destinatario = current_id)
    limit 1;

    if v_room_id is null then
        insert into public.chatrooms (remitente, destinatario)
        values (current_id, friend_id)
        returning id into v_room_id;
    end if;

    return v_room_id;
end;
$$;

comment on function public.check_chatroom_exist is
    'Obtiene o crea un chatroom 1 a 1 entre dos usuarios y retorna su id.';


-- -------------------------------------------------------------------------
-- get_my_chatrooms()
-- Lista chatrooms del usuario autenticado con info del amigo y ultimo mensaje.
-- -------------------------------------------------------------------------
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
        select m.chatroom_id, count(*)::int as cnt
        from public.messages m
        where m.destinatario = v_uid
          and m.is_leido = false
          and m.msg_type <> 0
          and m.chatroom_id in (select id from my_rooms)
        group by m.chatroom_id
    )
    select
        r.id                                       as chatroom_id,
        r.friend                                   as friend_id,
        p.full_name::text                          as friend_name,
        coalesce(lm.body, '')::text                as last_message,
        coalesce(lm.msg_type, 1::smallint)         as last_msg_type,
        coalesce(lm.created_at, now())::timestamptz as last_at,
        coalesce(u.cnt, 0)::integer                as unread_count
    from my_rooms r
    join public.profiles p on p.id = r.friend
    left join last_msgs lm on lm.chatroom_id = r.id
    left join unread    u  on u.chatroom_id = r.id
    order by last_at desc;
end;
$$;

comment on function public.get_my_chatrooms is
    'Devuelve los chatrooms del usuario autenticado con metadatos de ultimo mensaje y no leidos.';


-- -------------------------------------------------------------------------
-- get_chatroom_messages_v2(friend_id_arg)
-- Devuelve mensajes agrupados por dia, marca como leidos los del usuario.
-- -------------------------------------------------------------------------
create or replace function public.get_chatroom_messages_v2(friend_id_arg uuid)
returns table (
    date_trunc    date,
    mensajes_list jsonb
)
language plpgsql
security definer
set search_path = public
as $$
declare
    v_uid     uuid := auth.uid();
    v_room_id uuid;
begin
    if v_uid is null then
        raise exception 'No autenticado';
    end if;

    if friend_id_arg is null or friend_id_arg = v_uid then
        raise exception 'friend_id invalido';
    end if;

    -- localizar/crear chatroom
    v_room_id := public.check_chatroom_exist(v_uid, friend_id_arg);

    -- marcar como leidos los mensajes recibidos
    update public.messages
    set is_leido = true
    where chatroom_id = v_room_id
      and destinatario = v_uid
      and is_leido = false;

    return query
    select
        (m.created_at at time zone 'UTC')::date as date_trunc,
        jsonb_agg(
            jsonb_build_object(
                'id',             m.id,
                'created_at',     m.created_at,
                'chatroom_id',    m.chatroom_id,
                'remitente',      m.remitente,
                'destinatario',   m.destinatario,
                'body',           m.body,
                'is_leido',       m.is_leido,
                'msg_type',       m.msg_type,
                'id_ref',         m.id_ref,
                'msg_extra_data', m.msg_extra_data
            )
            order by m.created_at asc
        ) as mensajes_list
    from public.messages m
    where m.chatroom_id = v_room_id
    group by (m.created_at at time zone 'UTC')::date
    order by 1 asc;
end;
$$;

comment on function public.get_chatroom_messages_v2 is
    'Mensajes agrupados por fecha entre auth.uid() y friend_id_arg. Marca recibidos como leidos.';


-- -------------------------------------------------------------------------
-- despacho_de_mensaje(mensajito jsonb)
-- Inserta un mensaje creando el chatroom si no existe.
-- -------------------------------------------------------------------------
create or replace function public.despacho_de_mensaje(mensajito jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_uid           uuid := auth.uid();
    v_destinatario  uuid;
    v_body          text;
    v_msg_type      smallint;
    v_id_ref        uuid;
    v_extra         jsonb;
    v_room_id       uuid;
    v_inserted      public.messages%rowtype;
begin
    if v_uid is null then
        raise exception 'No autenticado';
    end if;

    if mensajito is null then
        raise exception 'Payload nulo';
    end if;

    v_destinatario := (mensajito->>'destinatario')::uuid;
    v_body         := mensajito->>'body';
    v_msg_type     := coalesce((mensajito->>'msg_type')::smallint, 1);
    v_id_ref       := nullif(mensajito->>'id_ref', '')::uuid;
    v_extra        := coalesce(mensajito->'msg_extra_data', '{}'::jsonb);

    if v_destinatario is null then
        raise exception 'destinatario requerido';
    end if;
    if v_destinatario = v_uid then
        raise exception 'No puede enviarse mensaje a si mismo';
    end if;
    if v_body is null or length(v_body) = 0 then
        raise exception 'body requerido';
    end if;
    if char_length(v_body) > 300 then
        raise exception 'body excede 300 caracteres';
    end if;
    if v_msg_type not in (0, 1) then
        raise exception 'msg_type invalido';
    end if;

    v_room_id := public.check_chatroom_exist(v_uid, v_destinatario);

    -- reset soft delete flags al recibir actividad
    update public.chatrooms
    set deleted_by_a = false,
        deleted_by_b = false
    where id = v_room_id;

    insert into public.messages (
        chatroom_id, remitente, destinatario, body,
        msg_type, id_ref, msg_extra_data
    ) values (
        v_room_id, v_uid, v_destinatario, v_body,
        v_msg_type, v_id_ref, v_extra
    )
    returning * into v_inserted;

    return to_jsonb(v_inserted);
end;
$$;

comment on function public.despacho_de_mensaje is
    'Envia un mensaje. Crea chatroom si no existe. Retorna el mensaje insertado en JSON.';


-- -------------------------------------------------------------------------
-- delete_soft_chatroom(session jsonb, chatroom_id uuid)
-- Soft delete: oculta el chatroom para el usuario actual.
-- -------------------------------------------------------------------------
create or replace function public.delete_soft_chatroom(
    session     jsonb,
    chatroom_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_uid    uuid := auth.uid();
    v_room   public.chatrooms%rowtype;
begin
    if v_uid is null then
        raise exception 'No autenticado';
    end if;

    select * into v_room from public.chatrooms where id = chatroom_id;
    if not found then
        raise exception 'Chatroom no existe';
    end if;

    if v_uid not in (v_room.remitente, v_room.destinatario) then
        raise exception 'No autorizado';
    end if;

    if v_uid = v_room.remitente then
        update public.chatrooms set deleted_by_a = true where id = chatroom_id;
    else
        update public.chatrooms set deleted_by_b = true where id = chatroom_id;
    end if;

    return jsonb_build_object('success', true, 'chatroom_id', chatroom_id);
end;
$$;

comment on function public.delete_soft_chatroom is
    'Oculta un chatroom para el usuario autenticado (soft delete).';


-- -------------------------------------------------------------------------
-- delete_message(p_message_id uuid)
-- Elimina logicamente un mensaje cambiando msg_type a 0.
-- Solo el autor puede borrar.
-- -------------------------------------------------------------------------
create or replace function public.delete_message(p_message_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_uid uuid := auth.uid();
    v_msg public.messages%rowtype;
begin
    if v_uid is null then
        raise exception 'No autenticado';
    end if;

    select * into v_msg from public.messages where id = p_message_id;
    if not found then
        raise exception 'Mensaje no existe';
    end if;

    if v_msg.remitente <> v_uid then
        raise exception 'Solo se pueden eliminar mensajes propios';
    end if;

    update public.messages
    set msg_type = 0,
        body     = ''
    where id = p_message_id;

    return jsonb_build_object('success', true, 'id', p_message_id);
end;
$$;

comment on function public.delete_message is
    'Marca un mensaje como eliminado (msg_type = 0). Solo el autor puede.';

-- -------------------------------------------------------------------------
-- Permisos
-- -------------------------------------------------------------------------
grant execute on function public.check_chatroom_exist(uuid, uuid)        to authenticated;
grant execute on function public.get_my_chatrooms()                      to authenticated;
grant execute on function public.get_chatroom_messages_v2(uuid)          to authenticated;
grant execute on function public.despacho_de_mensaje(jsonb)              to authenticated;
grant execute on function public.delete_soft_chatroom(jsonb, uuid)       to authenticated;
grant execute on function public.delete_message(uuid)                    to authenticated;
