/**
 * Generación de enlaces manuales de WhatsApp (wa.me).
 * IMPORTANTE: Este proyecto NO utiliza WhatsApp API, Cloud API ni envíos automáticos.
 * El administrador siempre revisa y envía el mensaje manualmente.
 */

export function sanitizeWhatsappDigits(phone: string): string | null {
  let digits = phone.replace(/\D/g, "");

  // Convierte formato local Ecuador (ej. 0997985449 -> 593997985449)
  if (/^0\d{9}$/.test(digits)) {
    digits = `593${digits.slice(1)}`;
  }

  // Corrige código de país + cero local accidental (ej. 5930997985449 -> 593997985449)
  if (/^5930\d{9}$/.test(digits)) {
    digits = `593${digits.slice(4)}`;
  }

  // Formato internacional E.164 sin '+': entre 8 y 15 dígitos
  if (digits.length < 8 || digits.length > 15) {
    return null;
  }
  return digits;
}

export function buildWaMeUrl(phone: string, message: string): string | null {
  const digits = sanitizeWhatsappDigits(phone);
  if (!digits) {
    return null;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface PendingRequestMessageData {
  userName: string;
  userEmail: string;
  videoTitle: string;
  panelUrl?: string;
}

/**
 * Mensaje preparado cuando existe una solicitud pendiente en el panel.
 */
export function buildPendingRequestWaMessage(
  data: PendingRequestMessageData
): string {
  const lines = [
    "Solicitud de autorización pendiente.",
    `Usuario: ${data.userName}.`,
    `Correo: ${data.userEmail}.`,
    `Video solicitado: ${data.videoTitle}.`,
  ];

  if (data.panelUrl) {
    lines.push(`Panel administrativo: ${data.panelUrl}`);
  }

  return lines.join("\n");
}

export interface ApprovalMessageData {
  userName: string;
  videoTitle: string;
  appUrl?: string;
}

/**
 * Mensaje preparado para informar manualmente al usuario que su solicitud fue aprobada.
 */
export function buildApprovalWaMessage(data: ApprovalMessageData): string {
  const base = `Hola, ${data.userName}. Te informamos que tu solicitud de acceso al video "${data.videoTitle}" ha sido aprobada. Ya puedes ingresar a la plataforma y visualizar el contenido autorizado.`;
  if (data.appUrl) {
    return `${base}\n${data.appUrl}`;
  }
  return base;
}
