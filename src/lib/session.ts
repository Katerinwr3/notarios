import { cookies } from "next/headers";

/**
 * Gestión de sesiones sin estado (stateless).
 *
 * El payload de la sesión se serializa y se firma con HMAC-SHA256 usando la
 * Web Crypto API (disponible tanto en el runtime de Node como en el Edge), por
 * lo que no requiere dependencias externas como `jose`. El token resultante
 * tiene el formato `<payload-base64url>.<firma-base64url>`, similar a un JWT.
 *
 * El secreto se lee de `process.env.SESSION_SECRET` (ver `.env.local`).
 */

export const SESSION_COOKIE = "session";
const MAX_AGE_SECONDS = 60 * 60 * 8; // 8 horas

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  /** Epoch en milisegundos en que expira la sesión. */
  expiresAt: number;
}

function getKey(): Promise<CryptoKey> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error(
      "Falta SESSION_SECRET. Defínelo en .env.local (ver .env.example).",
    );
  }
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Serializa y firma el payload de la sesión. */
export async function encrypt(payload: SessionPayload): Promise<string> {
  const key = await getKey();
  const data = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(data),
  );
  return `${data}.${toBase64Url(new Uint8Array(signature))}`;
}

/** Verifica la firma y devuelve el payload, o `null` si es inválido/expiró. */
export async function decrypt(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;

  try {
    const key = await getKey();
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(signature),
      new TextEncoder().encode(data),
    );
    if (!valid) return null;

    const payload = JSON.parse(
      new TextDecoder().decode(fromBase64Url(data)),
    ) as SessionPayload;

    if (typeof payload.expiresAt !== "number" || payload.expiresAt < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/** Crea la cookie de sesión firmada para el usuario autenticado. */
export async function createSession(
  user: Omit<SessionPayload, "expiresAt">,
): Promise<void> {
  const expiresAt = Date.now() + MAX_AGE_SECONDS * 1000;
  const token = await encrypt({ ...user, expiresAt });
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: new Date(expiresAt),
    path: "/",
  });
}

/** Elimina la cookie de sesión (logout). */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** Lee y verifica la sesión actual desde la cookie. */
export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return decrypt(token);
}
