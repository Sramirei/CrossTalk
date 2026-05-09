-- =========================================================================
-- CrossTalk - Seeder de datos de prueba
-- Crea 4 usuarios en auth.users + profiles + chatrooms + 675 mensajes
-- Password de todos los usuarios: "password123"
-- =========================================================================
-- Requiere ejecutarse como postgres / service_role (SQL Editor de Supabase
-- usa el rol postgres automaticamente).
-- =========================================================================

do $$
declare
    v_user_a uuid := '00000000-0000-0000-0000-00000000000a';
    v_user_b uuid := '00000000-0000-0000-0000-00000000000b';
    v_user_c uuid := '00000000-0000-0000-0000-00000000000c';
    v_user_d uuid := '00000000-0000-0000-0000-00000000000d';

    v_room_ab uuid := '11111111-1111-1111-1111-111111111ab1';
    v_room_ac uuid := '22222222-2222-2222-2222-222222222ac1';
    v_room_ad uuid := '33333333-3333-3333-3333-333333333ad1';

    v_now      timestamptz := now();
    v_day      integer;
    v_offset   integer;
    v_friend   uuid;
    v_room     uuid;
    v_friends  uuid[]   := array[v_user_b, v_user_c, v_user_d];
    v_rooms    uuid[]   := array[v_room_ab, v_room_ac, v_room_ad];
    v_pwd_hash text     := crypt('password123', gen_salt('bf'));

    v_msg_a    text[]   := array[
        'Hola, como estas?',
        'Que onda con el proyecto?',
        'Te llego mi ultima nota?',
        'Estuve revisando el codigo',
        'Tenemos reunion manana',
        'Genial, hablamos despues',
        'Pasame el link cuando puedas',
        'Listo, ya lo deje en el repo'
    ];
    v_msg_b    text[]   := array[
        'Todo bien, y tu?',
        'Avanzando, cerrando tareas',
        'Si, ya lo vi, gracias',
        'Lo reviso ahorita mismo',
        'Perfecto, ahi estare',
        'De acuerdo, nos hablamos',
        'Te lo paso en un momento',
        'Confirmado, lo descargo'
    ];

    v_users_arr uuid[] := array[v_user_a, v_user_b, v_user_c, v_user_d];
    v_emails    text[] := array['usuario-a@test.com','usuario-b@test.com','usuario-c@test.com','usuario-d@test.com'];
    v_names     text[] := array['Usuario A','Usuario B','Usuario C','Usuario D'];
    i           integer;
begin
    -- ---------------------------------------------------------------------
    -- 1. auth.users (con password "password123")
    -- ---------------------------------------------------------------------
    for i in 1..4 loop
        insert into auth.users (
            instance_id, id, aud, role, email,
            encrypted_password, email_confirmed_at,
            raw_app_meta_data, raw_user_meta_data,
            created_at, updated_at, confirmation_token,
            recovery_token, email_change_token_new, email_change
        ) values (
            '00000000-0000-0000-0000-000000000000',
            v_users_arr[i],
            'authenticated',
            'authenticated',
            v_emails[i],
            v_pwd_hash,
            now(),
            jsonb_build_object('provider','email','providers',array['email']),
            jsonb_build_object('full_name', v_names[i]),
            now(), now(), '', '', '', ''
        )
        on conflict (id) do update set
            encrypted_password = excluded.encrypted_password,
            email_confirmed_at = excluded.email_confirmed_at;
    end loop;

    -- crear identities para login con email/password
    for i in 1..4 loop
        insert into auth.identities (
            id, user_id, provider_id, identity_data, provider,
            last_sign_in_at, created_at, updated_at
        ) values (
            gen_random_uuid(),
            v_users_arr[i],
            v_users_arr[i]::text,
            jsonb_build_object('sub', v_users_arr[i]::text, 'email', v_emails[i], 'email_verified', true),
            'email',
            now(), now(), now()
        )
        on conflict (provider_id, provider) do nothing;
    end loop;

    -- ---------------------------------------------------------------------
    -- 2. profiles
    -- ---------------------------------------------------------------------
    insert into public.profiles (id, full_name) values
        (v_user_a, 'Usuario A'),
        (v_user_b, 'Usuario B'),
        (v_user_c, 'Usuario C'),
        (v_user_d, 'Usuario D')
    on conflict (id) do update set full_name = excluded.full_name;

    -- ---------------------------------------------------------------------
    -- 3. chatrooms
    -- ---------------------------------------------------------------------
    insert into public.chatrooms (id, remitente, destinatario, created_at) values
        (v_room_ab, v_user_a, v_user_b, v_now - interval '46 days'),
        (v_room_ac, v_user_a, v_user_c, v_now - interval '46 days'),
        (v_room_ad, v_user_a, v_user_d, v_now - interval '46 days')
    on conflict (id) do nothing;

    -- ---------------------------------------------------------------------
    -- 4. messages: 45 dias x 5 mensajes/dia x 3 chatrooms = 675 mensajes
    -- ---------------------------------------------------------------------
    delete from public.messages where chatroom_id = any(v_rooms);

    for i in 1..3 loop
        v_friend := v_friends[i];
        v_room   := v_rooms[i];

        for v_day in 0..44 loop
            for v_offset in 0..2 loop
                insert into public.messages (
                    chatroom_id, remitente, destinatario, body, is_leido, msg_type, created_at
                ) values (
                    v_room, v_user_a, v_friend,
                    v_msg_a[1 + ((v_day + v_offset) % array_length(v_msg_a, 1))],
                    true, 1,
                    v_now - make_interval(days => 44 - v_day, hours => 9 + v_offset * 2, mins => v_offset * 7)
                );
            end loop;

            for v_offset in 0..1 loop
                insert into public.messages (
                    chatroom_id, remitente, destinatario, body, is_leido, msg_type, created_at
                ) values (
                    v_room, v_friend, v_user_a,
                    v_msg_b[1 + ((v_day + v_offset) % array_length(v_msg_b, 1))],
                    true, 1,
                    v_now - make_interval(days => 44 - v_day, hours => 10 + v_offset * 3, mins => 15 + v_offset * 11)
                );
            end loop;
        end loop;
    end loop;

end $$;

-- Resumen
select 'profiles'  as tabla, count(*) as filas from public.profiles
union all
select 'chatrooms',         count(*) from public.chatrooms
union all
select 'messages',          count(*) from public.messages
union all
select 'auth.users (test)', count(*) from auth.users where email like 'usuario-%@test.com';
