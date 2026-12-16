import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { AuthShell, authLink } from "@/components/site/AuthShell";

export const metadata: Metadata = {
  title: "Відновлення паролю",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Забули пароль?"
      muted="Буває."
      lead="Введіть email — ми надішлемо посилання для встановлення нового паролю."
      tone="sea"
      footer={
        <p>
          <Link href="/sign-in" className={authLink}>
            Повернутись до входу
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
