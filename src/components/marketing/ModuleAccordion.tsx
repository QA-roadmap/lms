"use client";

import { useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Lock } from "lucide-react";
import { SanityModule } from "@/types/sanity";

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

/** Curriculum in the template's accordion language: soft rounded rows */
export function ModuleAccordion({
  courseSlug,
  modules,
  defaultOpenId = null,
}: {
  courseSlug: string;
  modules: SanityModule[];
  defaultOpenId?: string | null;
}) {
  const [openModule, setOpenModule] = useState<string | null>(defaultOpenId);

  return (
    <ul className="flex flex-col gap-2">
      {modules.map((mod) => {
        const open = openModule === mod._id;
        return (
          <li key={mod._id} className={clsx("rounded-[28px] p-2 transition-colors duration-500", open ? "bg-muted" : "bg-muted/55 hover:bg-muted")}>
            <button
              type="button"
              aria-expanded={open}
              className="group/toggle flex w-full items-center gap-4 rounded-[20px] pl-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-6 sm:pl-4"
              onClick={() => setOpenModule(open ? null : mod._id)}
            >
              <span className="hidden h-9 min-w-14 shrink-0 place-items-center rounded-full bg-background px-3 text-[12px] font-medium tabular-nums sm:grid">
                {mod.code}
              </span>
              <span className="min-w-0 flex-1 py-3">
                <span className="block text-[17px] leading-[1.2] font-medium tracking-[-0.015em] sm:text-[19px]">{mod.title}</span>
                {mod.description && (
                  <span className="mt-1.5 line-clamp-2 block max-w-[60ch] text-[14px] leading-snug text-muted-foreground">{mod.description}</span>
                )}
              </span>
              <span className="hidden shrink-0 text-[13px] text-muted-foreground tabular-nums sm:block">{mod.lessons.length} уроків</span>
              <span
                aria-hidden
                className={clsx(
                  "relative grid size-12 shrink-0 place-items-center rounded-[20px] transition-[background-color,color] duration-500 sm:size-14",
                  ease,
                  open ? "bg-foreground text-background" : "bg-background group-hover/toggle:bg-background/70",
                )}
              >
                <span className={clsx("relative grid place-items-center transition-[rotate] duration-500", ease, open && "rotate-45")}>
                  <span className="absolute h-[1.5px] w-3.5 rounded-full bg-current" />
                  <span className="absolute h-3.5 w-[1.5px] rounded-full bg-current" />
                </span>
              </span>
            </button>

            <div
              className={clsx(
                "grid transition-[grid-template-rows,opacity,filter] duration-700",
                ease,
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 blur-sm",
              )}
            >
              <div className="overflow-hidden" inert={!open}>
                <ul className="flex flex-col gap-1 px-1 pt-3 pb-2 sm:pl-[88px]">
                  {mod.lessons.map((lesson) => {
                    const row = (
                      <>
                        <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className={clsx("text-[15px]", !lesson.isFree && "text-foreground/70")}>{lesson.title}</span>
                          {lesson.isCapstone && (
                            <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-medium text-background">Capstone</span>
                          )}
                          {lesson.isFree && (
                            <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                              Безкоштовно
                            </span>
                          )}
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-[13px] text-muted-foreground tabular-nums">
                          {lesson.duration}
                          {!lesson.isFree && <Lock aria-label="Доступно після покупки" className="size-3.5" strokeWidth={1.6} />}
                        </span>
                      </>
                    );
                    const cls = "flex items-center justify-between gap-4 rounded-[18px] px-4 py-3";
                    return (
                      <li key={lesson._id}>
                        {lesson.isFree ? (
                          <Link
                            href={`/academy/${courseSlug}/${mod._id}/${lesson.slug}`}
                            className={clsx(cls, "transition-colors duration-300 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring")}
                          >
                            {row}
                          </Link>
                        ) : (
                          <div className={cls}>{row}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
