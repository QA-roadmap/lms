import { MDXRemote } from "next-mdx-remote/rsc";
import { mdxOptions } from "@/lib/mdx";
import { clsx } from "clsx";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { getAllSkillSlugs, getSkillCardBySlug, getSkillGuide } from "@/lib/skills";
import { SITE_NAME } from "@/lib/seo";
import { extractToc } from "@/lib/toc";
import { TableOfContents } from "@/components/skills/TableOfContents";
import { HomeCTA } from "@/components/marketing/HomeSections";
import { ArrowIcon, container, focusRing, Pill, Reveal } from "@/components/site/primitives";
import { SkillBadge } from "@/components/site/SkillTile";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllSkillSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const card = getSkillCardBySlug(slug);
  if (!card) return {};
  return {
    title: card.title,
    description: card.description,
    alternates: { canonical: `/skills/${slug}` },
    openGraph: {
      type: "article",
      title: card.title,
      description: card.description,
      url: `/skills/${slug}`,
      siteName: SITE_NAME,
      locale: "uk_UA",
    },
    twitter: {
      card: "summary",
      title: card.title,
      description: card.description,
    },
  };
}

export default async function SkillGuidePage({ params }: Props) {
  const { slug } = await params;
  const card = getSkillCardBySlug(slug);
  const guide = card ? getSkillGuide(slug) : null;
  if (!card || !guide) notFound();

  const toc = extractToc(guide);

  return (
    <div className="site min-h-screen bg-background">
      <Navbar overlay />

      <main className={clsx(container, "pt-[118px] lg:pt-[130px]")}>
        <Reveal y={0} x={-16} amount={0} className="flex flex-wrap items-center gap-2">
          <Link
            href="/skills"
            className={clsx(
              "inline-flex h-9 items-center gap-2 rounded-full bg-muted px-3.5 text-[13px] font-medium transition-colors hover:bg-muted/70",
              focusRing,
            )}
          >
            <ArrowIcon direction="left" className="size-3.5" />
            Усі скіли
          </Link>
          <SkillBadge kind={card.badge} />
          {card.tools && <Pill>{card.tools}</Pill>}
        </Reveal>

        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal amount={0} delay={0.1} className="min-w-0 lg:col-span-8 xl:col-span-7">
            <div className="article-body guide-body prose-site">
              <MDXRemote source={guide} options={mdxOptions} />
            </div>
          </Reveal>

          {toc.length > 0 && (
            <aside className="hidden lg:col-span-4 lg:col-start-9 lg:block xl:col-span-3 xl:col-start-10">
              <div className="sticky top-28">
                <TableOfContents entries={toc} />
              </div>
            </aside>
          )}
        </div>
      </main>

      <HomeCTA
        title="Хочеш опанувати це"
        muted="на практиці?"
        text="У курсах QA Roadmap кожна навичка закріплюється завданнями й реальними проєктами для портфоліо."
        cta="Переглянути курси"
      />

      <Footer />
    </div>
  );
}
