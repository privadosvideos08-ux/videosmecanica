import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;

/**
 * Genera un hash seguro usando scrypt con salt aleatorio (sin dependencias externas).
 * Formato almacenado: "saltHex:hashHex"
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${derivedKey}`;
}

/**
 * Verifica una contraseña en texto plano contra el hash almacenado usando
 * comparación en tiempo constante (timingSafeEqual).
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;

  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const storedBuffer = Buffer.from(keyHex, "hex");
    const derivedBuffer = scryptSync(password, salt, storedBuffer.length);
    if (storedBuffer.length !== derivedBuffer.length) return false;
    return timingSafeEqual(storedBuffer, derivedBuffer);
  } catch {
    return false;
  }
}
