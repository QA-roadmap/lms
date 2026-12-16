"use client";

import { useActionState } from "react";
import { registerUser } from "@/lib/auth-actions";
import { errorCls, infoCls, inputCls, primaryBtnCls } from "@/components/auth/styles";

type Props = {
  redirectTo: string;
};

export function SignUpForm({ redirectTo }: Props) {
  const [state, formAction, isPending] = useActionState(registerUser, undefined);

  if (state && "info" in state) {
    return <p className={infoCls}>{state.info}</p>;
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <input
        type="email"
        name="email"
        required
        placeholder="Email"
        autoComplete="email"
        className={inputCls}
      />
      <input
        type="password"
        name="password"
        required
        minLength={8}
        placeholder="Пароль (мінімум 8 символів)"
        autoComplete="new-password"
        className={inputCls}
      />
      {state && "error" in state && <p className={errorCls}>{state.error}</p>}
      <button
        type="submit"
        disabled={isPending}
        className={primaryBtnCls}
      >
        {isPending ? "Реєстрація..." : "Зареєструватися"}
      </button>
    </form>
  );
}
