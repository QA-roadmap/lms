import type { Metadata } from "next";
import Link from "next/link";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { GitHubSignInButton } from "@/components/auth/GitHubSignInButton";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { AuthDivider, AuthShell, authFinePrint, authLink } from "@/components/site/AuthShell";

export const metadata: Metadata = {
  title: "Реєстрація",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <AuthShell
      title="Створіть акаунт."
      muted="Почніть свій маршрут у QA."
      lead="Акаунт потрібен, щоб відкрити доступ до курсів і зберігати прогрес."
      tone="dusk"
      footer={
        <>
          <p>
            Вже маєте акаунт?{" "}
            <Link href="/sign-in" className={authLink}>
              Увійти
            </Link>
          </p>
          <p className={authFinePrint}>
            Реєструючись, ви погоджуєтесь з{" "}
            <Link href="/terms" className="underline underline-offset-4 hover:text-foreground">
              умовами використання
            </Link>{" "}
            та{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
              політикою конфіденційності
            </Link>
          </p>
        </>
      }
    >
      <div className="space-y-3">
        <GoogleSignInButton redirectTo="/academy" label="Зареєструватися через Google" />
        <GitHubSignInButton redirectTo="/academy" label="Зареєструватися через GitHub" />
      </div>

      <AuthDivider />

      <SignUpForm redirectTo="/academy" />
    </AuthShell>
  );
}
