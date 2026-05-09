# CrossTalk

Sistema de mensajeria en tiempo real multi-plataforma (Web + Mobile) sobre Supabase.

Evaluacion tecnica 2026 - Phi Group.

## Estructura del monorepo

```txt
CrossTalk/
├── web/                    # React 18 + Vite
├── mobile/                 # Expo 51 + React Native 0.74
├── supabase/
│   ├── migrations/         # Esquema + RPCs + fixes
│   ├── seed.sql            # Datos de prueba (4 usuarios, 3 chatrooms, 675 msgs)
│   └── config.toml
├── shared/                 # (reservado para logica compartida futura)
├── rpc_functions.txt
├── database_schema.txt
└── README.md
```

Las apps comparten la misma logica de chat y consumen RPCs en Supabase.

## 1. Prerrequisitos

- Node.js 18+ (recomendado LTS)
- npm 9+
- Cuenta en Supabase
- Opcional para entorno local DB: Docker + Supabase CLI

## 2. Crear y configurar Supabase

Puedes hacerlo en remoto (recomendado para pruebas compartidas) o local.

### Opcion A - Proyecto remoto en Supabase

1. Crea un proyecto en `https://supabase.com`.
2. Ve a `SQL Editor` y ejecuta en este orden exacto:

```sql
supabase/migrations/20260506000001_initial_schema.sql
supabase/migrations/20260506000002_rpc_functions.sql
supabase/migrations/20260506000003_fix_get_my_chatrooms.sql
supabase/migrations/20260507000004_fix_rpc_response.sql
```

3. Opcional: ejecuta `supabase/seed.sql` para cargar datos demo.
4. Verifica realtime para `public.messages` en `Database > Replication > supabase_realtime`.

### Opcion B - Supabase local con CLI

```bash
supabase start
supabase db reset
```

Esto aplica migraciones y seed local (segun configuracion del proyecto).

## 3. Variables de entorno

## Importante de seguridad

- Frontend (web/mobile) solo debe usar `anon/publishable key`.
- Nunca pongas `service_role` en cliente.

### Web (`web/.env`)

```bash
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=TU_ANON_KEY
VITE_APP_NAME=EvaluacionChat
```

Tambien acepta `VITE_SUPABASE_ANON_KEY` como fallback.

### Mobile (`mobile/app.json` o `app.config.js` en `expo.extra`)

```json
{
  "expo": {
    "extra": {
      "SUPABASE_URL": "https://TU-PROYECTO.supabase.co",
      "SUPABASE_PUBLISHABLE_KEY": "TU_ANON_KEY",
      "APP_NAME": "EvaluacionChat"
    }
  }
}
```

Tambien acepta `SUPABASE_ANON_KEY` como fallback.

## 4. Instalar dependencias y levantar apps

### Web

```bash
cd web
npm install
npm run dev
```

Corre en `http://localhost:3000` (segun configuracion actual).

### Mobile

```bash
cd mobile
npm install
npm start
```

Luego abre en emulador Android/iOS o Expo Go.

## 5. Usuarios de prueba (si ejecutaste `seed.sql`)

Credenciales:

- `usuario-a@test.com` / `password123`
- `usuario-b@test.com` / `password123`
- `usuario-c@test.com` / `password123`
- `usuario-d@test.com` / `password123`

El seeder inserta usuarios en `auth.users` y sus perfiles/chatrooms/mensajes.

## 6. Checklist para que funcione al 100%

1. Migraciones ejecutadas en orden (01 -> 02 -> 03 -> 04).
2. Realtime activo para `public.messages`.
3. Variables de entorno cargadas en web y mobile con URL + anon key.
4. Login exitoso en ambos clientes.
5. Envio y recepcion de mensajes entre dos usuarios.
6. Refresco de lista de chats sin errores RPC.

## 7. Scripts utiles (desde raiz)

```bash
npm --prefix web install
npm --prefix web run dev

npm --prefix mobile install
npm --prefix mobile start
```

## 8. Notas tecnicas

- Arquitectura `RPC-first`: logica principal en funciones SQL de Supabase.
- RLS activa en `profiles`, `chatrooms`, `messages`.
- Realtime utilizado para actualizar mensajes en vivo.
- Web y mobile comparten la capa de servicio de chat.
