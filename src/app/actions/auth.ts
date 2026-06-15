"use server";

import { redirect } from "next/navigation";
import { authenticate } from "@/lib/users";
import { createSession, deleteSession } from "@/lib/session";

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
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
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

/** Server Action para cerrar sesión. */
export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
