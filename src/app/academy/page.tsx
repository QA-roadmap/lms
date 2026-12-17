import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getActiveCourseSlugs } from "@/lib/access";
import { getCourses } from "@/lib/sanity";
import { courseLessonCount } from "@/lib/courses";
import { redirect } from "next/navigation";
import Link from "next/link";
import { clsx } from "clsx";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { Words } from "@/components/site/Words";
import { Reveal } from "@/components/site/Reveal";
import { ArrowButton, ArrowIcon, Pill, SoftField, container, focusRing, lead, roundButton, toneAt } from "@/components/site/primitives";
import { ProgressBar, lessonsWord } from "@/components/academy/ui";
import type { SanityCourse } from "@/types/sanity";

function getInitials(name?: string | null, email?: string | null): string {
  if (name?.trim()) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }
  return email?.[0]?.toUpperCase() ?? "?";
}

function findNextLesson(course: SanityCourse, completedSlugs: string[]) {
  for (const mod of course.modules) {
    const lesson = mod.lessons.find((l) => !completedSlugs.includes(l.slug));
    if (lesson) return { moduleId: mod._id, slug: lesson.slug, title: lesson.title };
  }
  return null;
}

export default async function AcademyPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const [courses, activeCourseSlugs, progress] = await Promise.all([
    getCourses(),
    getActiveCourseSlugs(session.user.id),
    db.userProgress.findMany({
      where: { userId: session.user.id },
      select: { courseSlug: true, lessonSlug: true, completedAt: true },
    }),
  ]);

  const purchasedCourses = courses.filter((c) => activeCourseSlugs.has(c.slug));

  const courseProgress = purchasedCourses.map((course) => {
    const courseCompletions = progress.filter((p) => p.courseSlug === course.slug);
    const completedSlugs = courseCompletions.map((p) => p.lessonSlug);
    const totalLessons = courseLessonCount(course);
    const completedCount = course.modules
      .flatMap((m) => m.lessons)
      .filter((l) => completedSlugs.includes(l.slug)).length;
    const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
    const nextLesson = findNextLesson(course, completedSlugs);
    const lastCompletedAt = courseCompletions.reduce<Date | null>(
      (latest, p) => (!latest || p.completedAt > latest ? p.completedAt : latest),
      null
    );

    return { course, totalLessons, completedCount, progressPct, nextLesson, lastCompletedAt };
  });

  const continueCourse = courseProgress
    .filter((cp) => cp.nextLesson)
    .sort((a, b) => (b.lastCompletedAt?.getTime() ?? 0) - (a.lastCompletedAt?.getTime() ?? 0))[0];
  const nextLesson = continueCourse?.nextLesson;

  const firstName = session.user.name?.split(" ")[0];
  const totalCompleted = courseProgress.reduce((sum, cp) => sum + cp.completedCount, 0);

  return (
    <div className="site min-h-screen bg-background">
      <Navbar />

      <main id="main">
        {/* Greeting */}
        <section className={clsx(container, "pt-[clamp(40px,6vw,88px)] pb-10")}>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Reveal y={14} blur={6}>
                {session.user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- avatar host varies by OAuth provider, not in next/image remotePatterns
                  <img
                    src={session.user.image}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="size-16 rounded-full object-cover ring-4 ring-muted"
                  />
                ) : (
                  <div className="grid size-16 place-items-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#6b8cff,#2442f5_55%,#e1692b_130%)] text-[22px] font-medium text-white">
                    {getInitials(session.user.name, session.user.email)}
                  </div>
                )}
              </Reveal>
              <Words
                as="h1"
                text={firstName ? `Вітаємо, ${firstName}.` : "Вітаємо."}
                muted="Твій кабінет."
                className="mt-8 max-w-[14ch] text-[clamp(44px,6.4vw,104px)] leading-[0.95] font-medium tracking-[-0.05em] text-balance"
              />
            </div>

            {purchasedCourses.length > 0 && (
              <Reveal delay={0.15} className="flex gap-3">
                <div className="grid size-[132px] place-items-center rounded-full bg-muted text-center">
                  <div>
                    <p className="text-[38px] leading-none font-medium tracking-[-0.05em]">{purchasedCourses.length}</p>
                    <p className="mt-1.5 text-[13px] text-muted-foreground">
                      {purchasedCourses.length === 1 ? "курс" : purchasedCourses.length < 5 ? "курси" : "курсів"}
                    </p>
                  </div>
                </div>
                <div className="grid size-[132px] place-items-center rounded-full bg-muted text-center">
                  <div>
                    <p className="text-[38px] leading-none font-medium tracking-[-0.05em]">{totalCompleted}</p>
                    <p className="mx-auto mt-1.5 max-w-[6rem] text-[13px] leading-snug text-muted-foreground">
                      {lessonsWord(totalCompleted)} пройдено
                    </p>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </section>

        {/* Continue learning */}
        {continueCourse && nextLesson && (
          <section className={container}>
            <Reveal y={20}>
              <Link
                href={`/academy/${continueCourse.course.slug}/${nextLesson.moduleId}/${nextLesson.slug}`}
                className={clsx(
                  "group relative isolate flex min-h-[300px] flex-col justify-between gap-10 overflow-hidden rounded-[32px] bg-ink p-7 text-white sm:rounded-[44px] sm:p-10 lg:p-12",
                  focusRing,
                )}
              >
                <SoftField tone="dusk" dots className="absolute inset-0 -z-10 transition-transform duration-[1.2s] group-hover:scale-105" />
                <div className="flex items-start justify-between gap-6">
                  <Pill tone="glass">Продовжити навчання</Pill>
                  <span className="text-[14px] text-white/70">{continueCourse.progressPct}% курсу</span>
                </div>
                <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0 max-w-[44rem]">
                    <p className="text-[15px] text-white/65">{continueCourse.course.title}</p>
                    <p className="mt-2 text-[clamp(28px,3.4vw,48px)] leading-[1.02] font-medium tracking-[-0.04em] text-balance">
                      {nextLesson.title}
                    </p>
                    <ProgressBar value={continueCourse.progressPct} tone="inverse" className="mt-6 max-w-[22rem]" />
                  </div>
                  <span className="grid size-16 shrink-0 place-items-center rounded-full bg-white text-[#0d0e12] transition-transform duration-500 group-hover:-rotate-45">
                    <ArrowIcon />
                  </span>
                </div>
              </Link>
            </Reveal>
          </section>
        )}

        {/* Courses */}
        <section className={clsx(container, "pt-20 pb-8 sm:pt-28")}>
          {purchasedCourses.length === 0 ? (
            <Reveal>
              <div className="relative isolate overflow-hidden rounded-[32px] bg-muted px-7 py-14 sm:rounded-[44px] sm:px-12 sm:py-20">
                <SoftField tone="sea" className="absolute inset-0 -z-10 opacity-70" />
                <Words
                  as="h2"
                  text="Ще немає курсів."
                  muted="Час обрати перший."
                  className="max-w-[14ch] text-[clamp(36px,4.6vw,72px)] leading-[0.98] font-medium tracking-[-0.05em] text-balance"
                />
                <p className={clsx(lead, "mt-6 max-w-[28rem] text-foreground/80")}>
                  Обери курс у каталозі й отримай довічний доступ. Перші уроки відкриті безкоштовно.
                </p>
                <div className="mt-9">
                  <ArrowButton href="/courses">Переглянути курси</ArrowButton>
                </div>
              </div>
            </Reveal>
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <Words
                  as="h2"
                  text="Мої курси."
                  muted="Усе в одному місці."
                  className="text-[clamp(36px,4.6vw,72px)] leading-[0.98] font-medium tracking-[-0.05em] text-balance"
                />
                <Link
                  href="/courses"
                  className={clsx(
                    "inline-flex h-12 items-center gap-3 rounded-full bg-muted px-6 text-[15px] font-medium transition-colors hover:bg-foreground/10",
                    focusRing,
                  )}
                >
                  Каталог курсів
                  <ArrowIcon className="size-4" />
                </Link>
              </div>

              <ul className="mt-12 grid gap-3 md:grid-cols-2">
                {courseProgress.map(({ course, completedCount, totalLessons, progressPct }, i) => (
                  <li key={course._id}>
                    <Reveal delay={0.06 * i} className="h-full">
                      <Link
                        href={`/academy/${course.slug}`}
                        className={clsx(
                          "group flex h-full flex-col gap-10 rounded-[32px] bg-muted p-3 transition-colors",
                          focusRing,
                        )}
                      >
                        <div className="relative isolate h-[168px] overflow-hidden rounded-[24px] bg-ink">
                          <SoftField tone={toneAt(i)} dots className="absolute inset-0 -z-10 transition-transform duration-[1.2s] group-hover:scale-110" />
                          <div className="flex h-full items-end justify-between p-5 text-white">
                            <Pill tone="glass">
                              {progressPct === 100 ? "Пройдено" : progressPct > 0 ? "В процесі" : "Новий"}
                            </Pill>
                            <span className="text-[44px] leading-none font-medium tracking-[-0.05em]">{progressPct}%</span>
                          </div>
                        </div>
                        <div className="flex items-end justify-between gap-6 px-4 pb-4">
                          <div className="min-w-0 flex-1">
                            <p className="text-[clamp(22px,2vw,28px)] leading-[1.08] font-medium tracking-[-0.035em] text-balance">
                              {course.title}
                            </p>
                            <p className="mt-2 text-[14px] text-muted-foreground">
                              {completedCount} з {totalLessons} {lessonsWord(totalLessons)} завершено
                            </p>
                            <ProgressBar value={progressPct} className="mt-4 max-w-[20rem]" />
                          </div>
                          <span className={clsx(roundButton, "group-hover:-rotate-45")} aria-hidden>
                            <ArrowIcon />
                          </span>
                        </div>
                      </Link>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
