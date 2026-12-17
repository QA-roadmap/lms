"use client";

import { useState } from "react";
import { EmailPasswordSignInForm } from "@/components/auth/EmailPasswordSignInForm";
import { MagicLinkForm } from "@/components/auth/MagicLinkForm";

type Props = {
  redirectTo: string;
};

export function SignInMethods({ redirectTo }: Props) {
  const [method, setMethod] = useState<"password" | "magic-link">("password");

  return (
    <div>
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-muted p-1 text-[14px] font-medium">
        <button
          type="button"
          onClick={() => setMethod("password")}
          aria-pressed={method === "password"}
          className={
            method === "password"
              ? "h-11 rounded-full bg-background text-foreground shadow-sm transition-colors"
              : "h-11 rounded-full text-muted-foreground transition-colors hover:text-foreground"
          }
        >
          Пароль
        </button>
        <button
          type="button"
          onClick={() => setMethod("magic-link")}
          aria-pressed={method === "magic-link"}
          className={
            method === "magic-link"
              ? "h-11 rounded-full bg-background text-foreground shadow-sm transition-colors"
              : "h-11 rounded-full text-muted-foreground transition-colors hover:text-foreground"
          }
        >
          Посилання на email
        </button>
      </div>

      {method === "password" ? (
        <EmailPasswordSignInForm redirectTo={redirectTo} />
      ) : (
        <MagicLinkForm redirectTo={redirectTo} />
      )}
    </div>
  );
}
