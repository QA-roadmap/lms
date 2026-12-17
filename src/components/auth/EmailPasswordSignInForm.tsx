"use client";

import { useActionState } from "react";
import Link from "next/link";
import { credentialsSignIn } from "@/lib/auth-actions";
import { ResendVerificationButton } from "@/components/auth/ResendVerificationButton";
import { errorCls, inputCls, primaryBtnCls } from "@/components/auth/styles";

type Props = {
  redirectTo: string;
};

export function EmailPasswordSignInForm({ redirectTo }: Props) {
  const [state, formAction, isPending] = useActionState(credentialsSignIn, undefined);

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
        placeholder="Пароль"
        autoComplete="current-password"
        className={inputCls}
      />
      <div className="text-right">
        <Link href="/forgot-password" className="text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Забули пароль?
        </Link>
      </div>
      {state && "error" in state && (
        <div className="space-y-2">
          <p className={errorCls}>{state.error}</p>
          {state.unverifiedEmail && (
            <ResendVerificationButton email={state.unverifiedEmail} redirectTo={redirectTo} />
          )}
        </div>
      )}
      <button
        type="submit"
        disabled={isPending}
        className={primaryBtnCls}
      >
        {isPending ? "Вхід..." : "Увійти"}
      </button>
    </form>
  );
}
