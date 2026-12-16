"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import { clsx } from "clsx";
import { useInView } from "@/components/site/Reveal";

export type WordSegment = { t: string; muted?: boolean } | { node: ReactNode };

/**
 * Display text that resolves word by word out of a blur (the template's
 * heading reveal). `text` renders in the foreground colour, `muted` follows
 * in the muted tone — the template's two-tone headline. For inline extras
 * (e.g. gradient pills) pass `segments` instead.
 */
export function Words({
  as: Tag = "h2",
  text,
  muted,
  segments,
  delay = 0,
  className,
  id,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  text?: string;
  muted?: string;
  segments?: WordSegment[];
  delay?: number;
  className?: string;
  id?: string;
}) {
  const [ref, visible] = useInView<HTMLHeadingElement>(0.3);
  const segs: WordSegment[] = segments ?? [
    ...(text ? [{ t: text }] : []),
    ...(muted ? [{ t: muted, muted: true }] : []),
  ];

  let i = 0;
  const items: ReactNode[] = [];
  segs.forEach((seg, s) => {
    if ("node" in seg) {
      items.push(
        <Fragment key={`n${s}`}>
          <span className="w align-middle" style={{ "--i": i++ } as CSSProperties}>
            {seg.node}
          </span>{" "}
        </Fragment>,
      );
      return;
    }
    seg.t
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word, k) => {
        items.push(
          <Fragment key={`${s}-${k}`}>
            <span className={clsx("w", seg.muted && "text-muted-foreground")} style={{ "--i": i++ } as CSSProperties}>
              {word}
            </span>{" "}
          </Fragment>,
        );
      });
  });

  return (
    <Tag
      ref={ref}
      id={id}
      className={clsx("words", visible && "is-visible", className)}
      style={{ "--words-delay": `${delay}s` } as CSSProperties}
    >
      {items}
    </Tag>
  );
}
