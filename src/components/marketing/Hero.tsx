import Link from "next/link";
import { clsx } from "clsx";
import type { CSSProperties } from "react";
import { ArrowButton, container, ease, focusRing, h1, Pill, Reveal, SoftField } from "@/components/site/primitives";
import { FlowField } from "@/components/site/FlowField";
import { courseMeta } from "@/components/marketing/HomeSections";
import type { SanityCourse } from "@/types/sanity";

const WORDMARK = "qaroadmap";

/** Template hero: rounded muted stage, soft colour field, giant wordmark */
export function Hero({ featured }: { featured?: SanityCourse }) {
  return (
    <>
      <section
        aria-labelledby="hero-title"
        className="group/hero relative isolate flex h-[calc(100svh-72px)] max-h-[64vw] min-h-[600px] flex-col overflow-hidden bg-muted [--r:32px] max-sm:max-h-none sm:[--r:44px]"
      >
        {/* Rounded bottom corners painted on top in the page colour, not clipped:
            some GPUs ignore a rounded clip on the WebGL canvas and show white there */}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 z-30 size-(--r) bg-[radial-gradient(circle_var(--r)_at_100%_0,transparent_calc(var(--r)-0.75px),var(--background)_var(--r))]"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute right-0 bottom-0 z-30 size-(--r) bg-[radial-gradient(circle_var(--r)_at_0_0,transparent_calc(var(--r)-0.75px),var(--background)_var(--r))]"
        />
        <SoftField tone="hero" className="absolute inset-0 -z-20" />
        <FlowField className="absolute inset-0 -z-20" />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[55%] bg-[linear-gradient(to_top,color-mix(in_srgb,var(--muted)_70%,transparent),transparent)]"
        />

        <p
          aria-hidden
          className="rise-letters pointer-events-none absolute inset-x-0 bottom-0 z-0 translate-y-[0.13em] text-center text-[18.6vw] leading-[0.8] font-medium tracking-[-0.065em] whitespace-nowrap text-white mix-blend-overlay select-none"
        >
          {WORDMARK.split("").map((ch, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {ch}
            </span>
          ))}
        </p>

        <div className={clsx(container, "relative z-10 flex flex-1 items-start justify-between pt-[118px] lg:pt-[128px]")}>
          <div className="max-w-[34rem]">
            <h1 id="hero-title" className={h1}>
              <Reveal x={-24} y={0} blur={12} amount={0}>
                Від першого тест-кейсу
              </Reveal>{" "}
              <Reveal x={-24} y={0} blur={12} amount={0} delay={0.1} className="text-muted-foreground">
                до автотестів.
              </Reveal>
            </h1>
            <Reveal y={14} blur={12} amount={0} delay={0.25}>
              <p className="mt-5 text-[15px] leading-[1.55] text-pretty text-foreground/70">
                <span className="sm:block">Покрокові курси з тестування ПЗ українською —</span>{" "}
                <span className="sm:block">ручне, API та автоматизація з реальними проєктами.</span>
              </p>
            </Reveal>
            <Reveal y={14} blur={12} amount={0} delay={0.35} className="mt-7 flex flex-wrap items-center gap-2">
              <ArrowButton href="/courses">Обрати курс</ArrowButton>
              <Link
                href="#about"
                className={clsx(
                  "inline-flex h-14 items-center rounded-full px-5 text-[15px] font-medium transition-colors duration-300 hover:bg-foreground/[0.06] max-sm:hidden",
                  focusRing,
                )}
              >
                Як це працює
              </Link>
            </Reveal>
          </div>

          {featured && (
            <Reveal x={24} y={0} blur={12} amount={0} delay={0.3} className="hidden md:block">
              <Link
                href={`/courses/${featured.slug}`}
                className={clsx("group relative block w-[clamp(270px,21vw,316px)] rounded-[28px]", focusRing)}
              >
                <span
                  aria-hidden
                  className={clsx(
                    "absolute inset-x-[8%] -bottom-[14px] h-10 rounded-b-[24px] bg-[#101216] transition-transform duration-700 group-hover:translate-y-1 light:bg-[#e9ecee]",
                    ease,
                  )}
                />
                <span className="relative block rounded-[28px] bg-[#171a1f] p-[5px] shadow-[0_24px_48px_-28px_rgb(0_0_0/0.9)] light:bg-white light:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.45)]">
                  <span className="relative block aspect-[16/10] overflow-hidden rounded-[23px] bg-[#080a0e]">
                    <SoftField
                      tone="dusk"
                      dots
                      className={clsx("absolute inset-0 scale-110 transition-transform duration-[1.2s] group-hover:scale-125", ease)}
                    />
                    <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(7_9_13/0.86)_8%,rgb(7_9_13/0.35)_55%,rgb(7_9_13/0.08))]" />
                    <Pill tone="glass" className="absolute top-3.5 left-3.5">
                      Флагманський курс
                    </Pill>
                    <span className="absolute inset-x-4 bottom-3.5">
                      <span className="line-clamp-2 block text-[20px] leading-tight font-medium tracking-[-0.025em] text-white">
                        {featured.title}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-white/70">{courseMeta(featured) || "Скоро відкриється"}</span>
                    </span>
                  </span>
                </span>
              </Link>
            </Reveal>
          )}
        </div>
      </section>

      <div className="flex h-[72px] items-center justify-center">
        <a
          href="#about"
          aria-label="Прокрутити до наступної секції"
          className="cue grid h-11 w-9 place-items-center rounded-full text-muted-foreground transition-colors duration-300 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <svg aria-hidden viewBox="0 0 24 24" fill="none" className="size-5">
            <path d="M7 7l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7 13l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </>
  );
}
