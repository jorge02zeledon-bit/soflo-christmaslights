"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login, type LoginState } from "@/app/actions/admin";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "/admin";
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="card p-6">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Passcode</span>
        <input className="input" name="passcode" type="password" autoComplete="current-password" required autoFocus />
      </label>
      {state.error && (
        <p className="mt-3 text-sm text-ember" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn-primary mt-5 w-full" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}
