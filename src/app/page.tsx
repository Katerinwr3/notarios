import { redirect } from "next/navigation";

export default function Home() {
  // El Proxy redirige a /login si no hay sesión válida.
  redirect("/dashboard");
}
