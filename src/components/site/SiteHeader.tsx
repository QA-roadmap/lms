"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { clsx } from "clsx";
import { signOut } from "next-auth/react";
import { LogOut, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { ease, focusRing } from "@/components/site/primitives";

const NAV = [
  { label: "Програми", href: "/courses" },
  { label: "Кар'єрний шлях", href: "/skills" },
  { label: "Блог", href: "/blog" },
  { label: "Питання", href: "/#faq" },
];

/** Five stacked blur layers, each masked to its own band — the template's
    progressive blur that thickens towards the top edge. */
const BANDS = Array.from({ length: 6 }, (_, i) => {
  const s = 100 / 7;
  const stops = `transparent ${i * s}%, black ${(i + 1) * s}%, black ${(i + 2) * s}%, transparent ${(i + 3) * s}%`;
  return { mask: `linear-gradient(to top, ${stops})`, blur: 0.5 * 2 ** i };
});

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2 text-[19px] font-semibold tracking-[-0.04em]", className)}>
      <span aria-hidden className="relative grid size-7 place-items-center overflow-hidden rounded-full bg-foreground">
        <span className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#6b8cff,#2442f5_45%,#e1692b_120%)] blur-[1.5px]" />
      </span>
      qaroadmap
    </span>
  );
}

