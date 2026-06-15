"use server";

import { redirect } from "next/navigation";
import {
  authenticate,
  addUser,
  findUserByEmail,
  findUserByCedula,
} from "@/lib/users";
import { createSession, deleteSession } from "@/lib/session";
import { createRecoveryCode } from "@/lib/recovery";
import {
  isValidEmail,
  isValidPhone,
  isValidCedulaEC,
  passwordIssues,
} from "@/lib/validation";

export interface LoginState {
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  values?: { email: string };
}

/** Server Action para `useActionState`: valida credenciales e inicia sesión. */
export async function login(
  _prevState: LoginState | undefined,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const fieldErrors: LoginState["fieldErrors"] = {};
  if (!email) fieldErrors.email = "Ingresa tu correo electrónico.";
  else if (!isValidEmail(email))
    fieldErrors.email = "Correo electrónico no válido.";
  if (!password) fieldErrors.password = "Ingresa tu contraseña.";

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values: { email } };
  }

  const user = await authenticate(email, password);
  if (!user) {
    // Mensaje genérico para no revelar si el correo existe.
    return {
      error: "Credenciales incorrectas. Verifica tu correo y contraseña.",
      values: { email },
    };
  }

  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  // redirect() lanza internamente; debe ir fuera de cualquier try/catch.
  redirect("/dashboard");
}

export interface RegisterState {
  error?: string;
  fieldErrors?: {
    name?: string;
    cedula?: string;
    email?: string;
    phone?: string;
    password?: string[];
    confirmPassword?: string;
  };
  values?: { name: string; cedula: string; email: string; phone: string };
}

/** Server Action para `useActionState`: registra un nuevo usuario. */
export async function register(
  _prevState: RegisterState | undefined,
  formData: FormData,
): Promise<RegisterState> {
  const name = String(formData.get("name") ?? "").trim();
  const cedula = String(formData.get("cedula") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const values = { name, cedula, email, phone };
  const fieldErrors: NonNullable<RegisterState["fieldErrors"]> = {};

  if (name.length < 3) fieldErrors.name = "Ingresa tu nombre completo.";

  if (!cedula) fieldErrors.cedula = "Ingresa tu cédula.";
  else if (!isValidCedulaEC(cedula))
    fieldErrors.cedula = "La cédula ingresada no es válida.";
  else if (findUserByCedula(cedula))
    fieldErrors.cedula = "Ya existe una cuenta con esta cédula.";

  if (!email) fieldErrors.email = "Ingresa tu correo electrónico.";
  else if (!isValidEmail(email))
    fieldErrors.email = "Correo electrónico no válido.";
  else if (findUserByEmail(email))
    fieldErrors.email = "Ya existe una cuenta con este correo.";

  if (!phone) fieldErrors.phone = "Ingresa tu número de teléfono.";
  else if (!isValidPhone(phone))
    fieldErrors.phone = "Número de teléfono no válido.";

  const pwIssues = passwordIssues(password);
  if (pwIssues.length > 0) fieldErrors.password = pwIssues;

  if (!confirmPassword)
    fieldErrors.confirmPassword = "Vuelve a ingresar la contraseña.";
  else if (password !== confirmPassword)
    fieldErrors.confirmPassword = "Las contraseñas no coinciden.";

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values };
  }

  const user = await addUser({ name, email, cedula, phone, password });

  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  redirect("/dashboard");
}

export interface ResetState {
  success?: boolean;
  message?: string;
  /** Solo en desarrollo: código generado, para poder probar el flujo. */
  devCode?: string;
  fieldErrors?: { email?: string };
  values?: { email: string };
}

/** Server Action para `useActionState`: solicita un código de recuperación. */
export async function requestPasswordReset(
  _prevState: ResetState | undefined,
  formData: FormData,
): Promise<ResetState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email) return { fieldErrors: { email: "Ingresa tu correo electrónico." } };
  if (!isValidEmail(email))
    return {
      fieldErrors: { email: "Correo electrónico no válido." },
      values: { email },
    };

  // Solo generamos el código si el correo existe, pero respondemos siempre
  // igual para no revelar qué correos están registrados (anti-enumeración).
  const user = findUserByEmail(email);
  let devCode: string | undefined;
  if (user) {
    const code = createRecoveryCode(email);
    console.log(`[recuperación] Código para ${email}: ${code}`);
    if (process.env.NODE_ENV !== "production") devCode = code;
  }

  return {
    success: true,
    message:
      "Si el correo está registrado, te enviamos un código de recuperación.",
    devCode,
    values: { email },
  };
}

/** Server Action para cerrar sesión. */
export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
