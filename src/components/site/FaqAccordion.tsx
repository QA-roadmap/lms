"use client";

import { useId, useState } from "react";
import { clsx } from "clsx";
import { Reveal } from "@/components/site/Reveal";

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

/** Template accordion: soft rounded rows, one open at a time, rotating plus */
export function FaqAccordion({ items, defaultOpen = 0 }: { items: { q: string; a: string }[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const base = useId();

  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => {
        const isOpen = open === i;
        const id = `${base}-${i}`;
        return (
          <Reveal key={item.q} y={18} delay={Math.min(i, 6) * 0.04}>
            <div className={clsx("rounded-[28px] p-2 transition-colors duration-500", isOpen ? "bg-muted" : "bg-muted/55 hover:bg-muted")}>
              <h3>
                <button
                  id={`${id}-button`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-panel`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group/toggle flex w-full items-center justify-between gap-6 rounded-[20px] pl-4 text-left text-[17px] font-medium tracking-[-0.015em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:pl-5 sm:text-[19px]"
                >
                  {item.q}
                  <span
                    aria-hidden
                    className={clsx(
                      "relative grid size-12 shrink-0 place-items-center rounded-[20px] transition-[background-color,color] duration-500 sm:size-14",
                      ease,
                      isOpen ? "bg-foreground text-background" : "bg-background group-hover/toggle:bg-background/70",
                    )}
                  >
                    <span className={clsx("relative grid place-items-center transition-[rotate] duration-500", ease, isOpen && "rotate-45")}>
                      <span className="absolute h-[1.5px] w-3.5 rounded-full bg-current" />
                      <span className="absolute h-3.5 w-[1.5px] rounded-full bg-current" />
                    </span>
                  </span>
                </button>
              </h3>
              <div
                id={`${id}-panel`}
                role="region"
                aria-labelledby={`${id}-button`}
                className={clsx(
                  "grid transition-[grid-template-rows,opacity,filter] duration-700",
                  ease,
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 blur-sm",
                )}
              >
                <div className="overflow-hidden" inert={!isOpen}>
                  <p className="max-w-[40rem] px-4 pt-2 pb-4 text-[15.5px] leading-relaxed text-muted-foreground sm:px-5 sm:pb-5">{item.a}</p>
                </div>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