/** Calm header from the template: wordmark, centre links, white pill CTA */
export function SiteHeader({ isAuthenticated, overlay = false }: { isAuthenticated: boolean; overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const account = isAuthenticated ? { label: "Кабінет", href: "/academy" } : { label: "Увійти", href: "/sign-in" };
  const blurOn = scrolled && !open;

  return (
    <>
      <span id="top" className="sr-only" />
      <header className="fixed inset-x-0 top-0 z-50">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[150px]">
          {BANDS.map((b) => (
            <div
              key={b.blur}
              className={clsx("absolute inset-0 transition-[backdrop-filter] duration-700", ease)}
              style={{
                backdropFilter: `blur(${blurOn ? b.blur : 0}px)`,
                WebkitBackdropFilter: `blur(${blurOn ? b.blur : 0}px)`,
                maskImage: b.mask,
                WebkitMaskImage: b.mask,
              }}
            />
          ))}
          <div
            className={clsx(
              "absolute inset-0 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--background)_78%,transparent),color-mix(in_srgb,var(--background)_46%,transparent)_42%,color-mix(in_srgb,var(--background)_12%,transparent)_74%,transparent)] transition-opacity duration-700",
              ease,
              blurOn ? "opacity-100" : "opacity-0",
            )}
          />
        </div>

        <nav
          aria-label="Головне"
          className="relative z-10 mx-auto flex h-[84px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-10"
        >
          <div className="flex items-center">
            <Link
              href="/"
              aria-label="QA Roadmap — на головну"
              onClick={() => setOpen(false)}
              className={clsx("drop-in flex h-12 items-center rounded-full", focusRing)}
            >
              <Wordmark />
            </Link>
            <ul className="drop-in ml-[clamp(32px,7vw,120px)] hidden items-center gap-1 md:flex" style={{ "--d": "0.08s" } as CSSProperties}>
              {NAV.map((item) => {
                const active = item.href !== "/#faq" && pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "flex h-10 items-center rounded-full px-4 text-[14px] font-medium transition-[color,background-color] duration-500",
                        ease,
                        focusRing,
                        active ? "bg-foreground/[0.06] text-foreground" : "text-foreground/75 hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={account.href}
              className={clsx(
                "drop-in hidden h-12 items-center rounded-full px-5 text-[14px] font-medium transition-colors duration-300 hover:bg-foreground/[0.06] sm:inline-flex",
                focusRing,
              )}
              style={{ "--d": "0.14s" } as CSSProperties}
            >
              {account.label}
            </Link>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                aria-label="Вийти з акаунту"
                title="Вийти з акаунту"
                className={clsx(
                  "drop-in -ml-2 hidden size-12 place-items-center rounded-full text-foreground/70 transition-colors duration-300 hover:bg-foreground/[0.06] hover:text-foreground sm:grid",
                  focusRing,
                )}
                style={{ "--d": "0.17s" } as CSSProperties}
              >
                <LogOut aria-hidden className="size-[18px]" strokeWidth={1.75} />
              </button>
            )}
            <Link
              href="/courses"
              className={clsx(
                "drop-in hidden h-12 items-center rounded-full bg-white px-6 text-[14px] font-medium whitespace-nowrap text-[#0d0e12] shadow-[0_8px_24px_-16px_rgb(0_0_0/0.4)] transition-[background-color,scale] duration-300 hover:bg-white/85 active:scale-[0.97] sm:inline-flex",
                ease,
                focusRing,
              )}
              style={{ "--d": "0.2s" } as CSSProperties}
            >
              Обрати курс
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Закрити меню" : "Відкрити меню"}
              className={clsx(
                "drop-in relative grid size-12 place-items-center rounded-full bg-white text-[#0d0e12] transition-[background-color,scale] duration-300 hover:bg-white/85 active:scale-[0.95] md:hidden",
                ease,
                focusRing,
              )}
              style={{ "--d": "0.2s" } as CSSProperties}
            >
              <span aria-hidden className="relative block h-3 w-[18px]">
                <span
                  className={clsx(
                    "absolute inset-x-0 top-0.5 h-[1.5px] rounded-full bg-current transition-transform duration-300",
                    open && "translate-y-[3px] rotate-45",
                  )}
                />
                <span
                  className={clsx(
                    "absolute inset-x-0 top-2 h-[1.5px] rounded-full bg-current transition-transform duration-300",
                    open && "-translate-y-[3px] -rotate-45",
                  )}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {!overlay && <div aria-hidden className="h-[84px]" />}

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Мобільне меню"
          className="fixed inset-0 z-40 flex animate-[menu-in_0.5s_cubic-bezier(0.22,1,0.36,1)] flex-col overflow-y-auto bg-background px-5 pt-[100px] pb-8 sm:px-8"
        >
          <ul className="flex flex-col gap-1">
            {[...NAV, account].map((item, i) => (
              <li
                key={item.href}
                className="animate-[menu-item-in_0.7s_cubic-bezier(0.22,1,0.36,1)_both]"
                style={{ animationDelay: `${0.06 + i * 0.05}s` }}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-[24px] px-5 py-3 text-[clamp(36px,10vw,56px)] leading-[1.05] font-medium tracking-[-0.045em] transition-colors hover:bg-muted"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-3 pt-10">
            <Link
              href="/courses"
              onClick={() => setOpen(false)}
              className="inline-flex h-14 items-center justify-center rounded-full bg-foreground text-[15px] font-medium text-background"
            >
              Обрати курс
            </Link>
            <div className="flex items-center justify-between px-2 text-[13px] text-muted-foreground">
              <a href="mailto:support@qaroadmap.dev">support@qaroadmap.dev</a>
              {isAuthenticated && (
                <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="hover:text-foreground">
                  Вийти
                </button>
              )}
            </div>
          </div>
        </nav>
      )}

      <FloatingThemeToggle />
    </>
  );
}

/** Glass theme switch pinned to the bottom-right corner, as in the template */
export function FloatingThemeToggle() {
  const { theme, toggle, themeable } = useTheme();
  if (!themeable) return null;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Увімкнути світлу тему" : "Увімкнути темну тему"}
      className={clsx(
        "fixed right-5 bottom-5 z-40 grid size-11 place-items-center rounded-full bg-glass text-foreground backdrop-blur-xl transition-[scale,background-color] duration-300 hover:bg-foreground/10 active:scale-95 sm:right-6 sm:bottom-6",
        focusRing,
      )}
    >
      {theme === "dark" ? <Sun size={17} strokeWidth={1.6} /> : <Moon size={17} strokeWidth={1.6} />}
    </button>
  );
}
