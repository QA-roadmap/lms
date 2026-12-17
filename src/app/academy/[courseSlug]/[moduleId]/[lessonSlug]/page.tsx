import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getActiveCourseSlugs } from "@/lib/access";
import { getLessonPreview, getCourseBySlugPreview } from "@/lib/sanity";
import { redirect, notFound } from "next/navigation";
import { Sidebar } from "@/components/academy/Sidebar";
import { MarkCompleteButton } from "@/components/academy/MarkCompleteButton";
import { PresentationViewer } from "@/components/academy/PresentationViewer";
import { PortableTextContent } from "@/components/PortableTextContent";
import { Lock } from "lucide-react";
import Link from "next/link";
import { clsx } from "clsx";
import { Words } from "@/components/site/Words";
import { FloatingThemeToggle } from "@/components/site/SiteHeader";
import { ArrowIcon, SoftField, focusRing } from "@/components/site/primitives";

type Props = {
  params: Promise<{ courseSlug: string; moduleId: string; lessonSlug: string }>;
};

export default async function LessonPage({ params }: Props) {
  const { courseSlug, moduleId, lessonSlug } = await params;
  const session = await auth();

  const [lesson, course] = await Promise.all([
    getLessonPreview(lessonSlug),
    getCourseBySlugPreview(courseSlug),
  ]);

  if (!lesson || !course) notFound();

  const mod = course.modules.find((m) => m._id === moduleId);
  if (!mod) notFound();

  if (!lesson.isFree && !session?.user?.id) redirect("/sign-in");

  let activeCourseSlugs = new Set<string>();
  let progress: { lessonSlug: string }[] = [];
  if (session?.user?.id) {
    [activeCourseSlugs, progress] = await Promise.all([
      getActiveCourseSlugs(session.user.id),
      db.userProgress.findMany({
        where: { userId: session.user.id, courseSlug },
        select: { lessonSlug: true },
      }),
    ]);
  }

  const hasAccess = activeCourseSlugs.has(course.slug);
  const isLocked = !lesson.isFree && !hasAccess;
  const completedSlugs = progress.map((p) => p.lessonSlug);
  const isCompleted = completedSlugs.includes(lesson.slug);

  const modLessons = mod.lessons;
  const currentIdx = modLessons.findIndex((l) => l.slug === lesson.slug);
  const nextLesson = modLessons[currentIdx + 1] ?? null;
  const prevLesson = modLessons[currentIdx - 1] ?? null;

  return (
    <div className="site flex h-svh flex-col bg-background lg:flex-row lg:gap-3 lg:p-3">
      <Sidebar
        courseSlug={course.slug}
        courseTitle={course.title}
        modules={course.modules}
        completedSlugs={completedSlugs}
        hasAccess={hasAccess}
      />

      <main id="main" className="flex flex-1 flex-col overflow-y-auto">
        {isLocked ? (
          <div className="flex flex-1 p-3 lg:p-0">
            <div className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden rounded-[28px] bg-ink px-6 py-16 text-center text-white">
              <SoftField tone="dusk" dots className="absolute inset-0 -z-10" />
              <span className="grid size-16 place-items-center rounded-full bg-white/12 backdrop-blur-md">
                <Lock className="size-6" strokeWidth={1.6} />
              </span>
              <h1 className="mt-8 max-w-[16ch] text-[clamp(34px,4.4vw,64px)] leading-[0.98] font-medium tracking-[-0.05em] text-balance">
                Платний урок. <span className="text-white/55">Відкрий увесь курс.</span>
              </h1>
              <p className="mt-5 max-w-[26rem] text-[16px] leading-relaxed text-white/75">
                Отримай доступ, щоб переглянути всі уроки «{course.title}».
              </p>
              <Link
                href={`/courses/${course.slug}#pricing`}
                className={clsx(
                  "group mt-9 inline-flex h-14 items-center gap-4 rounded-full bg-white p-1.5 pr-7 text-[15px] font-medium text-[#0d0e12] transition-[scale] duration-300 active:scale-[0.97]",
                  focusRing,
                )}
              >
                <span className="grid h-full w-[64px] place-items-center rounded-full bg-[#e6e8ec] transition-[width] duration-500 group-hover:w-[76px]">
                  <ArrowIcon />
                </span>
                Відкрити всі уроки
              </Link>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-24 sm:px-8 sm:pt-12 lg:px-10">
            <div className="mx-auto max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 items-center rounded-full bg-muted px-3 text-[12px] font-medium">{mod.code}</span>
                {lesson.duration && (
                  <span className="inline-flex h-7 items-center rounded-full bg-muted px-3 text-[12px] text-muted-foreground">
                    {lesson.duration}
                  </span>
                )}
                {isCompleted && (
                  <span className="inline-flex h-7 items-center rounded-full bg-accent px-3 text-[12px] font-medium text-accent-foreground">
                    Пройдено
                  </span>
                )}
              </div>
              <Words
                as="h1"
                text={lesson.title}
                className="mt-5 text-[clamp(32px,4vw,60px)] leading-[1] font-medium tracking-[-0.05em] text-balance"
              />
            </div>

            {lesson.videoUrl ? (
              <>
                <div className="mt-8 aspect-video overflow-hidden rounded-[24px] bg-ink sm:rounded-[32px]">
                  <iframe
                    src={lesson.videoUrl}
                    title={lesson.title}
                    className="h-full w-full"
                    allowFullScreen
                  />
                </div>
                {lesson.presentationUrl && (
                  <a
                    href={lesson.presentationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={clsx(
                      "mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-muted px-5 text-[14px] font-medium transition-colors hover:bg-foreground/10",
                      focusRing,
                    )}
                  >
                    Переглянути презентацію
                    <ArrowIcon direction="up-right" className="size-3.5" />
                  </a>
                )}
              </>
            ) : lesson.presentationUrl ? (
              <PresentationViewer url={lesson.presentationUrl} />
            ) : null}

            <div className="mx-auto max-w-3xl">
              <div className="mt-8 flex flex-col gap-3 rounded-[28px] bg-muted p-2 sm:flex-row sm:items-center sm:justify-between">
                {session?.user?.id ? (
                  <MarkCompleteButton
                    courseSlug={course.slug}
                    lessonSlug={lesson.slug}
                    userId={session.user.id}
                    isCompleted={isCompleted}
                  />
                ) : (
                  <Link
                    href="/sign-in"
                    className={clsx(
                      "inline-flex h-12 items-center justify-center rounded-full px-5 text-[14px] text-muted-foreground transition-colors hover:text-foreground",
                      focusRing,
                    )}
                  >
                    Увійти, щоб відстежувати прогрес
                  </Link>
                )}

                <div className="flex gap-2">
                  {prevLesson && (
                    <Link
                      href={`/academy/${course.slug}/${moduleId}/${prevLesson.slug}`}
                      className={clsx(
                        "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-background px-5 text-[14px] font-medium transition-colors hover:bg-foreground/10 sm:flex-none",
                        focusRing,
                      )}
                    >
                      <ArrowIcon direction="left" className="size-3.5" />
                      Попередній
                    </Link>
                  )}
                  {nextLesson && (hasAccess || nextLesson.isFree) && (
                    <Link
                      href={`/academy/${course.slug}/${moduleId}/${nextLesson.slug}`}
                      className={clsx(
                        "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-[14px] font-medium text-background transition-opacity hover:opacity-85 sm:flex-none",
                        focusRing,
                      )}
                    >
                      Наступний
                      <ArrowIcon className="size-3.5" />
                    </Link>
                  )}
                </div>
              </div>

              {lesson.content && (
                <div className="article-body prose-site mt-12">
                  <PortableTextContent content={lesson.content as import("@portabletext/types").TypedObject[]} />
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      <FloatingThemeToggle />
    </div>
  );
}
