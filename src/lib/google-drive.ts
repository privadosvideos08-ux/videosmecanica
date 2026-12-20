import { JWT } from "google-auth-library";

const DRIVE_READONLY_SCOPE = "https://www.googleapis.com/auth/drive.readonly";

let cachedJwtClient: JWT | null = null;

function getServiceAccountCredentials() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();

  if (!email || !rawKey) {
    return null;
  }

  // Soporta claves guardadas en una sola línea con \n escapado en .env / Vercel
  const privateKey = rawKey.replace(/\\n/g, "\n");
  return { email, privateKey };
}

export function isGoogleDriveConfigured(): boolean {
  return getServiceAccountCredentials() !== null;
}

async function getDriveAccessToken(): Promise<string> {
  const creds = getServiceAccountCredentials();
  if (!creds) {
    throw new Error("Google Drive Service Account no está configurada.");
  }

  if (!cachedJwtClient) {
    cachedJwtClient = new JWT({
      email: creds.email,
      key: creds.privateKey,
      scopes: [DRIVE_READONLY_SCOPE],
    });
  }

  const tokenResponse = await cachedJwtClient.getAccessToken();
  const token = tokenResponse?.token;
  if (!token) {
    throw new Error("No se pudo obtener token de acceso para Google Drive.");
  }

  return token;
}

/**
 * Solicita el stream binario del archivo privado en Google Drive reenviando
 * la cabecera HTTP Range para soportar 206 Partial Content (obligatorio en iPhone/Safari).
 * Nunca devuelve URLs públicas ni expone credenciales al cliente.
 */
export async function fetchDriveVideoStream(params: {
  fileId: string;
  rangeHeader?: string | null;
}): Promise<Response> {
  const token = await getDriveAccessToken();

  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    params.fileId
  )}?alt=media&supportsAllDrives=true`;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  if (params.rangeHeader) {
    headers.Range = params.rangeHeader;
  }

  return fetch(url, {
    method: "GET",
    headers,
    cache: "no-store",
  });
}

/**
 * Obtiene los bytes de la miniatura automática generada por Google Drive para el video.
 * Nunca devuelve el thumbnailLink ni el fileId al cliente.
 */
export async function fetchDriveThumbnail(
  fileId: string
): Promise<Response | null> {
  const token = await getDriveAccessToken();

  const metaUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    fileId
  )}?fields=thumbnailLink&supportsAllDrives=true`;

  const metaRes = await fetch(metaUrl, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!metaRes.ok) {
    return null;
  }

  const meta = (await metaRes.json()) as { thumbnailLink?: string };
  if (!meta.thumbnailLink) {
    return null;
  }

  // Pedir versión un poco más nítida (ej. =s640) cuando Google Drive entrega =s220
  const sizedUrl = meta.thumbnailLink.replace(/=s\d+$/, "=s640");

  const imgRes = await fetch(sizedUrl, {
    method: "GET",
    cache: "no-store",
  });

  if (!imgRes.ok) {
    return null;
  }

  return imgRes;
}
