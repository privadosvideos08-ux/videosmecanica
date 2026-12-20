# Plataforma Privada de Videos — JHESRKA DEVELOPER

Aplicación full-stack construida con **Next.js (App Router)**, **React**, **Tailwind CSS**, **Prisma** y **PostgreSQL (Neon)**, con despliegue objetivo en **Vercel**.

- **Aplicación de usuario (PWA instalable en Android y iPhone):** `/`, `/login`, `/catalogo`, `/videos/[id]`, `/perfil`.
- **Panel administrativo (Web convencional — NO PWA):** `/admin`, `/admin/solicitudes`, `/admin/videos`, `/admin/permisos`.
- **Alcance exclusivo:** videos. No incluye galería de fotos, PDFs ni gestión de otros archivos.
- **WhatsApp 100% manual:** utiliza únicamente enlaces `wa.me` con mensajes preparados. No existen notificaciones automáticas ni integración con WhatsApp API. El administrador debe revisar las solicitudes en `/admin/solicitudes`.

---

## 1. Variables de entorno

Copia `.env.example` a `.env` (local) y configura las mismas variables en **Vercel → Settings → Environment Variables**:

| Variable | Uso |
| :--- | :--- |
| `DATABASE_URL` | Cadena de conexión PostgreSQL de **Neon** (`sslmode=require`). |
| `AUTH_SECRET` | Secreto aleatorio para sesiones Auth.js (`npx auth secret`). |
| `AUTH_URL` | URL base (`http://localhost:3000` en local, `https://tu-proyecto.vercel.app` en Vercel). |
| `GOOGLE_CLIENT_ID` | ID de cliente OAuth 2.0 (Google Cloud Console). |
| `GOOGLE_CLIENT_SECRET` | Secreto de cliente OAuth 2.0 (Google Cloud Console). |
| `ADMIN_EMAILS` | Correos de Google con rol `ADMIN`, separados por coma. |
| `WHATSAPP_ADMIN_NUMBER` | Número de WhatsApp del admin con código de país (solo dígitos) para botones manuales `wa.me`. |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Correo de la Service Account de Google Drive. |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Clave privada JSON de la Service Account (en una sola línea usando `\n`). |
| `NEXT_PUBLIC_APP_URL` | URL pública de la plataforma para incluir en mensajes manuales `wa.me`. |

> **Seguridad:** Nunca subas `.env` ni claves privadas al repositorio. Rota la contraseña de Neon antes de pasar a producción si fue compartida durante la configuración.

---

## 2. Configuración en Google Cloud Console

1. **Google OAuth (Web application):**
   - Habilita scopes mínimos: `openid`, `email`, `profile`.
   - Agrega como URIs de redirección autorizadas:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://TU-PROYECTO.vercel.app/api/auth/callback/google`
2. **Google Drive (Service Account — Prueba técnica):**
   - Habilita **Google Drive API**.
   - Crea una **Service Account** y genera una clave JSON.
   - Crea una carpeta **privada** en tu Google Drive (sin enlaces públicos) y compártela únicamente con el correo de la Service Account con rol **Lector (Viewer)**.
   - Sube videos MP4 (codec H.264 + AAC) a esa carpeta y registra su ID o enlace en `/admin/videos`.

---

## 3. Comandos principales

```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db execute --file prisma/sql/partial-unique-pending-index.sql --schema prisma/schema.prisma
npm run dev
npm run typecheck
npm run build
```

> El índice único parcial (`prisma/sql/partial-unique-pending-index.sql`) es obligatorio: impide solicitudes `PENDIENTE` duplicadas para el mismo `(userId, videoId)` y **permite volver a solicitar** si la anterior fue `RECHAZADA`.

---

## 4. Checklist de prueba técnica (Google Drive en Vercel)

Antes de cerrar el proveedor definitivo de video, verificar con credenciales reales:

- [ ] Reproducción dentro de la plataforma (sin abrir Google Drive).
- [ ] Compatibilidad en **Android (Chrome)**.
- [ ] Compatibilidad en **iPhone (Safari)** — respuesta `206 Partial Content`, `Accept-Ranges: bytes` y `playsInline`.
- [ ] *Seeking* (adelantar / retroceder) fluido.
- [ ] Comportamiento con **videos grandes** (revisar límites de timeout y transferencia en Vercel Hobby).
- [ ] Sin sesión → `GET /api/videos/[id]/stream` responde `401`.
- [ ] Sin autorización → `GET /api/videos/[id]/stream` responde `403`.
- [ ] Archivo privado sin enlace público y sin exponer `providerVideoId` al cliente.

> **Alternativa si Google Drive no cumple en la prueba técnica:** evaluar **YouTube con videos NO LISTADOS** (presentando previamente la evaluación técnica y advirtiendo que cualquier persona con el enlace puede reproducirlo fuera de la plataforma).

> **Costos externos:** Se inicia evaluando planes gratuitos de **Vercel** y **Neon**, pero **no se garantiza que la operación final funcione sin costos adicionales** hasta probar las integraciones reales.

---

## 5. Pruebas de aceptación finales (pendientes de credenciales Google)

1. Registro de usuario nuevo con Google e ingreso de usuario existente sin duplicados.
2. Catálogo muestra videos publicados con su portada.
3. Solicitud `PENDIENTE` creada correctamente (con captura mínima de WhatsApp en el primer envío).
4. Bloqueo de solicitudes `PENDIENTE` duplicadas (`409`).
5. Reintento permitido tras una solicitud `RECHAZADA`.
6. Revisión, aprobación y rechazo desde `/admin/solicitudes`.
7. Botones manuales `wa.me` abren WhatsApp con datos correctos del usuario y video.
8. Reproducción privada autorizada en Android e iPhone y bloqueo `403` para usuarios no autorizados.
9. PWA instalable en Android y iPhone; panel administrativo funciona como web normal.
