"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Check, Lock, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { SanityModule } from "@/types/sanity";
import { Wordmark } from "@/components/site/SiteHeader";
import { ArrowIcon, focusRing } from "@/components/site/primitives";
import { ProgressBar } from "@/components/academy/ui";

type Props = {
  courseSlug: string;
  courseTitle: string;
  modules: SanityModule[];
  completedSlugs: string[];
  hasAccess: boolean;
};

export function Sidebar({ courseSlug, courseTitle, modules, completedSlugs, hasAccess }: Props) {
  const pathname = usePathname();
  const [openModule, setOpenModule] = useState<string | null>(() => {
    const activeModule = modules.find((mod) =>
      (mod.lessons ?? []).some((lesson) => pathname.includes(lesson.slug))
    );
    return activeModule?._id ?? modules[0]?._id ?? null;
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const allLessons = modules.flatMap((m) => m.lessons ?? []);
  const done = allLessons.filter((l) => completedSlugs.includes(l.slug)).length;
  const pct = allLessons.length ? Math.round((done / allLessons.length) * 100) : 0;

  return (
    <>
      {/* Mobile bar */}
      <div className="flex shrink-0 items-center gap-3 px-3 pt-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Відкрити зміст курсу"
          aria-expanded={mobileOpen}
          className={clsx(
            "grid size-12 shrink-0 place-items-center rounded-full bg-foreground text-background transition-transform active:scale-95",
            focusRing,
          )}
        >
          <Menu className="size-5" strokeWidth={1.8} />
        </button>
        <div className="min-w-0 flex-1 rounded-full bg-muted px-5 py-3">
          <p className="truncate text-[14px] font-medium">{courseTitle}</p>
        </div>
      </div>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={clsx(
          "fixed inset-y-2 left-2 z-50 flex w-[min(340px,calc(100vw-16px))] shrink-0 -translate-x-[110%] flex-col overflow-hidden rounded-[28px] bg-muted transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:static lg:z-auto lg:h-full lg:w-[320px] lg:translate-x-0",
          mobileOpen && "translate-x-0",
        )}
      >
        <div className="px-5 pt-5 pb-5">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className={clsx("rounded-full", focusRing)} aria-label="На головну">
              <Wordmark className="text-[17px]" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Закрити зміст курсу"
              className={clsx(
                "grid size-9 shrink-0 place-items-center rounded-full bg-background transition-colors hover:bg-foreground hover:text-background lg:hidden",
                focusRing,
              )}
            >
              <X className="size-4" />
            </button>
          </div>

          <Link
            href="/academy"
            className={clsx(
              "mt-6 inline-flex items-center gap-2 rounded-full text-[13px] text-muted-foreground transition-colors hover:text-foreground",
              focusRing,
            )}
          >
            <ArrowIcon direction="left" className="size-3" />
            Усі курси
          </Link>
          <Link
            href={`/academy/${courseSlug}`}
            className={clsx("mt-2 block rounded-md text-[19px] leading-tight font-medium tracking-[-0.03em]", focusRing)}
          >
            {courseTitle}
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <ProgressBar value={pct} className="flex-1" />
            <span className="text-[12px] text-muted-foreground tabular-nums">{pct}%</span>
          </div>
        </div>

        <nav aria-label="Зміст курсу" className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
          {modules.map((mod) => {
            const isOpen = openModule === mod._id;
            const lessons = mod.lessons ?? [];
            const modDone = lessons.length > 0 && lessons.every((l) => completedSlugs.includes(l.slug));
            return (
              <div key={mod._id} className={clsx("rounded-[20px] transition-colors", isOpen && "bg-background/55")}>
                <button
                  type="button"
                  onClick={() => setOpenModule(isOpen ? null : mod._id)}
                  aria-expanded={isOpen}
                  className={clsx(
                    "flex w-full items-center gap-3 rounded-[20px] px-3 py-3 text-left transition-colors hover:bg-background/55",
                    focusRing,
                  )}
                >
                  <span
                    className={clsx(
                      "inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[11px] font-medium",
                      modDone ? "bg-accent text-accent-foreground" : "bg-background text-foreground",
                    )}
                  >
                    {mod.code}
                  </span>
                  <span className="min-w-0 flex-1 text-[14px] leading-snug font-medium">{mod.title}</span>
                  <ChevronDown
                    className={clsx(
                      "size-4 shrink-0 text-muted-foreground transition-transform duration-300",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>

                {isOpen && (
                  <ul className="space-y-0.5 px-1 pb-2">
                    {lessons.map((lesson) => {
                      const isCompleted = completedSlugs.includes(lesson.slug);
                      const isActive = pathname.includes(lesson.slug);
                      const isLocked = !lesson.isFree && !hasAccess;

                      return (
                        <li key={lesson.slug}>
                          {isLocked ? (
                            <span className="flex items-center gap-3 rounded-[14px] px-3 py-2 text-[13px] text-muted-foreground/70 max-lg:py-2.5 max-lg:text-[14px]">
                              <span className="grid size-5 shrink-0 place-items-center">
                                <Lock className="size-3.5" strokeWidth={1.8} />
                              </span>
                              {lesson.title}
                            </span>
                          ) : (
                            <Link
                              href={`/academy/${courseSlug}/${mod._id}/${lesson.slug}`}
                              onClick={() => setMobileOpen(false)}
                              aria-current={isActive ? "page" : undefined}
                              className={clsx(
                                "flex items-center gap-3 rounded-[14px] px-3 py-2 text-[13px] leading-snug transition-colors max-lg:py-2.5 max-lg:text-[14px]",
                                focusRing,
                                isActive
                                  ? "bg-foreground text-background"
                                  : "text-foreground/80 hover:bg-background hover:text-foreground",
                              )}
                            >
                              {isCompleted ? (
                                <span
                                  className={clsx(
                                    "grid size-5 shrink-0 place-items-center rounded-full",
                                    isActive ? "bg-background text-foreground" : "bg-accent text-accent-foreground",
                                  )}
                                >
                                  <Check className="size-3" strokeWidth={3} />
                                </span>
                              ) : (
                                <span
                                  className={clsx(
                                    "size-5 shrink-0 rounded-full border-[1.5px]",
                                    isActive ? "border-background/50" : "border-foreground/20",
                                  )}
                                />
                              )}
                              {lesson.title}
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
