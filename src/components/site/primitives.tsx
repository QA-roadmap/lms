import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { clsx } from "clsx";
import { Reveal } from "@/components/site/Reveal";
import { Words } from "@/components/site/Words";

/* Shared building blocks of the Softfocus composition: a 1440px frame,
   medium-weight display type with a muted second half, soft muted cards
   with big radii and round black/white controls. */

export const container = "mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10";
/** @deprecated kept for older imports; same as `container` */
export const gutter = container;

export const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";
export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export const h1 = "text-[clamp(44px,4.8vw,76px)] leading-[0.98] font-medium tracking-[-0.05em] text-balance";
export const h2 = "text-[clamp(40px,5.4vw,84px)] leading-[0.96] font-medium tracking-[-0.05em] text-balance";
export const h3 = "text-[20px] font-medium tracking-[-0.025em] sm:text-[24px]";
export const lead = "text-[16px] leading-[1.6] text-pretty text-muted-foreground sm:text-[17px]";

/** Solid pill used for checkout / sign-in style actions */
export const solidButton = clsx(
  "inline-flex h-14 items-center justify-center gap-3 rounded-full bg-foreground px-7 text-[15px] font-medium whitespace-nowrap text-background transition-[opacity,scale] duration-300 hover:opacity-85 active:scale-[0.97] disabled:cursor-default disabled:opacity-60",
  ease,
  focusRing,
);
/** Quiet pill: text button that fills on hover */
export const ghostButton = clsx(
  "inline-flex h-14 items-center rounded-full px-5 text-[15px] font-medium transition-colors duration-300 hover:bg-foreground/[0.06]",
  focusRing,
);

export { Reveal };
/** @deprecated alias of Reveal */
export const Calm = Reveal;

