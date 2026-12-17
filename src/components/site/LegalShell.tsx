import Link from "next/link";
import type { ReactNode } from "react";
import { clsx } from "clsx";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { ArrowIcon, container, focusRing, h2, Reveal } from "@/components/site/primitives";
import { Words } from "@/components/site/Words";

const DOCS = [
  { key: "privacy", label: "Політика конфіденційності", href: "/privacy" },
  { key: "terms", label: "Умови використання", href: "/terms" },
] as const;

/** Legal document page: display title, soft side card, Softfocus prose */
export function LegalShell({
  current,
  title,
  muted,
  updated,
  children,
}: {
  current: (typeof DOCS)[number]["key"];
  title: string;
  muted?: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="site min-h-screen bg-background">
      <Navbar overlay />

      <main className={clsx(container, "pt-[clamp(132px,14vw,190px)] pb-8")}>
        <Words as="h1" text={title} muted={muted} className={clsx(h2, "max-w-[16ch] text-[clamp(44px,6.4vw,104px)] !leading-[0.94]")} />

        <div className="mt-10 grid gap-8 sm:mt-14 sm:gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          <aside className="lg:order-2 lg:col-span-4 lg:col-start-9 xl:col-span-3 xl:col-start-10">
            <Reveal amount={0} className="lg:sticky lg:top-28">
              <div className="rounded-[28px] bg-muted p-2">
                <p className="px-4 pt-3 pb-2 text-[13px] text-muted-foreground max-lg:hidden">Документи</p>
                <ul className="grid grid-cols-2 gap-0.5 lg:flex lg:flex-col">
                  {DOCS.map((d) => (
                    <li key={d.key}>
                      <Link
                        href={d.href}
                        aria-current={d.key === current ? "page" : undefined}
                        className={clsx(
                          "flex h-full items-center rounded-[18px] px-4 py-2.5 text-[14px] leading-snug transition-colors max-lg:justify-center max-lg:px-3 max-lg:text-center max-lg:text-[13px] duration-300",
                          focusRing,
                          d.key === current ? "bg-background font-medium" : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {d.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="px-4 pt-4 pb-3 text-[13px] text-muted-foreground max-lg:pt-3 max-lg:pb-2 max-lg:text-center">Остання редакція: {updated}</p>
              </div>

              <AskCard className="mt-3 hidden lg:block" />
            </Reveal>
          </aside>

          <Reveal amount={0} delay={0.1} className="min-w-0 lg:order-1 lg:col-span-8 xl:col-span-7">
            <div className="article-body prose-site legal-body">{children}</div>
          </Reveal>

          <AskCard className="lg:hidden" />
        </div>
      </main>

      <Footer />
    </div>
  );
}

function AskCard({ className }: { className?: string }) {
  return (
    <div className={clsx("relative", className)}>
      <div className="notch notch-br overflow-hidden rounded-[28px] bg-foreground p-6 text-background">
        <p className="text-[18px] font-medium tracking-[-0.02em]">Є питання?</p>
        <p className="mt-1.5 max-w-[calc(100%-60px)] text-[14px] leading-snug text-background/65">
          Напиши на support@qaroadmap.dev — відповімо протягом дня.
        </p>
      </div>
      <a
        href="mailto:support@qaroadmap.dev"
        aria-label="Написати на support@qaroadmap.dev"
        className={clsx(
          "absolute right-0 bottom-0 grid size-[68px] place-items-center rounded-full bg-muted transition-[rotate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-rotate-45",
          focusRing,
        )}
      >
        <ArrowIcon direction="up-right" />
      </a>
    </div>
  );
}
