import type { Metadata } from "next";
import Link from "next/link";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { GitHubSignInButton } from "@/components/auth/GitHubSignInButton";
import { SignInMethods } from "@/components/auth/SignInMethods";
import { errorCls } from "@/components/auth/styles";
import { AuthDivider, AuthShell, authFinePrint, authLink } from "@/components/site/AuthShell";

export const metadata: Metadata = {
  title: "Вхід",
  robots: { index: false, follow: false },
};

const STATUS_MESSAGES: Record<string, string> = {
  verified: "Email підтверджено! Тепер увійдіть.",
  reset: "Пароль оновлено. Увійдіть з новим паролем.",
};

const ERROR_MESSAGES: Record<string, string> = {
  "magic-link-invalid": "Посилання для входу недійсне або застаріле",
  "verify-invalid": "Посилання підтвердження недійсне або застаріле",
};

type Props = { searchParams: Promise<{ verified?: string; reset?: string; error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { verified, reset, error } = await searchParams;
  const status = verified ? STATUS_MESSAGES.verified : reset ? STATUS_MESSAGES.reset : undefined;
  const errorMessage = error ? ERROR_MESSAGES[error] : undefined;

  return (
    <AuthShell
      title="З поверненням."
      muted="Увійдіть до кабінету."
      lead="Продовжуйте навчання з того місця, де зупинились."
      footer={
        <>
          <p>
            Немає акаунту?{" "}
            <Link href="/sign-up" className={authLink}>
              Зареєструватися
            </Link>
          </p>
          <p className={authFinePrint}>
            Входячи, ви погоджуєтесь з{" "}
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
      {(status || errorMessage) && (
        <div className="mb-6 space-y-3">
          {status && (
            <p role="status" className="rounded-[18px] bg-emerald-500/10 px-4 py-3 text-[14px] text-emerald-500 light:text-emerald-700">
              {status}
            </p>
          )}
          {errorMessage && (
            <p role="alert" className={errorCls}>
              {errorMessage}
            </p>
          )}
        </div>
      )}

      <div className="space-y-3">
        <GoogleSignInButton redirectTo="/academy" />
        <GitHubSignInButton redirectTo="/academy" />
      </div>

      <AuthDivider />

      <SignInMethods redirectTo="/academy" />
    </AuthShell>
  );
}
