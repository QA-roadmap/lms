import Link from "next/link";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import {
  ArrowButton,
  ArrowIcon,
  container,
  ease,
  focusRing,
  ghostButton,
  h2,
  lead,
  Pill,
  Reveal,
  roundButton,
  SoftField,
  StatCard,
  StatCircle,
  toneAt,
  type Tone,
} from "@/components/site/primitives";
import { Words } from "@/components/site/Words";
import { CourseDeck, RouteLine, type DeckItem } from "@/components/marketing/HomeInteractive";
import { courseLessonCount } from "@/lib/courses";
import type { SanityCourse } from "@/types/sanity";
import { FlowField } from "@/components/site/FlowField";
import { ApiMotion, AutoMotion, ManualMotion } from "@/components/marketing/TrackMotion";

/** "N модулів · M уроків", or empty for courses whose curriculum isn't published yet */
export function courseMeta(course: SanityCourse) {
  const lessons = courseLessonCount(course);
  if (lessons === 0) return "";
  return `${course.modules.length} модулів · ${lessons} уроків`;
}

export function coursePrice(course: SanityCourse) {
  return typeof course.priceUSD === "number" ? `$${course.priceUSD} · одноразово` : "";
}

/** The featured course: first available flagship, else first available, else first */
export function pickFeatured(courses: SanityCourse[]) {
  const available = courses.filter((c) => c.status === "available");
  return available.find((c) => (c.courseType ?? "flagship") === "flagship") ?? available[0] ?? courses[0];
}

/** Tiny blurred capsule set inline with display text */
/* ---------- Про платформу: statement + four format cards ---------- */

const FORMAT: { tag: string; title: string; body: string; look: "ink" | Tone | "muted" }[] = [
  { tag: "Безкоштовно", title: "Перші уроки без реєстрації", body: "Спробуй формат подачі, перш ніж щось купувати.", look: "ink" },
  { tag: "Практика", title: "Завдання в кожному модулі", body: "Чек-листи, тест-кейси, запити в Postman і автотести.", look: "dusk" },
  { tag: "Назавжди", title: "Купуєш курс один раз", body: "Доступ і всі майбутні оновлення — без підписок.", look: "ember" },
  { tag: "Сертифікат", title: "Посилання для LinkedIn", body: "Після фінального проєкту — сертифікат для резюме.", look: "muted" },
];

export function HomeAbout() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative scroll-mt-24 py-28 sm:py-36 lg:py-44">
      <div className={container}>
        <div className="mx-auto max-w-[1180px] text-center">
          <h2 id="about-title" className="sr-only">
            Про платформу
          </h2>
          <Words
            as="p"
            className="text-[clamp(36px,5.6vw,88px)] leading-[1.04] font-medium tracking-[-0.045em] text-balance"
            text="QA Roadmap — маршрут для тих, хто думає тест-кейсами."
            muted="Від першого баг-репорту до автотестів."
          />
          <Reveal className="mx-auto mt-10 max-w-[28rem]">
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              Кожен курс закриває окремий етап шляху в тестуванні — з реальними чек-листами, тест-кейсами й проєктами, які
              не соромно показати в портфоліо.
            </p>
          </Reveal>
        </div>

        <RouteLine />

        <div className="mt-20 grid grid-cols-2 gap-2 sm:mt-28 sm:gap-3 lg:grid-cols-4">
          {FORMAT.map((f, i) => {
            const onDark = f.look !== "muted";
            return (
              <Reveal key={f.tag} delay={i * 0.08} y={40} className={clsx(i % 2 === 1 && "sm:mt-[34%]")}>
                <article className="group relative aspect-[3/4] sm:aspect-[4/5]">
                  <div
                    className={clsx(
                      "notch absolute inset-0 overflow-hidden rounded-[28px]",
                      f.look === "ink" ? "bg-ink-2" : f.look === "muted" ? "bg-muted" : "bg-ink",
                    )}
                  >
                    {f.look === "ink" && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1.4px)] [mask-image:radial-gradient(120%_80%_at_80%_10%,black,transparent_70%)] [background-size:9px_9px] opacity-50"
                      />
                    )}
                    {f.look !== "ink" && f.look !== "muted" && (
                      <>
                        <SoftField tone={f.look} className={clsx("absolute inset-0 scale-110 transition-transform duration-[1.4s] group-hover:scale-100", ease)} />
                        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(8_9_12/0.82),rgb(8_9_12/0.1)_60%)]" />
                      </>
                    )}
                    <Pill tone={onDark ? "glass" : "soft"} className="absolute top-4 left-4 sm:top-5 sm:left-5">
                      {f.tag}
                    </Pill>
                    <span className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5">
                      <span
                        className={clsx(
                          "block text-[16px] leading-[1.12] font-medium tracking-[-0.025em] text-balance sm:text-[22px] sm:tracking-[-0.03em]",
                          onDark ? "text-white" : "text-foreground",
                        )}
                      >
                        {f.title}
                      </span>
                      <span
                        className={clsx(
                          "mt-2 hidden max-w-[17rem] text-[13.5px] leading-snug sm:block",
                          onDark ? "text-white/65" : "text-muted-foreground",
                        )}
                      >
                        {f.body}
                      </span>
                    </span>
                  </div>
                  <Link
                    href="/courses"
                    aria-label={`${f.tag}: до каталогу курсів`}
                    className={clsx(roundButton, "absolute top-0 right-0 group-hover:-rotate-45")}
                  >
                    <ArrowIcon />
                  </Link>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Програми: stats, giant heading, course deck ---------- */

