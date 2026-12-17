import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { CourseHero } from "@/components/marketing/CourseHero";
import { CourseForWhom } from "@/components/marketing/CourseForWhom";
import { CourseOutcomes } from "@/components/marketing/CourseOutcomes";
import { CourseSkillsSection } from "@/components/marketing/CourseSkillsSection";
import { ModuleAccordion } from "@/components/marketing/ModuleAccordion";
import { CourseTestimonials } from "@/components/marketing/CourseTestimonials";
import { CourseFAQ } from "@/components/marketing/CourseFAQ";
import { Pricing } from "@/components/marketing/Pricing";
import { CourseSectionNav } from "@/components/marketing/CourseSectionNav";
import { HomeCTA } from "@/components/marketing/HomeSections";
import { Section, SectionHead } from "@/components/site/primitives";
import { getCourses, getCourseBySlug, getCourseBySlugPreview } from "@/lib/sanity";
import { auth } from "@/auth";
import { getActiveCourseSlugs } from "@/lib/access";
import { SITE_NAME, courseSchema } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const courses = await getCourses();
  return courses.map((course: { slug: string }) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return {};

  const description = course.tagline ?? course.description;

  return {
    title: course.title,
    description,
    alternates: { canonical: `/courses/${slug}` },
    openGraph: {
      type: "website",
      title: course.title,
      description,
      url: `/courses/${slug}`,
      siteName: SITE_NAME,
      locale: "uk_UA",
    },
    twitter: {
      card: "summary_large_image",
      title: course.title,
      description,
    },
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const [course, session] = await Promise.all([getCourseBySlugPreview(slug), auth()]);
  if (!course) notFound();

  const isAvailable = course.status === "available";

  let hasPurchased = false;
  if (session?.user?.id) {
    const activeSlugs = await getActiveCourseSlugs(session.user.id);
    hasPurchased = activeSlugs.has(slug);
  }

  const showPricing = isAvailable && (hasPurchased || typeof course.priceUSD === "number");

  return (
    <div className="site min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema(course)) }}
      />

      <Navbar overlay />

      <main>
        <CourseHero course={course} hasPurchased={hasPurchased} />

        <CourseOutcomes outcomes={course.outcomes} />

        <CourseForWhom />

        <Section id="curriculum" inner="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <SectionHead
              title="Що всередині"
              muted="курсу"
              lead={`${course.modules.length} модулів, кожен з практичними завданнями та фінальним проєктом. Уроки з позначкою «Безкоштовно» можна відкрити просто зараз.`}
              className="lg:sticky lg:top-28"
            />
          </div>
          <div className="lg:col-span-7">
            <ModuleAccordion
              courseSlug={course.slug}
              modules={course.modules}
              defaultOpenId={course.modules[0]?._id ?? null}
            />
          </div>
        </Section>

        <CourseSkillsSection />

        <CourseTestimonials />

        {showPricing &&
          (hasPurchased ? (
            <HomeCTA
              title="Ти вже маєш"
              muted="доступ"
              text="Цей курс доступний у твоєму кабінеті — продовжуй з того місця, де зупинився."
              href={`/academy/${slug}`}
              cta="Продовжити навчання"
            />
          ) : (
            <Pricing course={course} />
          ))}

        <CourseFAQ />

        {!isAvailable && (
          <HomeCTA
            title="Курс ще"
            muted="готується"
            text="Слідкуй за оновленнями або обери інший курс, доступний уже зараз."
            href="/courses"
            cta="Інші курси"
          />
        )}
      </main>

      <CourseSectionNav
        sections={[
          { id: "outcomes", label: "Результати" },
          { id: "for-whom", label: "Для кого" },
          { id: "curriculum", label: "Програма" },
          { id: "skills", label: "Навички" },
          { id: "reviews", label: "Відгуки" },
          ...(showPricing && !hasPurchased ? [{ id: "pricing", label: "Ціна" }] : []),
          { id: "faq", label: "FAQ" },
        ]}
      />

      <Footer />
    </div>
  );
}
