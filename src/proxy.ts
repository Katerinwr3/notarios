import { NextRequest, NextResponse } from "next/server";
import { decrypt, SESSION_COOKIE } from "@/lib/session";

/**
 * Proxy (antes "Middleware" en Next.js < 16): comprobación optimista de la
 * sesión a partir de la cookie para redirigir antes de renderizar.
 *
 * Esto NO sustituye la verificación real de acceso a datos, que se hace en el
 * DAL (`@/lib/dal`). Aquí solo se lee la cookie, sin tocar la base de datos.
 */

const PUBLIC_ROUTES = ["/login", "/registro", "/recuperar"];

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = await decrypt(token);

  // Usuario sin sesión intentando acceder a una ruta protegida.
  if (!session && !isPublicRoute) {
    const url = new URL("/login", req.nextUrl);
    return NextResponse.redirect(url);
  }

  // Usuario con sesión visitando /login → al panel.
  if (session && isPublicRoute) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  // Se ejecuta en todas las rutas excepto assets internos y archivos estáticos.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