export function ArrowIcon({ className, direction = "right" }: { className?: string; direction?: "right" | "left" | "up-right" | "down" }) {
  const rotate = { right: "", left: "rotate-180", "up-right": "-rotate-45", down: "rotate-90" }[direction];
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" className={clsx("size-[18px]", rotate, className)}>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="none" className={clsx("mt-[3px] size-[16px] shrink-0", className)}>
      <path d="M4.5 10.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The template's primary CTA: a pill whose leading capsule holds the arrow.
 * `tone="light"` sits on muted/coloured surfaces, `tone="dark"` on the page.
 */
export function ArrowButton({
  href,
  children,
  tone = "light",
  className,
  ...rest
}: { href: string; children: ReactNode; tone?: "light" | "dark"; className?: string } & Omit<
  ComponentProps<typeof Link>,
  "href" | "className"
>) {
  return (
    <Link
      href={href}
      className={clsx(
        "group inline-flex h-14 items-center gap-4 rounded-full p-1.5 pr-7 text-[15px] font-medium whitespace-nowrap transition-[scale] duration-300 active:scale-[0.97]",
        ease,
        focusRing,
        tone === "light"
          ? "bg-background text-foreground shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)]"
          : "bg-foreground text-background",
        className,
      )}
      {...rest}
    >
      <span
        className={clsx(
          "grid h-full w-[74px] place-items-center rounded-full transition-[width] duration-500 group-hover:w-[86px]",
          ease,
          tone === "light" ? "bg-muted" : "bg-background/15",
        )}
      >
        <ArrowIcon />
      </span>
      {children}
    </Link>
  );
}

/** Round black action (arrow in a 56px circle) */
export const roundButton = clsx(
  "grid size-14 shrink-0 place-items-center rounded-full bg-foreground text-background transition-[rotate,scale,opacity] duration-500 active:scale-95",
  ease,
  focusRing,
);

/** Small status tag */
export function Pill({
  children,
  tone = "soft",
  className,
}: {
  children: ReactNode;
  tone?: "soft" | "glass" | "solid" | "accent";
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-3 py-1 text-[12px] font-medium whitespace-nowrap",
        tone === "soft" && "bg-foreground/[0.06] text-foreground",
        tone === "glass" && "bg-white/12 text-white backdrop-blur-md",
        tone === "solid" && "bg-foreground text-background",
        tone === "accent" && "bg-accent text-accent-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export const TONES = ["hero", "dusk", "ember", "sea", "sand", "fog", "moss"] as const;
export type Tone = (typeof TONES)[number];
/** Stable tone for an index (courses, tools, …) — skips the hero tone */
export const toneAt = (i: number): Tone => TONES[1 + (i % (TONES.length - 1))];

/** Blurred colour field standing in for the template's photography */
export function SoftField({
  tone = "dusk",
  dots = false,
  sharp = false,
  className,
}: {
  tone?: Tone;
  dots?: boolean;
  sharp?: boolean;
  className?: string;
}) {
  return (
    <span aria-hidden className={clsx("pointer-events-none block", className)}>
      <span className="soft-field block" data-tone={tone} data-sharp={sharp ? "" : undefined} />
      {dots && <span className="soft-dots block" />}
    </span>
  );
}

/** Page section with the template's vertical rhythm */
export function Section({
  id,
  children,
  className,
  inner,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Extra classes on the inner 1440px frame */
  inner?: string;
}) {
  return (
    <section id={id} className={clsx("relative scroll-mt-24 py-24 sm:py-32", className)}>
      <div className={clsx(container, inner)}>{children}</div>
    </section>
  );
}

/** Two-tone display heading (word reveal) with an optional lead under it */
export function SectionHead({
  title,
  muted,
  lead: leadText,
  className,
  titleClassName,
  as = "h2",
  id,
}: {
  title: string;
  muted?: string;
  lead?: ReactNode;
  className?: string;
  titleClassName?: string;
  as?: "h1" | "h2";
  id?: string;
}) {
  return (
    <div className={className}>
      <Words as={as} id={id} text={title} muted={muted} className={clsx(as === "h1" ? h1 : h2, titleClassName)} />
      {leadText && (
        <Reveal delay={0.1}>
          <p className={clsx(lead, "mt-6 max-w-[30rem]")}>{leadText}</p>
        </Reveal>
      )}
    </div>
  );
}

/** Intro block for inner pages (catalog etc.) — clears the fixed header */
export function PageIntro({
  title,
  muted,
  lead: leadText,
  children,
}: {
  title: string;
  muted?: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className={clsx(container, "pt-[clamp(132px,14vw,190px)] pb-8")}>
      <Words as="h1" text={title} muted={muted} className={clsx(h2, "max-w-[16ch] text-[clamp(48px,7.6vw,128px)] !leading-[0.94]")} />
      {leadText && (
        <Reveal delay={0.15}>
          <p className={clsx(lead, "mt-8 max-w-[34rem]")}>{leadText}</p>
        </Reveal>
      )}
      {children}
    </section>
  );
}

/** Rounded stat tiles from the template: a circle and a wide card */
export function StatCircle({ value, label, className }: { value: string; label: string; className?: string }) {
  return (
    <div className={clsx("grid size-[176px] shrink-0 place-items-center rounded-full bg-muted p-5 text-center", className)}>
      <div>
        <p className="text-[46px] leading-none font-medium tracking-[-0.05em]">{value}</p>
        <p className="mx-auto mt-2 max-w-[8rem] text-[13px] leading-snug text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function StatCard({
  value,
  title,
  body,
  className,
}: {
  value: string;
  title: string;
  body?: string;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "grid w-full grid-cols-[minmax(80px,auto)_1fr] gap-5 rounded-[28px] bg-muted p-6 sm:h-[176px] sm:w-[400px]",
        className,
      )}
    >
      <p className="text-[46px] leading-none font-medium tracking-[-0.05em]">{value}</p>
      <div className="flex flex-col justify-between gap-2">
        <p className="text-[17px] leading-snug font-medium tracking-[-0.02em]">{title}</p>
        {body && <p className="text-[14px] leading-snug text-muted-foreground">{body}</p>}
      </div>
    </div>
  );
}
