"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/*
 * Inertial wheel scrolling (Lenis) for the public site.
 *
 * - Wheel/trackpad only: touch keeps the native scroll (`syncTouch: false`).
 * - Off for prefers-reduced-motion (Lenis' `respectReducedMotion`).
 * - Nested scrollers (mobile menu, table of contents, horizontal card rows)
 *   keep scrolling natively via `allowNestedScroll`.
 * - `autoToggle` pauses Lenis whenever <html> gets `overflow: hidden`, which
 *   is how the site header locks the page under the mobile menu.
 * - Not mounted in /academy: the lesson app has its own scroll areas and
 *   reading there should stay plain.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const enabled = !pathname.startsWith("/academy");

  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({
      lerp: 0.1,
      autoRaf: true,
      anchors: true,
      autoToggle: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    return () => lenis.destroy();
  }, [enabled]);

  return null;
}
