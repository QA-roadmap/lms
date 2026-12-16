import { clsx } from "clsx";
import { CheckIcon, Pill, Reveal, Section, SectionHead, SoftField, type Tone } from "@/components/site/primitives";

type Persona = {
  title: string;
  description: string;
  checks: string[];
};

const DEFAULT_PERSONAS: Persona[] = [
  {
    title: "Новачок без IT-досвіду",
    description: "Хочеш увійти в IT, але не знаєш з чого почати",
    checks: [
      "Немає технічного бекграунду — не страшно",
      "Зрозумієш, як влаштовані продуктові команди",
      "Отримаєш перший реальний проєкт у портфоліо",
    ],
  },
  {
    title: "Ручний тестувальник",
    description: "Вже тестуєш вручну, але хочеш систематизувати знання",
    checks: [
      "Закриєш прогалини в теорії та тест-дизайні",
      "Навчишся писати якісні баг-репорти та тест-кейси",
      "Зробиш крок до автоматизації",
    ],
  },
  {
    title: "Фахівець іншої сфери",
    description: "Хочеш перейти в IT з іншої галузі",
    checks: [
      "Отримаєш структурований план входу в QA",
      "Дізнаєшся, які навички вже маєш і як їх застосувати",
      "Підготуєшся до перших технічних співбесід",
    ],
  },
  {
    title: "Студент або випускник",
    description: "Шукаєш перше стажування або роботу в IT",
    checks: [
      "Отримаєш сертифікат для резюме",
      "Зрозумієш реальні процеси в продуктових командах",
      "Долучишся до спільноти QA-спеціалістів",
    ],
  },
];

/* Card looks cycle like the template's feature row: ink, two colour fields, muted */
const LOOKS: ("ink" | Tone | "muted")[] = ["ink", "dusk", "ember", "muted"];

export function CourseForWhom({ personas = DEFAULT_PERSONAS }: { personas?: Persona[] }) {
  return (
    <Section id="for-whom">
      <SectionHead title="Цей курс для тебе," muted="якщо ти…" />
      <ul className="mt-14 grid gap-2 sm:grid-cols-2 sm:gap-3 lg:mt-20">
        {personas.map((p, i) => {
          const look = LOOKS[i % LOOKS.length];
          const onDark = look !== "muted";
          return (
            <li key={p.title} className="h-full">
              <Reveal
                delay={(i % 2) * 0.08}
                className={clsx(
                  "relative isolate flex h-full min-h-[340px] flex-col justify-between gap-10 overflow-hidden rounded-[32px] p-7 sm:p-9",
                  look === "ink" ? "bg-ink-2 text-white" : look === "muted" ? "bg-muted" : "bg-ink text-white",
                )}
              >
                {look === "ink" && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1.4px)] [mask-image:radial-gradient(120%_80%_at_80%_10%,black,transparent_70%)] [background-size:9px_9px] opacity-50"
                  />
                )}
                {look !== "ink" && look !== "muted" && (
                  <>
                    <SoftField tone={look} className="absolute inset-0 -z-20" />
                    <span className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(8_9_12/0.85),rgb(8_9_12/0.25))]" />
                  </>
                )}
                <div>
                  <Pill tone={onDark ? "glass" : "soft"}>{String(i + 1).padStart(2, "0")}</Pill>
                  <h3 className="mt-6 text-[clamp(26px,2.6vw,38px)] leading-[1.02] font-medium tracking-[-0.04em]">{p.title}</h3>
                  <p className={clsx("mt-3 max-w-[30rem] text-[15px] leading-relaxed", onDark ? "text-white/70" : "text-muted-foreground")}>
                    {p.description}
                  </p>
                </div>
                <ul className="flex flex-col gap-2.5">
                  {p.checks.map((c) => (
                    <li key={c} className={clsx("flex gap-3 text-[15px]", onDark ? "text-white/90" : "text-foreground/85")}>
                      <CheckIcon />
                      {c}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
