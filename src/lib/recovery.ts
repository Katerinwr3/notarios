/**
 * Códigos de recuperación de contraseña (stub en memoria).
 *
 * ⚠️  En producción, el código debería enviarse por correo/SMS mediante un
 * proveedor real y guardarse hasheado con su expiración en la base de datos.
 * Aquí se almacena en memoria y, en desarrollo, se imprime en consola.
 */

interface RecoveryEntry {
  code: string;
  expiresAt: number;
}

const globalForRecovery = globalThis as unknown as {
  __notariosRecovery?: Map<string, RecoveryEntry>;
};
const CODES: Map<string, RecoveryEntry> = (globalForRecovery.__notariosRecovery ??=
  new Map());

const CODE_TTL_MS = 15 * 60 * 1000; // 15 minutos

/** Genera y almacena un código de 6 dígitos para el correo dado. */
export function createRecoveryCode(email: string): string {
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(
    6,
    "0",
  );
  CODES.set(email.trim().toLowerCase(), {
    code,
    expiresAt: Date.now() + CODE_TTL_MS,
  });
  return code;
}

/** Verifica un código y lo invalida si es correcto. Útil para el paso futuro. */
export function consumeRecoveryCode(email: string, code: string): boolean {
  const key = email.trim().toLowerCase();
  const entry = CODES.get(key);
  if (!entry || entry.expiresAt < Date.now()) return false;
  if (entry.code !== code.trim()) return false;
  CODES.delete(key);
  return true;
}
