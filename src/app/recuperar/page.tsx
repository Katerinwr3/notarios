import type { Metadata } from "next";
import RecuperarForm from "./recuperar-form";

export const metadata: Metadata = {
  title: "Recuperar contraseña · Sistema Notarial",
};

export default function RecuperarPage() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-12 font-sans dark:bg-black">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-700 text-2xl font-bold text-white shadow-sm">
            ⚖
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Recuperar contraseña
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Ingresa tu correo y te enviaremos un código de recuperación
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
          <RecuperarForm />
        </div>
      </div>
    </div>
  );
}
