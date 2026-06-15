"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset, type ResetState } from "@/app/actions/auth";

const initialState: ResetState = {};

export default function RecuperarForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initialState,
  );

  if (state.success) {
    return (
      <div className="flex flex-col gap-4">
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {state.message}
        </div>
        {state.devCode && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
            <span className="font-semibold">Solo en desarrollo:</span> tu código
            es <span className="font-mono tracking-widest">{state.devCode}</span>
            .
          </p>
        )}
        <Link
          href="/login"
          className="text-center text-sm font-medium text-amber-700 underline-offset-2 hover:underline dark:text-amber-500"
        >
          Volver a Ingresar
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label
          htmlFor="email"
          className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          defaultValue={state.values?.email}
          placeholder="usuario@notaria.ec"
          aria-invalid={Boolean(state.fieldErrors?.email)}
          className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-600/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
        {state.fieldErrors?.email && (
          <p className="text-xs text-red-600 dark:text-red-400">
            {state.fieldErrors.email}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 items-center justify-center rounded-lg bg-amber-700 px-4 text-sm font-semibold text-white transition hover:bg-amber-800 focus:outline-none focus:ring-2 focus:ring-amber-600/40 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Enviar código de recuperación"}
      </button>

      <Link
        href="/login"
        className="text-center text-xs text-zinc-500 underline-offset-2 hover:text-amber-700 hover:underline dark:text-zinc-400 dark:hover:text-amber-500"
      >
        Volver a Ingresar
      </Link>
    </form>
  );
}
