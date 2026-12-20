import { z } from "zod";

/**
 * Validación de número de WhatsApp en formato internacional E.164 (ej. +593999999999).
 * Acepta espacios o guiones al escribirse y los limpia al validar.
 */
export const whatsappNumberSchema = z
  .string()
  .trim()
  .transform((value) => {
    const cleaned = value.replace(/[\s()-]/g, "");
    // Acepta formato local Ecuador (ej. 0997985449 -> +593997985449)
    if (/^0\d{9}$/.test(cleaned)) {
      return `+593${cleaned.slice(1)}`;
    }
    // Acepta código de país sin '+' (ej. 593997985449 -> +593997985449)
    if (/^[1-9]\d{9,14}$/.test(cleaned)) {
      return `+${cleaned}`;
    }
    return cleaned;
  })
  .refine((value) => /^\+[1-9]\d{7,14}$/.test(value), {
    message:
      "Ingresa un número válido (ej: 0997985449 o +593997985449).",
  });

/**
 * Validación de identificador UUID.
 */
export const uuidSchema = z.string().uuid("Identificador no válido.");

/**
 * Extrae y valida un fileId de Google Drive a partir de un ID directo o una URL de Drive.
 */
export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();

  // Caso 1: ID directo (alfanumérico, guiones y guiones bajos)
  if (/^[a-zA-Z0-9_-]{10,120}$/.test(trimmed)) {
    return trimmed;
  }

  // Caso 2: URL de Google Drive (/file/d/{id}/... o ?id={id})
  const pathMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,120})/);
  if (pathMatch?.[1]) {
    return pathMatch[1];
  }

  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,120})/);
  if (queryMatch?.[1]) {
    return queryMatch[1];
  }

  return null;
}

/**
 * Esquema para crear o editar un video (exclusivamente videos).
 */
export const videoInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "El título debe tener al menos 2 caracteres.")
    .max(150, "El título no puede superar 150 caracteres."),
  description: z
    .string()
    .trim()
    .max(1000, "La descripción no puede superar 1000 caracteres.")
    .optional()
    .default(""),
  provider: z.enum(["GOOGLE_DRIVE"]).default("GOOGLE_DRIVE"),
  providerVideoId: z
    .string()
    .trim()
    .min(1, "Debes indicar el ID o enlace de Google Drive.")
    .transform((val, ctx) => {
      const id = extractGoogleDriveFileId(val);
      if (!id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "No se pudo obtener un ID válido de Google Drive.",
        });
        return z.NEVER;
      }
      return id;
    }),
  thumbnailUrl: z
    .string()
    .trim()
    .url("La portada debe ser una URL válida.")
    .optional()
    .or(z.literal("")),
  mimeType: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional()
    .default("video/mp4"),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export type VideoInput = z.infer<typeof videoInputSchema>;
