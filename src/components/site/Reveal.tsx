"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { clsx } from "clsx";

const RM_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeRM(cb: () => void) {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** `prefers-reduced-motion`, SSR-safe */
export function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeRM,
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}

/** Flips to true once the element scrolls into view */
export function useInView<T extends Element>(amount = 0.2) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: amount },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [amount]);

  return [ref, visible] as const;
}

/**
 * Soft scroll reveal from the Softfocus template: the block rises out of a
 * light blur, once. CSS-driven (`.reveal` in globals.css).
 */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  x = 0,
  blur = 10,
  amount = 0.2,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  blur?: number;
  amount?: number;
  className?: string;
}) {
  const [ref, visible] = useInView<HTMLDivElement>(amount);

  return (
    <div
      ref={ref}
      className={clsx("reveal", visible && "is-visible", className)}
      style={
        {
          "--reveal-delay": `${delay}s`,
          "--reveal-y": `${y}px`,
          "--reveal-x": `${x}px`,
          "--reveal-blur": `${blur}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
