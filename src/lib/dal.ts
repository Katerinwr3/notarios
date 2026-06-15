import { cache } from "react";
import { redirect } from "next/navigation";
import { getSession, type SessionPayload } from "@/lib/session";

/**
 * Data Access Layer: punto único para verificar la sesión en Server
 * Components, Server Actions y Route Handlers. `cache` memoiza el resultado
 * durante un mismo render para evitar leer/verificar la cookie varias veces.
 *
 * La protección de rutas en el Proxy es solo una comprobación "optimista";
 * la verificación real para acceder a datos debe hacerse aquí.
 */

export const getCurrentUser = cache(getSession);

/** Exige sesión válida; redirige a /login si no la hay. */
export const verifySession = cache(async (): Promise<SessionPayload> => {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
});
