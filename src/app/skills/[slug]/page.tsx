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
            {/* Below lg the side contents is hidden — offer it as a fold above the guide */}
            {toc.length > 0 && (
              <details className="group mb-10 rounded-[24px] bg-muted lg:hidden">
                <summary
                  className={clsx(
                    "flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden",
                    focusRing,
                  )}
                >
                  <span>
                    Зміст <span className="ml-1 text-muted-foreground tabular-nums">{toc.length}</span>
                  </span>
                  <ArrowIcon direction="down" className="transition-transform duration-300 group-[[open]]:rotate-[270deg]" />
                </summary>
                <ol className="flex flex-col gap-0.5 px-2 pb-3">
                  {toc.map((entry, i) => (
                    <li key={entry.slug}>
                      <a
                        href={`#${entry.slug}`}
                        className="flex gap-3 rounded-[16px] px-3 py-2 text-[14px] leading-snug text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <span className="w-5 shrink-0 tabular-nums">{i + 1}</span>
                        {entry.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}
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
