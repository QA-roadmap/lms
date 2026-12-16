"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetPassword } from "@/lib/auth-actions";
import { errorCls, inputCls, primaryBtnCls, textLinkCls } from "@/components/auth/styles";

type Props = {
  email: string;
  token: string;
};

export function ResetPasswordForm({ email, token }: Props) {
  const [state, formAction, isPending] = useActionState(resetPassword, undefined);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="token" value={token} />
      <input
        type="password"
        name="password"
        required
        minLength={8}
        placeholder="Новий пароль (мінімум 8 символів)"
        autoComplete="new-password"
        className={inputCls}
      />
      {state && "error" in state && (
        <p className={errorCls}>
          {state.error}{" "}
          <Link href="/forgot-password" className={textLinkCls}>
            Надіслати нове посилання
          </Link>
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className={primaryBtnCls}
      >
        {isPending ? "Збереження..." : "Зберегти пароль"}
      </button>
    </form>
  );
}
