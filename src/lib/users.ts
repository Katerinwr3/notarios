/**
 * Almacén de usuarios DEMO para el sistema notarial.
 *
 * ⚠️  Esto es un stub en memoria pensado para desarrollo (los usuarios
 * registrados se pierden al reiniciar el servidor). Las contraseñas se guardan
 * hasheadas con PBKDF2 (SHA-256, 100 000 iteraciones) en el formato
 * `<salt-hex>:<hash-hex>`, NUNCA en texto plano. Para producción, reemplaza
 * este módulo por consultas a tu base de datos.
 *
 * Credenciales de prueba:
 *   notario@notaria.ec     / Notaria2026*
 *   secretaria@notaria.ec  / Secretaria2026*
 */

export type Role = "notario" | "secretario" | "usuario";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  cedula?: string;
  phone?: string;
  /** Hash PBKDF2 en formato `<salt-hex>:<hash-hex>`. */
  passwordHash: string;
}

export type SafeUser = Omit<User, "passwordHash">;

const SEED_USERS: User[] = [
  {
    id: "1",
    email: "notario@notaria.ec",
    name: "Dr. Carlos Andrade",
    role: "notario",
    passwordHash:
      "130907e976087eaf3dff9e14eaae88e9:bd288f77dbbec040bd073660c40dd01fac423c25057cad24797f2d77f9a14929",
  },
  {
    id: "2",
    email: "secretaria@notaria.ec",
    name: "Ana Vásquez",
    role: "secretario",
    passwordHash:
      "ecf741580c4038909d3c5bc1995c49ed:6048fe3c5bf7325c6d5948110fad56e36ba64088b11389d808b28e6d3954abe7",
  },
];

// Respaldado en globalThis para conservar los registros durante el hot-reload.
const globalForUsers = globalThis as unknown as { __notariosUsers?: User[] };
const USERS: User[] = (globalForUsers.__notariosUsers ??= [...SEED_USERS]);

const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEYLEN = 32;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/** Comparación en tiempo constante para evitar timing attacks. */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function deriveKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
): Promise<Uint8Array> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    baseKey,
    PBKDF2_KEYLEN * 8,
  );
  return new Uint8Array(derived);
}

/** Genera un hash PBKDF2 con sal aleatoria en formato `<salt-hex>:<hash-hex>`. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(password, salt);
  return `${toHex(salt)}:${toHex(key)}`;
}

async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  const [saltHex, expectedHex] = passwordHash.split(":");
  if (!saltHex || !expectedHex) return false;
  const key = await deriveKey(password, fromHex(saltHex));
  return timingSafeEqual(key, fromHex(expectedHex));
}

export function findUserByEmail(email: string): User | undefined {
  return USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
}

export function findUserByCedula(cedula: string): User | undefined {
  return USERS.find((u) => u.cedula === cedula.trim());
}

function toSafeUser(user: User): SafeUser {
  // No exponemos el hash de la contraseña.
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    cedula: user.cedula,
    phone: user.phone,
  };
}

/**
 * Valida email + contraseña. Devuelve el usuario (sin el hash) si las
 * credenciales son correctas, o `null` en caso contrario.
 */
export async function authenticate(
  email: string,
  password: string,
): Promise<SafeUser | null> {
  const user = findUserByEmail(email);
  if (!user) return null;
  if (!(await verifyPassword(password, user.passwordHash))) return null;
  return toSafeUser(user);
}

/** Crea un nuevo usuario en el almacén y devuelve la versión segura. */
export async function addUser(input: {
  name: string;
  email: string;
  cedula: string;
  phone: string;
  password: string;
  role?: Role;
}): Promise<SafeUser> {
  const user: User = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    cedula: input.cedula.trim(),
    phone: input.phone.trim(),
    role: input.role ?? "usuario",
    passwordHash: await hashPassword(input.password),
  };
  USERS.push(user);
  return toSafeUser(user);
}
