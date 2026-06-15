/**
 * Almacén de usuarios DEMO para el sistema notarial.
 *
 * ⚠️  Esto es un stub en memoria pensado para desarrollo. Las contraseñas se
 * guardan hasheadas con PBKDF2 (SHA-256, 100 000 iteraciones) en el formato
 * `<salt-hex>:<hash-hex>`, NUNCA en texto plano. Para producción, reemplaza
 * `findUserByEmail` por una consulta a tu base de datos.
 *
 * Credenciales de prueba:
 *   notario@notaria.ec     / Notaria2026*
 *   secretaria@notaria.ec  / Secretaria2026*
 */

export interface User {
  id: string;
  email: string;
  name: string;
  role: "notario" | "secretario";
  /** Hash PBKDF2 en formato `<salt-hex>:<hash-hex>`. */
  passwordHash: string;
}

const USERS: User[] = [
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

const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEYLEN = 32;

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

async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  const [saltHex, expectedHex] = passwordHash.split(":");
  if (!saltHex || !expectedHex) return false;

  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromHex(saltHex),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    PBKDF2_KEYLEN * 8,
  );

  return timingSafeEqual(new Uint8Array(derived), fromHex(expectedHex));
}

/**
 * Valida email + contraseña. Devuelve el usuario (sin el hash) si las
 * credenciales son correctas, o `null` en caso contrario.
 */
export async function authenticate(
  email: string,
  password: string,
): Promise<Omit<User, "passwordHash"> | null> {
  const user = USERS.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!user) return null;
  if (!(await verifyPassword(password, user.passwordHash))) return null;

  // No exponemos el hash de la contraseña.
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}
