"use client";

import { useActionState } from "react";
import Link from "next/link";
import { register, type RegisterState } from "@/app/actions/auth";

const initialState: RegisterState = {};

const inputClass =
  "rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-600/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";
const labelClass = "text-sm font-medium text-zinc-700 dark:text-zinc-300";
const errorClass = "text-xs text-red-600 dark:text-red-400";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, initialState);
  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          {state.error}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="name" className={labelClass}>
          Nombre
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          defaultValue={state.values?.name}
          placeholder="Nombre completo"
          aria-invalid={Boolean(errors?.name)}
          className={inputClass}
        />
        {errors?.name && <p className={errorClass}>{errors.name}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="cedula" className={labelClass}>
          Cédula
        </label>
        <input
          id="cedula"
          name="cedula"
          type="text"
          inputMode="numeric"
          maxLength={10}
          defaultValue={state.values?.cedula}
          placeholder="0102030405"
          aria-invalid={Boolean(errors?.cedula)}
          className={inputClass}
        />
        {errors?.cedula && <p className={errorClass}>{errors.cedula}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className={labelClass}>
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          placeholder="usuario@notaria.ec"
          aria-invalid={Boolean(errors?.email)}
          className={inputClass}
        />
        {errors?.email && <p className={errorClass}>{errors.email}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="phone" className={labelClass}>
          Número de teléfono
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          defaultValue={state.values?.phone}
          placeholder="0991234567"
          aria-invalid={Boolean(errors?.phone)}
          className={inputClass}
        />
        {errors?.phone && <p className={errorClass}>{errors.phone}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className={labelClass}>
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          aria-invalid={Boolean(errors?.password)}
          className={inputClass}
        />
        {errors?.password ? (
          <ul className="list-inside list-disc space-y-0.5 text-xs text-red-600 dark:text-red-400">
            {errors.password.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Mínimo 8 caracteres, con mayúsculas, minúsculas, números y un
            carácter especial.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="confirmPassword" className={labelClass}>
          Confirmar contraseña
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          aria-invalid={Boolean(errors?.confirmPassword)}
          className={inputClass}
        />
        {errors?.confirmPassword && (
          <p className={errorClass}>{errors.confirmPassword}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-2 flex h-11 items-center justify-center rounded-lg bg-amber-700 px-4 text-sm font-semibold text-white transition hover:bg-amber-800 focus:outline-none focus:ring-2 focus:ring-amber-600/40 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </button>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/login"
          className="font-medium text-amber-700 underline-offset-2 hover:underline dark:text-amber-500"
        >
          Ingresar
        </Link>
      </p>
    </form>
  );
}
