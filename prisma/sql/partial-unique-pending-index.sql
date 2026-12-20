-- Índice único parcial obligatorio:
-- Impide solicitudes PENDIENTE duplicadas para el mismo (userId, videoId),
-- pero permite volver a solicitar acceso si la solicitud anterior fue RECHAZADA.
CREATE UNIQUE INDEX IF NOT EXISTS "access_requests_user_video_pending_idx"
ON "access_requests" ("userId", "videoId")
WHERE "status" = 'PENDIENTE';
