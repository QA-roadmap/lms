import Link from "next/link";
import type { ReactNode } from "react";
import { clsx } from "clsx";
import { FloatingThemeToggle, Wordmark } from "@/components/site/SiteHeader";
import { Words } from "@/components/site/Words";
import { Reveal } from "@/components/site/Reveal";
import { ArrowIcon, SoftField, focusRing, type Tone } from "@/components/site/primitives";

type Props = {
  title: string;
  muted?: string;
  lead?: ReactNode;
  tone?: Tone;
  children: ReactNode;
  /** Small print under the form (links to terms, switch sign-in ↔ sign-up) */
  footer?: ReactNode;
};

const POINTS = ["Доступ до курсу назавжди", "Практика на реальних проєктах", "Прогрес зберігається автоматично"];

/** Split auth layout: soft gradient stage on the left, a calm form column on the right. */
export function AuthShell({ title, muted, lead, tone = "hero", children, footer }: Props) {
  return (
    <div className="site min-h-svh bg-background p-2.5 sm:p-3">
      <div className="grid min-h-[calc(100svh-20px)] gap-3 lg:min-h-[calc(100svh-24px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Stage */}
        <aside className="relative hidden overflow-hidden rounded-[36px] bg-ink text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-12">
          <SoftField tone={tone} dots className="absolute inset-0" />
          <Link href="/" className={clsx("relative w-fit rounded-full", focusRing)} aria-label="На головну">
            <Wordmark />
          </Link>
          <div className="relative max-w-[30rem]">
            <p className="text-[clamp(34px,3.4vw,52px)] leading-[1.02] font-medium tracking-[-0.045em] text-balance">
              Від першого тест-кейсу <span className="text-white/55">до автотестів.</span>
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {POINTS.map((p) => (
                <li
                  key={p}
                  className="rounded-full bg-white/10 px-4 py-2 text-[14px] text-white/85 backdrop-blur-md"
                >
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Form column */}
        <main id="main" className="relative flex flex-col px-3 pt-6 pb-16 sm:px-8 lg:px-12 lg:pb-6">
          <div className="flex items-center justify-between">
            <Link href="/" className={clsx("rounded-full lg:invisible", focusRing)} aria-label="На головну">
              <Wordmark />
            </Link>
            <Link
              href="/"
              className={clsx(
                "inline-flex h-10 items-center gap-2 rounded-full bg-muted px-4 text-[14px] font-medium text-muted-foreground transition-colors hover:text-foreground",
                focusRing,
              )}
            >
              <ArrowIcon direction="left" className="size-3.5" />
              На сайт
            </Link>
          </div>

          <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
            <Words
              as="h1"
              text={title}
              muted={muted}
              className="text-[clamp(38px,4vw,56px)] leading-[1] font-medium tracking-[-0.05em] text-balance"
            />
            {lead && (
              <Reveal delay={0.15} y={14} blur={6}>
                <p className="mt-4 text-[16px] leading-[1.55] text-pretty text-muted-foreground">{lead}</p>
              </Reveal>
            )}
            <Reveal delay={0.25} y={20} blur={8} className="mt-9">
              {children}
            </Reveal>
            {footer && (
              <div className="mt-8 space-y-4 text-center text-[14px] text-muted-foreground">{footer}</div>
            )}
          </div>
        </main>
      </div>
      <FloatingThemeToggle />
    </div>
  );
}

/** "або" divider between OAuth buttons and the email form */
export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-[13px] text-muted-foreground">
      <span className="h-px flex-1 bg-foreground/10" />
      або
      <span className="h-px flex-1 bg-foreground/10" />
    </div>
  );
}

export const authFinePrint = "text-[13px] leading-relaxed text-muted-foreground/80";
export const authLink =
  "font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground";
