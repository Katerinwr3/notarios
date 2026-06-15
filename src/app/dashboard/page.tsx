import type { Metadata } from "next";
import { verifySession } from "@/lib/dal";
import { logout } from "@/app/actions/auth";

export const metadata: Metadata = {
  title: "Panel · Sistema Notarial",
};

const ROLE_LABELS: Record<string, string> = {
  notario: "Notario",
  secretario: "Secretario/a",
  usuario: "Usuario",
};

export default async function DashboardPage() {
  const session = await verifySession();

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-black">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-700 text-lg font-bold text-white">
              ⚖
            </div>
            <span className="font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Sistema Notarial
            </span>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Bienvenido, {session.name}
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Has iniciado sesión como{" "}
          <span className="font-medium text-zinc-900 dark:text-zinc-200">
            {ROLE_LABELS[session.role] ?? session.role}
          </span>{" "}
          ({session.email}).
        </p>

        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
          Esta es un área protegida. Aquí irá el contenido del sistema notarial.
        </div>
      </main>
    </div>
  );
}
