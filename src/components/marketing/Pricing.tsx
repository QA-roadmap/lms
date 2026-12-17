"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import type { SanityCourse } from "@/types/sanity";
import { getCourseDiscount } from "@/lib/courses";
import { ArrowIcon, CheckIcon, container, ease, focusRing, h2, lead, Reveal, SoftField } from "@/components/site/primitives";
import { Words } from "@/components/site/Words";

const FEATURES = [
  "Миттєвий доступ до всіх уроків — без очікування",
  "Пишеш реальні AI-тести з LLM та агентами",
  "Capstone-проєкт: збираєш автономного QA-агента",
  "Discord-спільнота: ментори, відповіді, нетворк",
  "Всі майбутні оновлення курсу без доплат",
  "Сертифікат для LinkedIn та резюме",
  "Довічний доступ — платиш раз, дивишся завжди",
];

type Props = {
  course: SanityCourse;
  hasPurchased?: boolean;
};

/** Template pricing row: soft side cards around a dark featured card */
export function Pricing({ course, hasPurchased }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const discount = getCourseDiscount(course);
  if (!discount) return null;
  const { price, originalPrice, discountPct } = discount;
  const uahPrice = Math.round(price * 41);

  async function handleCheckout() {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug: course.slug }),
      });
      if (res.status === 401) {
        router.push("/sign-in");
        return;
      }
      const { checkoutUrl } = (await res.json()) as { checkoutUrl: string };
      window.location.href = checkoutUrl;
    } finally {
      setLoading(false);
    }
  }

  const half = Math.ceil(FEATURES.length / 2);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className={container}>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <Words id="pricing-title" text="Один платіж —" muted="кар'єра назавжди" className={clsx(h2, "max-w-[14ch]")} />
            <Reveal>
              <p className={clsx(lead, "mt-6 max-w-[26rem]")}>
                Навчись тестувати з AI зараз — поки це ще конкурентна перевага, а не вимога.
              </p>
            </Reveal>
          </div>
          {discountPct > 0 && (
            <Reveal>
              <p className="flex rounded-full bg-muted p-1.5 text-[14px] font-medium">
                <span className="rounded-full bg-background px-5 py-2.5 shadow-[0_6px_18px_-12px_rgb(0_0_0/0.35)]">−{discountPct}%</span>
                <span className="px-5 py-2.5 text-muted-foreground">обмежена пропозиція</span>
              </p>
            </Reveal>
          )}
        </div>

        <div className="mt-14 grid gap-3 lg:mt-20 lg:grid-cols-3">
          <Reveal className="h-full">
            <div className="flex h-full flex-col rounded-[36px] bg-muted p-7 sm:p-9">
              <p className="text-[20px] font-medium tracking-[-0.02em]">Що входить</p>
              <p className="mt-1.5 text-[14.5px] text-muted-foreground">Усе, щоб пройти шлях від уроку до офера.</p>
              <ul className="mt-10 flex flex-col gap-3">
                {FEATURES.slice(0, half).map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] text-foreground/85">
                    <CheckIcon />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="h-full">
            <div className="group relative h-full">
              <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[36px] bg-ink p-7 text-white sm:p-9">
                <SoftField tone="dusk" dots className="absolute inset-0 -z-20" />
                <span className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(8_9_12/0.16),rgb(8_9_12/0.04)_30%,rgb(8_9_12/0.55)_64%,rgb(8_9_12/0.88))]" />
                <p className="pr-32 text-[20px] font-medium tracking-[-0.02em]">{course.title}</p>
                <p className="mt-1.5 text-[14.5px] text-white/75">Один платіж, без підписок.</p>
                <p className="mt-12 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-[clamp(52px,5vw,68px)] leading-none font-medium tracking-[-0.05em] tabular-nums">${price}</span>
                  {discountPct > 0 && <span className="text-[18px] text-white/50 line-through">${originalPrice}</span>}
                  <span className="text-[14px] text-white/80">одноразово</span>
                </p>
                <p className="mt-3 text-[14px] text-white/70">≈ {uahPrice.toLocaleString("uk-UA")} грн за поточним курсом</p>
                <ul className="mt-8 flex flex-col gap-2 text-[14px] text-white/85">
                  <li className="flex gap-3">
                    <CheckIcon />
                    Оплата через monobank, SSL-шифрування
                  </li>
                  <li className="flex gap-3">
                    <CheckIcon />
                    Ціна дійсна до закриття набору першої групи
                  </li>
                </ul>
                <div className="mt-auto pt-12">
                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={loading || hasPurchased}
                    className={clsx(
                      "group/btn inline-flex h-14 w-full items-center gap-4 rounded-full bg-background p-1.5 pr-7 text-[15px] font-medium text-foreground shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)] transition-[scale,opacity] duration-300 active:scale-[0.97] disabled:cursor-default disabled:opacity-70",
                      ease,
                      focusRing,
                    )}
                  >
                    <span className={clsx("grid h-full w-[74px] place-items-center rounded-full bg-muted transition-[width] duration-500 group-hover/btn:w-[86px]", ease)}>
                      <ArrowIcon />
                    </span>
                    {hasPurchased ? "Доступ вже є" : loading ? "Перенаправлення…" : `Отримати доступ · $${price}`}
                  </button>
                </div>
              </div>
              {discountPct > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-[50px] items-center justify-center rounded-full bg-muted px-5 text-[13px] font-medium ring-[6px] ring-background">
                  Знижка {discountPct}%
                </span>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.16} className="h-full">
            <div className="flex h-full flex-col rounded-[36px] bg-muted p-7 sm:p-9">
              <p className="text-[20px] font-medium tracking-[-0.02em]">Без ризику</p>
              <p className="mt-1.5 text-[14.5px] text-muted-foreground">Не підійшло — повернемо гроші.</p>
              <p className="mt-12 flex items-baseline gap-2">
                <span className="text-[clamp(52px,5vw,68px)] leading-none font-medium tracking-[-0.05em]">30</span>
                <span className="text-[14px] text-muted-foreground">днів на повернення</span>
              </p>
              <ul className="mt-10 flex flex-col gap-3">
                {FEATURES.slice(half).map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] text-foreground/85">
                    <CheckIcon />
                    {f}
                  </li>
                ))}
              </ul>
              <p className="mt-auto pt-10 text-[14px] text-muted-foreground">
                Перші уроки — <span className="font-medium text-foreground">безкоштовно, без реєстрації</span>
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
