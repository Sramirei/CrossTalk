# Setup en Supabase

Proyecto: `https://cpuwfhzntxodkrirjiag.supabase.co`

## Pasos en la SQL Editor

Abre Supabase Dashboard → **SQL Editor** → **New query** y ejecuta en orden:

### 1. Esquema (tablas + RLS + realtime)

Pegar el contenido de:

```
supabase/migrations/20260506000001_initial_schema.sql
```

### 2. Funciones RPC

Pegar el contenido de:

```
supabase/migrations/20260506000002_rpc_functions.sql
```

### 3. (Opcional) Datos de prueba

Pegar el contenido de:

```
supabase/seed.sql
```

Crea 4 usuarios con password `password123`:

- usuario-a@test.com
- usuario-b@test.com
- usuario-c@test.com
- usuario-d@test.com

Y genera 675 mensajes (3 chatrooms × 225).

### 4. Habilitar Realtime para `messages`

Dashboard → **Database → Replication → supabase_realtime** → asegurar que
`public.messages` esté marcada (la migración intenta hacerlo automáticamente).

### 5. Listo

```bash
# web
cd web && npm install && npm run dev          # http://localhost:3000

# mobile
cd mobile && npm install && npm start
```

Login en cualquiera con `usuario-a@test.com / password123`.
