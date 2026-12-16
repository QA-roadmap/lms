"use client";

import { useActionState } from "react";
import { resendVerificationEmail } from "@/lib/auth-actions";
import { infoCls } from "@/components/auth/styles";

type Props = {
  email: string;
  redirectTo: string;
};

export function ResendVerificationButton({ email, redirectTo }: Props) {
  const [state, formAction, isPending] = useActionState(resendVerificationEmail, undefined);

  if (state && "info" in state) {
    return <p className={infoCls}>{state.info}</p>;
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <button
        type="submit"
        disabled={isPending}
        className="text-[13px] font-medium underline underline-offset-4 disabled:opacity-60"
      >
        {isPending ? "Надсилання..." : "Надіслати лист підтвердження ще раз"}
      </button>
    </form>
  );
}
