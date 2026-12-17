"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { focusRing } from "@/components/site/primitives";

export type SectionLink = { id: string; label: string };

/**
 * Floating glass pill with the course page's sections. It shows once the hero is
 * scrolled past, hides over the footer, and highlights the section in view.
 */
/** `sections`: only the ones the page renders (pricing is conditional) */
export function CourseSectionNav({ sections }: { sections: SectionLink[] }) {
  const [active, setActive] = useState("");
  const [visible, setVisible] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const present = sections.filter((s) => document.getElementById(s.id));
    if (present.length === 0) return;

    const footer = document.querySelector("footer");
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const first = document.getElementById(present[0].id)!;
      const pastHero = first.getBoundingClientRect().top < vh * 0.75;
      const overFooter = footer ? footer.getBoundingClientRect().top < vh - 40 : false;
      setVisible(pastHero && !overFooter);

      let current = present[0].id;
      for (const s of present) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= vh * 0.4) current = s.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  // Keep the active pill in view when the list scrolls sideways (phones)
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!list || !item) return;
    const left = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  if (sections.length < 2) return null;

  return (
    <nav
      aria-label="Розділи курсу"
      className={clsx(
        "fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:bottom-6",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <ul
        ref={listRef}
        className="flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-glass p-1.5 shadow-[0_12px_40px_-16px_rgb(0_0_0/0.6)] ring-1 ring-foreground/10 backdrop-blur-xl max-sm:bg-muted/95 max-sm:backdrop-blur-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {sections.map((s) => {
          const isActive = s.id === active;
          return (
            <li key={s.id} data-id={s.id} className="shrink-0">
              <a
                href={`#${s.id}`}
                tabIndex={visible ? undefined : -1}
                aria-current={isActive ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  document.getElementById(s.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                  history.replaceState(null, "", `#${s.id}`);
                }}
                className={clsx(
                  "block rounded-full px-4 py-2 text-[14px] whitespace-nowrap transition-colors duration-300",
                  isActive ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                  focusRing,
                )}
              >
                {s.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
