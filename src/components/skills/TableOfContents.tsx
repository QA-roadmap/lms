"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import type { TocEntry } from "@/lib/toc";

type Props = { entries: TocEntry[] };

/** Guide contents in a soft card; the active heading sits on a pill */
export function TableOfContents({ entries }: Props) {
  const [activeSlug, setActiveSlug] = useState<string>("");
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const slugs = entries.map((e) => e.slug);

    observerRef.current = new IntersectionObserver(
      (observations) => {
        // Pick the topmost heading that is intersecting
        const visible = observations
          .filter((o) => o.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveSlug(visible[0].target.id);
        }
      },
      { rootMargin: "0px 0px -60% 0px", threshold: 0 },
    );

    slugs.forEach((slug) => {
      const el = document.getElementById(slug);
      if (el) observerRef.current!.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <nav aria-label="Зміст" className="rounded-[28px] bg-muted p-2">
      <p className="px-4 pt-3 pb-2 text-[13px] text-muted-foreground">Зміст</p>
      <ul className="flex max-h-[calc(100svh-220px)] flex-col gap-0.5 overflow-y-auto">
        {entries.map((entry) => {
          const isActive = activeSlug === entry.slug;
          return (
            <li key={entry.slug}>
              <a
                href={`#${entry.slug}`}
                aria-current={isActive ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(entry.slug)?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={clsx(
                  "block rounded-[18px] px-4 py-2 text-[14px] leading-snug transition-colors duration-300",
                  isActive ? "bg-background font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {entry.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
