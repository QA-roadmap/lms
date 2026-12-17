import type { SanityCourse } from "@/types/sanity";

export function courseLessonCount(course: SanityCourse): number {
  return course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
}

/** Ukrainian plural: pluralUk(5, ["урок", "уроки", "уроків"]) → "уроків" */
export function pluralUk(n: number, [one, few, many]: [string, string, string]) {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return one;
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return few;
  return many;
}

/**
 * Minutes of video actually published: sums the duration only of lessons that
 * have a videoUrl (durations are often filled in before the video exists).
 */
export function totalDurationMinutes(course: SanityCourse): number {
  let total = 0;
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      if (!lesson.videoUrl) continue;
      const m = lesson.duration?.match(/(\d+)/);
      if (m) total += parseInt(m[1], 10);
    }
  }
  return total;
}

/**
 * "What's included" for a course, built only from its real content plus the
 * access terms (instant + lifetime access with updates — see /terms §4).
 */
export function courseIncludes(course: SanityCourse): string[] {
  const lessons = course.modules.flatMap((m) => m.lessons);
  const modules = course.modules.length;
  const items: string[] = [];
  if (lessons.length > 0) {
    items.push(
      `${lessons.length} ${pluralUk(lessons.length, ["урок", "уроки", "уроків"])} у ${modules} ${pluralUk(modules, ["модулі", "модулях", "модулях"])}`,
    );
  }
  const hours = Math.round(totalDurationMinutes(course) / 60);
  if (hours > 0) items.push(`${hours}+ ${pluralUk(hours, ["година", "години", "годин"])} відеоуроків`);
  if (lessons.some((l) => l.presentationUrl)) items.push("Презентації до уроків");
  if (lessons.some((l) => l.isCapstone)) items.push("Фінальний проєкт для портфоліо");
  items.push("Миттєвий доступ одразу після оплати");
  items.push("Довічний доступ і всі оновлення курсу без доплат");
  return items;
}

export type CourseDiscount = {
  price: number;
  originalPrice: number;
  discountPct: number;
};

export function getCourseDiscount(course: SanityCourse): CourseDiscount | null {
  if (typeof course.priceUSD !== "number") return null;
  const price = course.priceUSD;
  const originalPrice = course.compareAtPriceUSD ?? Math.ceil((price * 1.52) / 10) * 10;
  const discountPct = Math.round((1 - price / originalPrice) * 100);
  return { price, originalPrice, discountPct };
}
