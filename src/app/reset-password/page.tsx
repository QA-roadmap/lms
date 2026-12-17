import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { errorCls, textLinkCls } from "@/components/auth/styles";
import { AuthShell, authLink } from "@/components/site/AuthShell";

export const metadata: Metadata = {
  title: "Новий пароль",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ email?: string; token?: string }> };

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { email, token } = await searchParams;
  const valid = Boolean(email && token);

  return (
    <AuthShell
      title="Новий пароль."
      muted={valid ? "Майже готово." : undefined}
      lead={valid ? <>Встановіть новий пароль для {email}</> : undefined}
      tone="sea"
      footer={
        <p>
          <Link href="/sign-in" className={authLink}>
            Повернутись до входу
          </Link>
        </p>
      }
    >
      {valid ? (
        <ResetPasswordForm email={email!} token={token!} />
      ) : (
        <p role="alert" className={errorCls}>
          Посилання недійсне.{" "}
          <Link href="/forgot-password" className={textLinkCls}>
            Запросити нове
          </Link>
        </p>
      )}
    </AuthShell>
  );
}
