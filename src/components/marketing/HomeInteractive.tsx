"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { clsx } from "clsx";
import { Bug, Database, FlaskConical, GitBranch, ListChecks, MousePointerClick, Send } from "lucide-react";
import { useReducedMotionPref } from "@/components/site/Reveal";
import { Words } from "@/components/site/Words";
import { ArrowIcon, ease, focusRing, roundButton, SoftField, type Tone } from "@/components/site/primitives";

/* =====================================================================
   Course deck — the template's draggable stack of outputs
   ===================================================================== */

export type DeckItem = { slug: string; title: string; meta: string; price: string; tone: Tone; available: boolean };

const STACK = [
  { t: "none", dim: 0 },
  { t: "translateX(32px) translateY(12px) scale(0.94) rotate(8deg)", dim: 0.3 },
  { t: "translateX(-29px) translateY(20px) scale(0.88) rotate(-9deg)", dim: 0.5 },
];
const HIDDEN = { t: "translateX(-16px) translateY(24px) scale(0.8) rotate(-5deg)", dim: 0.6 };

export function CourseDeck({ items }: { items: DeckItem[] }) {
  const [index, setIndex] = useState(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const n = items.length;
  const go = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n]);

  const onDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, moved: false };
  };
  const onUp = (e: PointerEvent) => {
    const start = drag.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 50) {
      start.moved = true;
      go(dx < 0 ? 1 : -1);
    }
  };

  if (n === 0) return null;
  const current = items[index];

  return (
    <>
      <div
        className="group/stage relative mx-auto mt-14 w-[min(270px,72vw)] cursor-grab sm:w-[clamp(240px,25vw,390px)] touch-pan-y select-none active:cursor-grabbing sm:-mt-[clamp(200px,28vw,440px)]"
        onPointerDown={onDown}
        onPointerUp={onUp}
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
          drag.current = null;
        }}
      >
        <div className="relative aspect-[4/5] -rotate-[10deg]">
          {items.map((item, i) => {
            const offset = (i - index + n) % n;
            const s = STACK[offset] ?? HIDDEN;
            const top = offset === 0;
            return (
              <div
                key={item.slug}
                aria-hidden={!top}
                className={clsx("absolute inset-0 transition-[transform,opacity] duration-700 will-change-transform", ease, !top && "pointer-events-none")}
                style={{ zIndex: 100 - offset, transform: s.t, opacity: offset < STACK.length ? 1 : 0 }}
              >
                <Link
                  href={`/courses/${item.slug}`}
                  tabIndex={top ? 0 : -1}
                  draggable={false}
                  className={clsx(
                    "absolute inset-0 block overflow-hidden rounded-[30px] bg-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.5)]",
                    focusRing,
                  )}
                >
                  <SoftField tone={item.tone} dots className="absolute inset-0" />
                  <span className="absolute inset-x-6 top-6 text-[clamp(24px,2.3vw,34px)] leading-[1.02] font-medium tracking-[-0.04em] text-balance text-white">
                    {item.title}
                  </span>
                  <span className="absolute inset-0 bg-ink transition-opacity duration-700" style={{ opacity: s.dim }} />
                  <span
                    className={clsx(
                      "absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-[18px] bg-black/35 px-4 py-3 text-white backdrop-blur-xl transition-opacity duration-500",
                      top ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-medium">{item.available ? item.price || "Детальніше" : "Скоро"}</span>
                      <span className="block truncate text-[12px] text-white/80">{item.meta || "Програма готується"}</span>
                    </span>
                    <span className="shrink-0 text-[12px] text-white/80 tabular-nums">
                      {i + 1} з {n}
                    </span>
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
        <span
          aria-hidden
          className="pointer-events-none absolute -top-5 -left-8 z-[300] hidden rounded-full bg-white px-3 py-1.5 text-[12px] font-medium text-[#0d0e12] opacity-0 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.4)] transition-opacity duration-300 group-hover/stage:opacity-100 pointer-fine:block"
        >
          Тягни
        </span>
      </div>

      <div className="relative mx-auto mt-16 flex w-full max-w-[520px] items-center justify-between sm:mt-20">
        <button type="button" aria-label="Попередній курс" onClick={() => go(-1)} className={clsx(roundButton, "hover:opacity-85")}>
          <ArrowIcon direction="left" />
        </button>
        <div className="flex items-center gap-1.5" aria-hidden>
          {items.map((item, i) => (
            <span
              key={item.slug}
              className={clsx(
                "h-1.5 rounded-full transition-[width,background-color] duration-500",
                ease,
                i === index ? "w-6 bg-foreground" : "w-1.5 bg-foreground/20",
              )}
            />
          ))}
        </div>
        <button type="button" aria-label="Наступний курс" onClick={() => go(1)} className={clsx(roundButton, "hover:opacity-85")}>
          <ArrowIcon />
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        {current.title}, курс {index + 1} з {n}
      </p>
    </>
  );
}

/* =====================================================================
   Process — sticky scroll, the picture resolves from soft to sharp
   ===================================================================== */

const STEPS = [
  {
    title: "Теорія",
    body: "Короткі уроки й презентації — лише те, що реально використовують QA-команди в продуктах.",
    caption: "Урок 2.3 · Еквівалентні класи та граничні значення",
  },
  {
    title: "Практика",
    body: "Чек-листи, тест-кейси, баг-репорти, запити в Postman і автотести — на кожен модуль своє завдання.",
    caption: "BUG-142 · Кошик не оновлює суму після видалення товару",
  },
  {
    title: "Результат",
    body: "Фінальний проєкт у портфоліо та сертифікат із публічним посиланням для резюме й LinkedIn.",
    caption: "✓ 48 passed — фінальний проєкт здано",
  },
];
const SKILLS = [
  { label: "Тест-дизайн", v: [35, 70, 90] },
  { label: "API", v: [15, 60, 80] },
  { label: "Автоматизація", v: [5, 35, 75] },
];
const BLUR = [26, 12, 0];

export function ProcessSteps() {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reduced) return;
    // Below lg the section is a plain stacked block (no sticky scroll): every
    // step is shown, and the picture resolves to the final state once in view.
    if (!window.matchMedia("(min-width: 1024px)").matches) {
      const el = stage.current;
      if (!el) return;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          setActive(STEPS.length - 1);
          io.disconnect();
        },
        { threshold: 0.45 },
      );
      io.observe(el);
      return () => io.disconnect();
    }
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      if (span <= 0) return;
      const p = Math.min(1, Math.max(0, -r.top / span));
      setProgress(p);
      setActive(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  const local = reduced ? 1 : Math.min(1, Math.max(0, progress * STEPS.length - active));

  return (
    <section ref={ref} id="how" aria-labelledby="process-title" className="relative scroll-mt-16 lg:motion-safe:h-[320svh]">
      <div className="top-0 flex lg:min-h-svh lg:items-center lg:py-0 lg:motion-safe:sticky lg:motion-safe:h-svh">
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <div className="lg:col-span-5">
            <h2
              id="process-title"
              className="text-[clamp(40px,5.4vw,84px)] leading-[0.96] font-medium tracking-[-0.05em] text-balance"
            >
              Від уроку до офера<span className="text-muted-foreground"> за три кроки</span>
            </h2>
            <ol className="mt-8 flex flex-col gap-2 lg:mt-14 lg:gap-1">
              {STEPS.map((s, i) => {
                const on = i === active;
                return (
                  <li
                    key={s.title}
                    aria-current={on ? "step" : undefined}
                    className={clsx(
                      "rounded-[24px] px-5 py-4 transition-[filter,opacity,background-color] duration-700 max-lg:bg-muted sm:px-6 sm:py-5",
                      ease,
                      on ? "bg-muted" : "lg:opacity-60 lg:blur-[1.2px]",
                    )}
                    onClick={() => reduced && setActive(i)}
                  >
                    <p className="flex items-baseline gap-3 text-[20px] font-medium tracking-[-0.03em] sm:text-[24px]">
                      <span className="text-[13px] font-medium text-muted-foreground tabular-nums lg:hidden">0{i + 1}</span>
                      {s.title}
                    </p>
                    <p
                      className={clsx(
                        "grid transition-[grid-template-rows,opacity] duration-700 max-lg:grid-rows-[1fr] max-lg:opacity-100",
                        ease,
                        on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="block max-w-[26rem] pt-2 text-[15px] leading-relaxed text-muted-foreground">{s.body}</span>
                      </span>
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>

          <div ref={stage} className="relative lg:col-span-7">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-ink sm:aspect-[5/4] sm:rounded-[34px]">
              <div
                className={clsx("absolute inset-0 transition-[filter,transform] duration-1000", ease)}
                style={{
                  filter: `blur(${BLUR[active]}px) saturate(${0.6 + active * 0.2})`,
                  transform: `scale(${1.16 - active * 0.08})`,
                }}
              >
                {/* Photo: Jonas Leupe on Unsplash — unsplash.com/photos/NmVC9Le16eo (cropped 5:4 to the desk via rect) */}
                <Image
                  src="https://images.unsplash.com/photo-1612534526511-dd27833d6e50?rect=277,971,3605,2884&auto=format&w=1800&q=80"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  className="object-cover object-[55%_45%]"
                />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.25),transparent_35%,transparent_60%,rgb(0_0_0/0.45))]" />
              </div>
              <span
                aria-hidden
                className="soft-dots transition-opacity duration-1000"
                style={{ opacity: 0.6 - active * 0.25 }}
              />

              <div
                className={clsx(
                  "absolute top-4 left-4 w-[min(240px,60%)] rounded-[18px] max-sm:right-4 max-sm:w-auto bg-black/35 p-4 text-white backdrop-blur-xl transition-[opacity,translate,filter] duration-700",
                  ease,
                  active >= 1 ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0 blur-sm",
                )}
              >
                {SKILLS.map((sk) => {
                  const v = sk.v[active];
                  return (
                    <div key={sk.label} className="mt-3 first:mt-0">
                      <div className="flex justify-between text-[12px] text-white/80">
                        <span>{sk.label}</span>
                        <span className="tabular-nums">{v}</span>
                      </div>
                      <div className="relative mt-1.5 h-1 rounded-full bg-white/20">
                        <span className={clsx("absolute inset-y-0 left-0 rounded-full bg-white transition-[width] duration-1000", ease)} style={{ width: `${v}%` }} />
                        <span
                          className={clsx("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgb(255_255_255/0.18)] transition-[left] duration-1000", ease)}
                          style={{ left: `${v}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className={clsx(
                  "absolute top-4 right-4 flex items-center gap-2 rounded-full max-sm:top-[172px] max-sm:right-auto max-sm:left-4 bg-white px-3.5 py-2 text-[13px] font-medium text-[#0d0e12] transition-[opacity,translate,filter] duration-700",
                  ease,
                  active === 2 ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0 blur-sm",
                )}
              >
                <span aria-hidden className="size-2 rounded-full bg-[var(--ok)]" />
                Сертифікат готовий
              </div>

              <div className="absolute bottom-4 left-4 max-w-[calc(100%-212px)] rounded-[18px] bg-black/35 px-4 py-3 text-[14px] text-white backdrop-blur-xl max-lg:right-4 max-lg:max-w-none">
                <span key={active} className="animate-[menu-item-in_0.7s_cubic-bezier(0.22,1,0.36,1)_both] text-white/90">
                  {STEPS[active].caption}
                </span>
                <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] animate-pulse bg-white" />
              </div>
            </div>
            <div className="absolute right-0 bottom-0 hidden h-[54px] w-[168px] items-center gap-3 rounded-full bg-muted px-5 lg:flex">
              <span className="text-[13px] font-medium text-muted-foreground tabular-nums">
                {active + 1} з {STEPS.length}
              </span>
              <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                <span className="absolute inset-0 origin-left rounded-full bg-foreground" style={{ transform: `scaleX(${local})` }} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   Tools rail — horizontal cards inside a muted panel
   ===================================================================== */

const TOOLS: { name: string; body: string; code: string; tone: Tone; icon: ReactNode }[] = [
  { name: "Тест-дизайн", body: "Еквівалентні класи, граничні значення, pairwise — тести без зайвого.", code: "EP · BVA · pairwise", tone: "dusk", icon: <ListChecks /> },
  { name: "Баг-репорти", body: "Кроки, очікуване, фактичне — так, щоб розробник відтворив з першого разу.", code: "BUG-142 · Critical", tone: "ember", icon: <Bug /> },
  { name: "Postman", body: "Запити, змінні, тести відповіді та колекції для API.", code: "GET /api/users → 200", tone: "sand", icon: <Send /> },
  { name: "SQL", body: "Перевіряєш дані в базі сам, а не чекаєш на розробника.", code: "SELECT * FROM orders", tone: "sea", icon: <Database /> },
  { name: "Git", body: "Гілки, коміти й пул-реквести для твого тестового коду.", code: "git commit -m \"tests\"", tone: "fog", icon: <GitBranch /> },
  { name: "Selenium", body: "Класика автоматизації вебу, яку досі питають на співбесідах.", code: "driver.find_element()", tone: "moss", icon: <MousePointerClick /> },
  { name: "Playwright", body: "Сучасні стабільні автотести з автоочікуваннями та трейсами.", code: "expect(page).toHaveURL()", tone: "dusk", icon: <FlaskConical /> },
];

export function ToolsRail() {
  const rail = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ start: 0, size: 1, atStart: true, atEnd: false });

  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setPos({
      start: el.scrollWidth ? el.scrollLeft / el.scrollWidth : 0,
      size: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1,
      atStart: el.scrollLeft <= 4,
      atEnd: el.scrollLeft >= max - 4,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const scroll = (d: number) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-tool]");
    el.scrollBy({ left: d * ((card?.offsetWidth ?? 300) + 12), behavior: "smooth" });
  };

  const arrow = clsx(roundButton, "disabled:pointer-events-none disabled:opacity-30");

  return (
    <section id="tools" aria-labelledby="tools-title" className="relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[40rem]">
            <Words
              id="tools-title"
              text="Інструменти,"
              muted="з якими працюють QA."
              className="text-[clamp(40px,5.4vw,84px)] leading-[0.96] font-medium tracking-[-0.05em] text-balance"
            />
            <p className="mt-6 max-w-[28rem] text-[16px] leading-[1.6] text-pretty text-muted-foreground sm:text-[17px]">
              Від першого чек-листа до фреймворку автотестів — усе на практиці, на реальних задачах.
            </p>
          </div>
          <div className="hidden gap-2 sm:flex">
            <button type="button" aria-label="Попередній інструмент" onClick={() => scroll(-1)} disabled={pos.atStart} className={arrow}>
              <ArrowIcon direction="left" />
            </button>
            <button type="button" aria-label="Наступний інструмент" onClick={() => scroll(1)} disabled={pos.atEnd} className={arrow}>
              <ArrowIcon />
            </button>
          </div>
        </div>

        <div
          ref={rail}
          role="region"
          aria-label="Інструменти"
          tabIndex={0}
          onScroll={measure}
          className={clsx(
            "-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:-mx-10 lg:scroll-px-10 lg:px-10 [&::-webkit-scrollbar]:hidden",
            focusRing,
          )}
        >
          {TOOLS.map((t, i) => (
            <article
              key={t.name}
              data-tool
              className="group/card relative aspect-[4/5] w-[clamp(264px,23vw,320px)] shrink-0 snap-start overflow-hidden rounded-[28px] bg-ink text-white"
            >
              <SoftField
                tone={t.tone}
                dots
                className={clsx("absolute inset-0 transition-transform duration-[1.2s] group-hover/card:scale-110", ease)}
              />
              <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(7_9_13/0.82)_6%,rgb(7_9_13/0.2)_52%,transparent)]" />

              <div className="relative flex h-full flex-col p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-full bg-white/14 backdrop-blur-md [&_svg]:size-[18px] [&_svg]:stroke-[1.7]">
                    {t.icon}
                  </span>
                  <span className="text-[13px] text-white/55 tabular-nums">
                    {String(i + 1).padStart(2, "0")} / {String(TOOLS.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <span className="max-w-full truncate rounded-full bg-white/10 px-4 py-2 font-mono text-[12.5px] text-white/85 backdrop-blur-md">
                    {t.code}
                  </span>
                </div>

                <div>
                  <h3 className="text-[22px] leading-tight font-medium tracking-[-0.03em]">{t.name}</h3>
                  <p className="mt-2 text-[14px] leading-snug text-pretty text-white/75">{t.body}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div aria-hidden className="relative mt-8 h-[2px] overflow-hidden rounded-full bg-foreground/10">
          <span
            className="absolute inset-y-0 rounded-full bg-foreground transition-[left,width] duration-300"
            style={{ left: `${pos.start * 100}%`, width: `${pos.size * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   Quote carousel — auto-advancing, with a progress bar between arrows
   ===================================================================== */

export type Quote = { quote: string; name: string; title: string };
const QUOTE_MS = 7000;

export function QuoteCarousel({ quotes }: { quotes: Quote[] }) {
  const reduced = useReducedMotionPref();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = quotes.length;

  useEffect(() => {
    if (reduced || paused || n < 2) return;
    const t = window.setTimeout(() => setI((v) => (v + 1) % n), QUOTE_MS);
    return () => window.clearTimeout(t);
  }, [i, reduced, paused, n]);

  const q = quotes[i];
  const initials = q.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[40px] bg-muted p-7 pt-24 sm:p-10 sm:pt-10 lg:min-h-[480px] lg:p-12">
        <figure key={i} className="flex h-full flex-1 animate-[menu-item-in_0.8s_cubic-bezier(0.22,1,0.36,1)_both] flex-col justify-between gap-12">
          <blockquote className="max-w-[26ch] pr-0 text-[clamp(24px,2.7vw,40px)] leading-[1.14] font-medium tracking-[-0.035em] text-balance sm:pr-24">
            {q.quote}
          </blockquote>
          <figcaption className="flex items-center gap-4">
            <span className="grid size-12 place-items-center rounded-full bg-foreground text-[14px] font-medium text-background">{initials}</span>
            <span>
              <span className="block text-[16px] font-medium">{q.name}</span>
              <span className="block text-[14px] text-muted-foreground">{q.title}</span>
            </span>
          </figcaption>
        </figure>
      </div>
      <div className="absolute top-0 right-0 flex h-14 w-[188px] items-center justify-between gap-3">
        <button type="button" aria-label="Попередній відгук" onClick={() => setI((v) => (v - 1 + n) % n)} className={roundButton}>
          <ArrowIcon direction="left" />
        </button>
        <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
          <span
            key={`${i}-${paused}`}
            className="absolute inset-0 origin-left rounded-full bg-foreground"
            style={
              reduced || paused
                ? { transform: `scaleX(${(i + 1) / n})` }
                : ({ animation: `quote-progress ${QUOTE_MS}ms linear forwards` } as CSSProperties)
            }
          />
        </span>
        <button type="button" aria-label="Наступний відгук" onClick={() => setI((v) => (v + 1) % n)} className={roundButton}>
          <ArrowIcon />
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        Відгук {i + 1} з {n}
      </p>
    </div>
  );
}

/* =====================================================================
   Route line — the roadmap under the about statement; fills on scroll
   ===================================================================== */

const ROUTE = [
  { n: "01", t: "Тест-кейси", d: "Чек-листи й тест-дизайн" },
  { n: "02", t: "Баг-репорти", d: "Дефекти, вимоги, Jira" },
  { n: "03", t: "API", d: "Postman, SQL, логи" },
  { n: "04", t: "Автотести", d: "Playwright і Selenium" },
];

export function RouteLine() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const [scrolled, setScrolled] = useState(0);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setScrolled(Math.max(0, Math.min(1, (vh * 0.9 - r.top) / (vh * 0.5))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  const progress = reduced ? 1 : scrolled;
  const last = ROUTE.length - 1;

  return (
    <div ref={ref} className="relative mx-auto mt-16 max-w-[1080px] sm:mt-20">
      {/* Phones: simple vertical track */}
      <span aria-hidden className="absolute top-[22px] bottom-[22px] left-[21px] w-px bg-foreground/15 sm:hidden" />
      <span
        aria-hidden
        className="absolute top-[22px] left-[21px] w-px bg-accent sm:hidden"
        style={{ height: `calc((100% - 44px) * ${progress})` }}
      />

      {/* sm+: technical track — ruler ticks, progress, signal pulses */}
      <svg aria-hidden className="absolute inset-x-0 top-0 hidden h-[44px] w-full overflow-visible text-foreground sm:block">
        <line x1="12.5%" x2="87.5%" y1="22" y2="22" stroke="currentColor" strokeOpacity="0.14" />
        <line x1="12.5%" x2="87.5%" y1="22" y2="22" stroke="currentColor" strokeOpacity="0.22" strokeWidth="7" strokeDasharray="1 13" />
        <line x1="12.5%" x2={`${12.5 + 75 * progress}%`} y1="22" y2="22" stroke="var(--accent)" strokeWidth="1.5" />
        {!reduced && (
          <line
            x1="12.5%"
            x2={`${12.5 + 75 * progress}%`}
            y1="22"
            y2="22"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="5 55"
            className="animate-[route-signal_1.8s_linear_infinite]"
          />
        )}
      </svg>
      {/* progress head: reticle + readout */}
      <span
        aria-hidden
        className={clsx(
          "absolute top-[22px] hidden -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 sm:block",
          progress > 0.97 && "opacity-0",
        )}
        style={{ left: `calc(12.5% + 75% * ${progress})` }}
      >
        <span className="relative grid size-5 place-items-center rounded-full border border-accent">
          <span className="size-1.5 rounded-full bg-accent" />
          <span className="absolute -top-[5px] left-1/2 h-[4px] w-px -translate-x-1/2 bg-accent" />
          <span className="absolute -bottom-[5px] left-1/2 h-[4px] w-px -translate-x-1/2 bg-accent" />
        </span>
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono text-[10.5px] whitespace-nowrap text-accent tabular-nums">
          {Math.round(progress * 100)}%
        </span>
      </span>

      <ol className="relative grid gap-7 text-left sm:grid-cols-4 sm:gap-4 sm:text-center">
        {ROUTE.map((s, i) => {
          const reached = progress >= i / last - 0.02;
          return (
            <li key={s.n} className="flex items-start gap-4 sm:flex-col sm:items-center sm:gap-0">
              <span
                data-stop
                className={clsx(
                  "relative grid size-11 shrink-0 place-items-center rounded-full text-[13px] font-medium tabular-nums transition-colors duration-500",
                  reached ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
                )}
              >
                {s.n}
                {reached && (
                  <span
                    aria-hidden
                    className="absolute -inset-[7px] rounded-full border border-dashed border-foreground/35 motion-safe:animate-[spin_14s_linear_infinite]"
                  />
                )}
              </span>
              <span className="pt-1.5 sm:pt-0">
                <span
                  className={clsx(
                    "block text-[19px] font-medium tracking-[-0.025em] transition-colors duration-500 sm:mt-5 sm:text-[21px]",
                    reached ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {s.t}
                </span>
                <span className="mt-1 block text-[14px] text-muted-foreground">{s.d}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
