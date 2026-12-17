import { Suspense } from "react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getActiveCourseSlugs } from "@/lib/access";
import { getCourseBySlug } from "@/lib/sanity";
import { courseLessonCount } from "@/lib/courses";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { clsx } from "clsx";
import { Check, Lock, Play } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { Words } from "@/components/site/Words";
import { Reveal } from "@/components/site/Reveal";
import { ArrowIcon, SoftField, container, focusRing } from "@/components/site/primitives";
import { ProgressBar, lessonsWord } from "@/components/academy/ui";
import { PurchaseTracker } from "@/components/academy/PurchaseTracker";

type Props = {
  params: Promise<{ courseSlug: string }>;
};

export default async function CourseDashboardPage({ params }: Props) {
  const { courseSlug } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const [course, activeCourseSlugs, progress] = await Promise.all([
    getCourseBySlug(courseSlug),
    getActiveCourseSlugs(session.user.id),
    db.userProgress.findMany({
      where: { userId: session.user.id, courseSlug },
      select: { lessonSlug: true },
    }),
  ]);

  if (!course) notFound();

  const hasAccess = activeCourseSlugs.has(course.slug);
  const completedSlugs = progress.map((p) => p.lessonSlug);
  const totalLessons = courseLessonCount(course);
  const completedCount = course.modules
    .flatMap((m) => m.lessons)
    .filter((l) => completedSlugs.includes(l.slug)).length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const firstOpen = course.modules
    .flatMap((m) => m.lessons.map((l) => ({ moduleId: m._id, lesson: l })))
    .find(({ lesson }) => (hasAccess || lesson.isFree) && !completedSlugs.includes(lesson.slug));

  return (
    <div className="site min-h-screen bg-background">
      <Suspense fallback={null}>
        <PurchaseTracker
          courseSlug={course.slug}
          courseTitle={course.title}
          priceUSD={course.priceUSD ?? 0}
        />
      </Suspense>
      <Navbar />

      <main id="main">
        {/* Course header */}
        <section className="px-2 sm:px-3">
          <div className="relative isolate overflow-hidden rounded-[32px] bg-ink px-5 pt-6 pb-8 text-white sm:rounded-[44px] sm:px-10 sm:pt-8 sm:pb-12 lg:px-12">
            <SoftField tone="hero" dots className="absolute inset-0 -z-10" />
            <Link
              href="/academy"
              className={clsx(
                "inline-flex h-10 items-center gap-2 rounded-full bg-white/12 px-4 text-[14px] font-medium text-white/85 backdrop-blur-md transition-colors hover:bg-white/20 hover:text-white",
                focusRing,
              )}
            >
              <ArrowIcon direction="left" className="size-3.5" />
              Усі курси
            </Link>

            <div className="mt-12 flex flex-col gap-8 sm:mt-[clamp(64px,9vw,140px)] sm:gap-10 lg:flex-row lg:items-end lg:justify-between">
              <Words
                as="h1"
                text={course.title}
                className="max-w-[18ch] text-[clamp(40px,5.6vw,92px)] leading-[0.96] font-medium tracking-[-0.05em] text-balance"
              />
              <Reveal delay={0.15} className="w-full max-w-[22rem] shrink-0">
                <div className="flex items-end justify-between gap-4">
                  <span className="text-[52px] leading-none sm:text-[64px] font-medium tracking-[-0.05em]">{progressPct}%</span>
                  <span className="pb-1.5 text-right text-[14px] text-white/70">
                    {completedCount} з {totalLessons}
                    <br />
                    {lessonsWord(totalLessons)} завершено
                  </span>
                </div>
                <ProgressBar value={progressPct} tone="inverse" className="mt-5" />
                {firstOpen && (
                  <Link
                    href={`/academy/${course.slug}/${firstOpen.moduleId}/${firstOpen.lesson.slug}`}
                    className={clsx(
                      "group mt-6 flex h-14 items-center gap-4 rounded-full bg-white p-1.5 pr-6 text-[15px] font-medium text-[#0d0e12] transition-[scale] duration-300 active:scale-[0.97]",
                      focusRing,
                    )}
                  >
                    <span className="grid h-full w-[64px] shrink-0 place-items-center rounded-full bg-[#e6e8ec] transition-[width] duration-500 group-hover:w-[76px]">
                      <ArrowIcon />
                    </span>
                    <span className="truncate">{completedCount > 0 ? "Продовжити" : "Почати курс"}</span>
                  </Link>
                )}
              </Reveal>
            </div>
          </div>
        </section>

        <section className={clsx(container, "pt-12 pb-8 sm:pt-24")}>
          {!hasAccess && (
            <Reveal>
              <div className="mb-10 flex flex-col gap-5 rounded-[28px] bg-muted p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-center gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-background">
                    <Lock className="size-5" strokeWidth={1.6} />
                  </span>
                  <p className="text-[16px] leading-snug text-pretty">
                    Доступні лише безкоштовні уроки.{" "}
                    <span className="text-muted-foreground">Відкрий усі {totalLessons} {lessonsWord(totalLessons)}.</span>
                  </p>
                </div>
                <Link
                  href={`/courses/${course.slug}#pricing`}
                  className={clsx(
                    "inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background transition-opacity hover:opacity-85",
                    focusRing,
                  )}
                >
                  Отримати доступ
                </Link>
              </div>
            </Reveal>
          )}

          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)] lg:gap-16">
            <div>
              <Words
                as="h2"
                text="Програма."
                muted="Модуль за модулем."
                className="text-[clamp(34px,4vw,60px)] leading-[0.98] font-medium tracking-[-0.05em] text-balance lg:sticky lg:top-28"
              />
            </div>

            <ol className="space-y-3">
              {course.modules.map((mod, mi) => {
                const modCompleted = mod.lessons.filter((l) => completedSlugs.includes(l.slug)).length;
                const modDone = mod.lessons.length > 0 && modCompleted === mod.lessons.length;

                return (
                  <li key={mod._id}>
                    <Reveal delay={Math.min(mi, 4) * 0.05}>
                      <div className="rounded-[28px] bg-muted p-3 sm:rounded-[32px]">
                        <div className="flex items-center justify-between gap-4 px-3 pt-3 pb-4 sm:px-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={clsx(
                                "inline-flex h-7 shrink-0 items-center rounded-full px-3 text-[12px] font-medium",
                                modDone ? "bg-accent text-accent-foreground" : "bg-background text-foreground",
                              )}
                            >
                              {mod.code}
                            </span>
                            <h3 className="text-[19px] leading-tight font-medium tracking-[-0.025em] sm:text-[21px]">
                              {mod.title}
                            </h3>
                          </div>
                          <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">
                            {modCompleted}/{mod.lessons.length}
                          </span>
                        </div>

                        <ul className="space-y-1">
                          {mod.lessons.map((lesson) => {
                            const isCompleted = completedSlugs.includes(lesson.slug);
                            const isLocked = !lesson.isFree && !hasAccess;

                            return (
                              <li key={lesson._id}>
                                {isLocked ? (
                                  <span className="flex items-center gap-3 rounded-[18px] px-3 py-3 text-[15px] text-muted-foreground/70 sm:px-4">
                                    <span className="grid size-8 shrink-0 place-items-center rounded-full">
                                      <Lock className="size-4" strokeWidth={1.6} />
                                    </span>
                                    {lesson.title}
                                  </span>
                                ) : (
                                  <Link
                                    href={`/academy/${course.slug}/${mod._id}/${lesson.slug}`}
                                    className={clsx(
                                      "group flex items-center gap-3 rounded-[18px] px-3 py-3 text-[15px] transition-colors hover:bg-background sm:px-4",
                                      focusRing,
                                    )}
                                  >
                                    {isCompleted ? (
                                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                                        <Check className="size-4" strokeWidth={2.2} />
                                      </span>
                                    ) : (
                                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-background transition-colors group-hover:bg-foreground group-hover:text-background">
                                        <Play className="size-3.5 translate-x-px" strokeWidth={1.8} />
                                      </span>
                                    )}
                                    <span className={clsx("min-w-0 flex-1", isCompleted && "text-muted-foreground")}>
                                      {lesson.title}
                                    </span>
                                    {lesson.isFree && !hasAccess && (
                                      <span className="hidden rounded-full bg-background px-2.5 py-0.5 text-[12px] text-muted-foreground sm:inline">
                                        безкоштовно
                                      </span>
                                    )}
                                    {lesson.duration && (
                                      <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">
                                        {lesson.duration}
                                      </span>
                                    )}
                                  </Link>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
