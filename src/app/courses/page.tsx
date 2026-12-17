import type { Metadata } from "next";
import Link from "next/link";
import { clsx } from "clsx";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { CourseTestimonials } from "@/components/marketing/CourseTestimonials";
import { courseMeta, HomeCTA } from "@/components/marketing/HomeSections";
import {
  ArrowIcon,
  ease,
  focusRing,
  PageIntro,
  Pill,
  Reveal,
  roundButton,
  Section,
  SectionHead,
  SoftField,
  StatCard,
  StatCircle,
  toneAt,
} from "@/components/site/primitives";
import { getCourses } from "@/lib/sanity";
import { courseLessonCount, getCourseDiscount } from "@/lib/courses";
import type { SanityCourse } from "@/types/sanity";

export const metadata: Metadata = {
  title: "Курси з QA та автоматизації тестування",
  description:
    "Каталог курсів QA Roadmap — ручне тестування, автоматизація на Selenium і Playwright, API-тестування та AI-інструменти для QA-інженерів.",
  alternates: { canonical: "/courses" },
};

function resolveCourseType(course: SanityCourse): "flagship" | "mini" {
  // Once courseType is set in Sanity, use it; otherwise show as flagship
  return course.courseType ?? "flagship";
}

/** Big catalog card: colour-field stage with the title, details below */
function FlagshipCard({ course, index }: { course: SanityCourse; index: number }) {
  const isAvailable = course.status === "available";
  const discount = getCourseDiscount(course);
  const meta = courseMeta(course);

  const card = (
    <>
      <div
        className={clsx(
          "relative aspect-[16/9] overflow-hidden rounded-[30px] bg-ink",
          isAvailable ? "notch" : "max-sm:aspect-[16/7] max-sm:rounded-[24px]",
        )}
      >
        <SoftField
          tone={toneAt(index)}
          dots
          className={clsx("absolute inset-0 transition-transform duration-[1.4s]", isAvailable && "group-hover:scale-110", ease)}
        />
        <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_9_12/0.8),rgb(8_9_12/0.05)_65%)]" />
        <Pill tone="glass" className={clsx("absolute top-5 left-5", !isAvailable && "max-sm:top-3.5 max-sm:left-3.5")}>
          {isAvailable ? "Доступний" : "Скоро"}
        </Pill>
        <p
          className={clsx(
            "absolute inset-x-5 bottom-5 text-[clamp(28px,3vw,44px)] leading-[1] font-medium tracking-[-0.045em] text-balance text-white sm:inset-x-7 sm:bottom-6",
            !isAvailable && "max-sm:inset-x-4 max-sm:bottom-3.5 max-sm:text-[22px]",
          )}
        >
          {course.title}
        </p>
      </div>
      {isAvailable && (
        <span aria-hidden className={clsx(roundButton, "absolute top-0 right-0 group-hover:-rotate-45")}>
          <ArrowIcon />
        </span>
      )}
      <div className={clsx("flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-1", isAvailable ? "mt-5" : "mt-3 sm:mt-5")}>
        <div className="max-w-[34rem]">
          {course.tagline && (
            <p className={clsx("text-[15px] leading-relaxed text-muted-foreground", !isAvailable && "max-sm:line-clamp-2 max-sm:text-[14px]")}>
              {course.tagline}
            </p>
          )}
          {meta && <p className="mt-2 text-[13px] text-foreground/70">{meta}</p>}
        </div>
        {isAvailable && discount && (
          <p className="flex items-baseline gap-2">
            <span className="text-[26px] leading-none font-medium tracking-[-0.04em]">${discount.price}</span>
            {discount.discountPct > 0 && <span className="text-[14px] text-muted-foreground line-through">${discount.originalPrice}</span>}
          </p>
        )}
      </div>
    </>
  );

  if (!isAvailable) return <div className="relative opacity-60">{card}</div>;
  return (
    <Link href={`/courses/${course.slug}`} className={clsx("group relative block rounded-[30px]", focusRing)}>
      {card}
    </Link>
  );
}

