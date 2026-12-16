import Link from "next/link";
import { clsx } from "clsx";
import type { SanityCourse } from "@/types/sanity";
import { courseLessonCount, getCourseDiscount } from "@/lib/courses";
import {
  ArrowIcon,
  CheckIcon,
  container,
  focusRing,
  ghostButton,
  h1,
  Pill,
  Reveal,
  SoftField,
} from "@/components/site/primitives";
import { Words } from "@/components/site/Words";

function totalDurationMinutes(course: SanityCourse): number {
  let total = 0;
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      if (lesson.duration) {
        const m = lesson.duration.match(/(\d+)/);
        if (m) total += parseInt(m[1], 10);
      }
    }
  }
  return total;
}

const PERKS = ["Довічний доступ і оновлення", "30 днів гарантії повернення", "Сертифікат після завершення"];

/** Course hero on the template's rounded stage, with a floating price card */
export function CourseHero({ course, hasPurchased = false }: { course: SanityCourse; hasPurchased?: boolean }) {
  const isAvailable = course.status === "available";
  const discount = getCourseDiscount(course);
  const hasDiscount = isAvailable && discount && discount.discountPct > 0;
  const lessonCount = courseLessonCount(course);
  const durationMin = totalDurationMinutes(course);
  const durationHours = durationMin > 0 ? Math.round(durationMin / 60) : null;

  const stats = [
    { value: String(lessonCount), label: "уроків" },
    { value: String(course.modules.length), label: "модулів" },
    ...(durationHours ? [{ value: `${durationHours}+`, label: "годин відео" }] : []),
    { value: "855+", label: "студентів" },
    { value: "4,9", label: "рейтинг" },
  ];

  return (
    <>
      <section
        aria-labelledby="course-title"
        className="relative isolate overflow-hidden rounded-b-[32px] bg-muted pb-14 sm:rounded-b-[44px] sm:pb-20"
      >
        <SoftField tone="hero" className="absolute inset-0 -z-20 opacity-80" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[60%] bg-[linear-gradient(to_top,var(--muted),transparent)]" />

        <div className={clsx(container, "grid gap-12 pt-[118px] lg:grid-cols-12 lg:gap-10 lg:pt-[140px]")}>
          <div className="lg:col-span-7">
            <Reveal y={0} x={-16} amount={0} className="flex flex-wrap items-center gap-2">
              <Link
                href="/courses"
                className={clsx(
                  "inline-flex h-9 items-center gap-2 rounded-full bg-background/70 px-3.5 text-[13px] font-medium backdrop-blur-md transition-colors hover:bg-background",
                  focusRing,
                )}
              >
                <ArrowIcon direction="left" className="size-3.5" />
                Усі курси
              </Link>
              <Pill>{isAvailable ? "Доступний зараз" : "Скоро відкриється"}</Pill>
              {hasDiscount && <Pill tone="accent">−{discount.discountPct}%</Pill>}
            </Reveal>

            <Words as="h1" id="course-title" text={course.title} className={clsx(h1, "mt-8 max-w-[15ch] text-[clamp(44px,5.6vw,92px)]")} />

            {course.tagline && (
              <Reveal delay={0.15} amount={0}>
                <p className="mt-6 max-w-[34rem] text-[clamp(17px,1.4vw,20px)] leading-[1.45] text-foreground/80">{course.tagline}</p>
              </Reveal>
            )}
            {course.description && (
              <Reveal delay={0.22} amount={0}>
                <p className="mt-4 max-w-[38rem] text-[15px] leading-relaxed text-muted-foreground">{course.description}</p>
              </Reveal>
            )}
            <Reveal delay={0.3} amount={0} className="mt-8 flex flex-wrap items-center gap-2">
              {hasPurchased ? (
                <Link
                  href={`/academy/${course.slug}`}
                  className={clsx(
                    "group inline-flex h-14 items-center gap-4 rounded-full bg-background p-1.5 pr-7 text-[15px] font-medium shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)]",
                    focusRing,
                  )}
                >
                  <span className="grid h-full w-[74px] place-items-center rounded-full bg-muted">
                    <ArrowIcon />
                  </span>
                  Продовжити навчання
                </Link>
              ) : isAvailable ? (
                <a
                  href="#pricing"
                  className={clsx(
                    "group inline-flex h-14 items-center gap-4 rounded-full bg-background p-1.5 pr-7 text-[15px] font-medium shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)] transition-[scale] duration-300 active:scale-[0.97]",
                    focusRing,
                  )}
                >
                  <span className="grid h-full w-[74px] place-items-center rounded-full bg-muted">
                    <ArrowIcon direction="down" />
                  </span>
                  {typeof course.priceUSD === "number" ? `Отримати доступ · $${course.priceUSD}` : "Отримати доступ"}
                </a>
              ) : null}
              <a href="#curriculum" className={ghostButton}>
                Переглянути програму
              </a>
            </Reveal>
          </div>

          {/* Floating summary card — the template's hero side card */}
          <Reveal x={24} y={0} blur={12} amount={0} delay={0.25} className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <div className="relative mx-auto max-w-[400px]">
              <span aria-hidden className="absolute inset-x-[8%] -bottom-[14px] h-10 rounded-b-[24px] bg-[#101216] light:bg-[#e9ecee]" />
              <div className="relative rounded-[30px] bg-[#171a1f] p-[5px] shadow-[0_24px_48px_-28px_rgb(0_0_0/0.9)] light:bg-white light:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.45)]">
                <div className="relative overflow-hidden rounded-[25px] bg-ink p-6 text-white">
                  <SoftField tone="dusk" dots className="absolute inset-0 opacity-90" />
                  <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(7_9_13/0.9)_20%,rgb(7_9_13/0.3))]" />
                  <div className="relative">
                    <Pill tone="glass">{isAvailable ? "Один платіж" : "Незабаром"}</Pill>
                    {isAvailable && typeof course.priceUSD === "number" ? (
                      <p className="mt-10 flex items-baseline gap-3">
                        <span className="text-[64px] leading-none font-medium tracking-[-0.05em]">${course.priceUSD}</span>
                        {hasDiscount && <span className="text-[18px] text-white/50 line-through">${discount.originalPrice}</span>}
                      </p>
                    ) : (
                      <p className="mt-10 text-[34px] leading-none font-medium tracking-[-0.04em]">Скоро старт</p>
                    )}
                    <ul className="mt-6 flex flex-col gap-2">
                      {PERKS.map((p) => (
                        <li key={p} className="flex gap-2.5 text-[14px] text-white/85">
                          <CheckIcon />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className={clsx(container, "mt-3")}>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.05} y={18}>
              <div className="flex h-full flex-col justify-between gap-6 rounded-[28px] bg-muted p-6">
                <dt className="order-2 text-[13.5px] text-muted-foreground">{s.label}</dt>
                <dd className="text-[clamp(36px,3.6vw,54px)] leading-none font-medium tracking-[-0.05em]">{s.value}</dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </>
  );
}