export function HomePrograms({ courses }: { courses: SanityCourse[] }) {
  if (courses.length === 0) return null;
  const lessons = courses.reduce((acc, c) => acc + courseLessonCount(c), 0);
  // Launched courses first, then the rest in catalog order
  const ordered = [...courses].sort((a, b) => (a.status === "available" ? 0 : 1) - (b.status === "available" ? 0 : 1));
  const items: DeckItem[] = ordered.map((c, i) => ({
    slug: c.slug,
    title: c.title,
    meta: courseMeta(c),
    price: coursePrice(c),
    tone: toneAt(i),
    available: c.status === "available",
  }));

  return (
    <section id="programs" aria-labelledby="programs-title" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <div className={container}>
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-stretch sm:justify-between">
          <Reveal>
            <StatCircle value={String(courses.length)} label="курсів у каталозі QA Roadmap" />
          </Reveal>
          <Reveal delay={0.08} className="w-full sm:w-auto">
            <StatCard value="4,9" title="Оцінка від студентів" body={`${lessons}+ уроків — від основ до автоматизації.`} />
          </Reveal>
        </div>
        <h2 id="programs-title" className="relative mt-12 text-[clamp(52px,9.6vw,168px)] leading-[0.92] font-medium tracking-[-0.055em] md:mt-6">
          <Reveal x={-40} y={0} className="block text-muted-display">
            Кожен курс —
          </Reveal>
          <Reveal x={40} y={0} delay={0.1} className="block text-right">
            один маршрут.
          </Reveal>
        </h2>
        <CourseDeck items={items} />
        <Reveal className="mt-10 flex justify-center">
          <Link href="/courses" className={ghostButton}>
            Увесь каталог курсів
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Напрями: three columns with giant words ---------- */

type Track = {
  word: string;
  title: string;
  body: string;
  align: "left" | "center" | "right";
  Motion: (props: { className?: string }) => ReactNode;
};

const TRACKS: Track[] = [
  {
    word: "Ручне.",
    title: "Тестуй як професіонал",
    body: "Тест-дизайн, чек-листи й баг-репорти, з якими розробники не сперечаються.",
    align: "left",
    Motion: ManualMotion,
  },
  {
    word: "API.",
    title: "Зазирни під капот",
    body: "Postman, REST, статус-коди й SQL — перевіряєш дані там, де вони живуть.",
    align: "center",
    Motion: ApiMotion,
  },
  {
    word: "Авто.",
    title: "Тести, що біжать самі",
    body: "Selenium і Playwright: від першого скрипта до власного фреймворку в портфоліо.",
    align: "right",
    Motion: AutoMotion,
  },
];

export function HomeTracks() {
  return (
    <section id="tracks" aria-labelledby="tracks-title" className="relative overflow-hidden py-24 sm:py-36">
      <div className={container}>
        <h2 id="tracks-title" className="sr-only">
          Напрями навчання
        </h2>
        <div className="grid gap-16 md:grid-cols-3 md:gap-8">
          {TRACKS.map((t) => (
            <div key={t.word} className="flex flex-col">
              <div className="@container">
                <Reveal y={30} blur={16}>
                  <p
                    aria-hidden
                    className={clsx(
                      "text-[length:min(22cqi,132px)] leading-[0.9] font-medium tracking-[-0.055em] whitespace-nowrap",
                      t.align === "center" && "md:text-center",
                      t.align === "right" && "md:text-right",
                    )}
                  >
                    {t.word}
                  </p>
                </Reveal>
              </div>
              <Reveal y={40} delay={0.08} className="mx-auto mt-6 aspect-square w-full max-w-[440px] md:mt-10">
                <t.Motion />
              </Reveal>
              <Reveal
                className={clsx(
                  "mt-6 max-w-[22rem]",
                  t.align === "center" && "md:mx-auto md:text-center",
                  t.align === "right" && "md:ml-auto md:text-right",
                )}
              >
                <h3 className="text-[19px] font-medium tracking-[-0.025em]">{t.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-balance text-muted-foreground">{t.body}</p>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Почати: closing CTA stage ---------- */

export function HomeCTA({
  title = "Почни свій шлях",
  muted = "у QA сьогодні",
  text = "Перші уроки кожного курсу відкриті безкоштовно — спробуй формат, перш ніж купувати.",
  href = "/courses",
  cta = "Обрати курс",
}: {
  title?: string;
  muted?: string;
  text?: string;
  href?: string;
  cta?: string;
}) {
  return (
    <section id="start" aria-labelledby="start-title" className="relative scroll-mt-24 px-2 pt-20 sm:px-3 sm:pt-28">
      <div className="relative isolate flex min-h-[min(88svh,860px)] flex-col overflow-hidden rounded-[32px] bg-muted sm:rounded-[44px]">
        <SoftField tone="hero" className="absolute inset-0 -z-20" />
        <FlowField className="absolute inset-0 -z-20" />
        <span className="absolute inset-x-0 bottom-0 -z-10 h-[30%] bg-[linear-gradient(to_top,color-mix(in_srgb,var(--muted)_70%,transparent),transparent)]" />
        <div className={clsx(container, "relative pt-14 pb-12 sm:pt-20")}>
          <Words id="start-title" text={title} muted={muted} className={clsx(h2, "max-w-[11ch] text-[clamp(48px,7.6vw,128px)] !leading-[0.94]")} />
          <Reveal>
            <p className={clsx(lead, "mt-6 max-w-[24rem] text-foreground/80")}>{text}</p>
          </Reveal>
          <Reveal delay={0.08} className="mt-9 flex flex-wrap items-center gap-4">
            <ArrowButton href={href}>{cta}</ArrowButton>
            <a href="mailto:support@qaroadmap.dev" className={clsx(ghostButton, focusRing)}>
              Написати нам
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