/** Compact row for mini-courses */
function MiniRow({ course, index }: { course: SanityCourse; index: number }) {
  const isAvailable = course.status === "available";
  const inner = (
    <>
      <span aria-hidden className="relative size-14 shrink-0 overflow-hidden rounded-[18px] bg-ink">
        <SoftField tone={toneAt(index + 3)} className="absolute inset-0" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] leading-tight font-medium tracking-[-0.02em] sm:text-[19px]">{course.title}</span>
        {course.tagline && <span className="mt-1 line-clamp-1 block text-[14px] text-muted-foreground">{course.tagline}</span>}
      </span>
      <span className="hidden shrink-0 text-[13px] text-muted-foreground md:block">{courseMeta(course)}</span>
      <span className="shrink-0 text-[15px] font-medium">
        {isAvailable ? (typeof course.priceUSD === "number" ? `$${course.priceUSD}` : "") : <Pill>Скоро</Pill>}
      </span>
    </>
  );
  const cls = "flex items-center gap-4 rounded-[24px] p-2 pr-5 sm:gap-6";
  if (!isAvailable) return <div className={clsx(cls, "bg-muted/55 opacity-70")}>{inner}</div>;
  return (
    <Link href={`/courses/${course.slug}`} className={clsx(cls, "bg-muted/55 transition-colors duration-500 hover:bg-muted", focusRing)}>
      {inner}
    </Link>
  );
}

export default async function CoursesPage() {
  const courses: SanityCourse[] = await getCourses();

  // Available (launched) courses surface first among the flagship courses.
  const flagship = courses
    .filter((c) => resolveCourseType(c) === "flagship")
    .sort((a, b) => (a.status === "available" ? 0 : 1) - (b.status === "available" ? 0 : 1));
  const mini = courses.filter((c) => resolveCourseType(c) === "mini");
  const totalLessons = courses.reduce((acc, c) => acc + courseLessonCount(c), 0);
  const available = courses.filter((c) => c.status === "available").length;

  return (
    <div className="site min-h-screen bg-background">
      <Navbar overlay />

      <main>
        <PageIntro
          title="Обери свій шлях"
          muted="у QA"
          lead="Кожен курс закриває окремий етап шляху в тестуванні — від нуля до автоматизації, від джуна до синьйора."
        >
          <div className="mt-10 flex flex-col items-start gap-3 sm:mt-14 sm:flex-row sm:items-stretch sm:justify-between">
            <Reveal>
              <StatCircle value={String(courses.length)} label="курсів у каталозі" />
            </Reveal>
            <Reveal delay={0.08} className="w-full sm:w-auto">
              <StatCard value={`${totalLessons}+`} title="Уроків з практикою" body={`Доступно зараз: ${available}. Перші уроки кожного курсу відкриті безкоштовно.`} />
            </Reveal>
          </div>
        </PageIntro>

        {flagship.length > 0 && (
          <Section id="flagship">
            <SectionHead
              title="Флагманські"
              muted="курси"
              lead="Повноцінні програми з нуля до результату — охоплюють весь шлях від теорії до практики."
            />
            <ul className="mt-10 grid gap-x-3 gap-y-8 sm:mt-14 sm:gap-y-12 md:grid-cols-2 lg:mt-20">
              {flagship.map((course, i) => (
                <li key={course.slug}>
                  <Reveal delay={(i % 2) * 0.08} y={36}>
                    <FlagshipCard course={course} index={i} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {mini.length > 0 && (
          <Section id="mini" className="!pt-0">
            <SectionHead
              title="Міні-курси"
              muted="на одну тему"
              lead="Фокусовані практичні модулі — для тих, хто хоче заглибитись у конкретний інструмент."
            />
            <ul className="mt-10 flex flex-col gap-2 sm:mt-14 lg:mt-20">
              {mini.map((course, i) => (
                <li key={course.slug}>
                  <Reveal delay={Math.min(i, 5) * 0.04} y={18}>
                    <MiniRow course={course} index={i} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Fallback: if no split data yet, show all as cards */}
        {flagship.length === 0 && mini.length === 0 && (
          <Section>
            <ul className="grid gap-x-3 gap-y-12 md:grid-cols-2">
              {courses.map((course, i) => (
                <li key={course.slug}>
                  <FlagshipCard course={course} index={i} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        <CourseTestimonials />

        <HomeCTA title="Не знаєш," muted="з чого почати?" text="Напиши нам — підкажемо курс під твій досвід і цілі." href="/#faq" cta="Поширені питання" />
      </main>

      <Footer />
    </div>
  );
}
