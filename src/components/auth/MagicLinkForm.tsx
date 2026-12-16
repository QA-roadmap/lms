"use client";

import { useActionState } from "react";
import { requestMagicLink } from "@/lib/auth-actions";
import { errorCls, infoCls, inputCls, primaryBtnCls } from "@/components/auth/styles";

type Props = {
  redirectTo: string;
};

export function MagicLinkForm({ redirectTo }: Props) {
  const [state, formAction, isPending] = useActionState(requestMagicLink, undefined);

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
      {state && "error" in state && <p className={errorCls}>{state.error}</p>}
      <button
        type="submit"
        disabled={isPending}
        className={primaryBtnCls}
      >
        {isPending ? "Надсилання..." : "Надіслати посилання для входу"}
      </button>
    </form>
  );
}
