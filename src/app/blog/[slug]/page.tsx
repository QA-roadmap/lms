import { getPostBySlug, getAllPosts } from "@/lib/sanity";
import { formatDate, estimateReadingTime } from "@/lib/blog";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { PortableTextContent } from "@/components/PortableTextContent";
import { auth } from "@/auth";
import { clsx } from "clsx";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { HomeCTA } from "@/components/marketing/HomeSections";
import { ArrowIcon, container, focusRing, Pill, Reveal, SoftField } from "@/components/site/primitives";
import { Words } from "@/components/site/Words";
import type { Metadata } from "next";
import { SITE_NAME, articleSchema } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  const images = post.coverImage ? [post.coverImage.url] : undefined;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `/blog/${slug}`,
      siteName: SITE_NAME,
      locale: "uk_UA",
      publishedTime: post.publishedAt,
      tags: post.tags,
      ...(images && { images }),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      ...(images && { images }),
    },
  };
}

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const session = await auth();
  const hasAccess = !!session?.user;

  return (
    <div className="site min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleSchema({
              title: post.title,
              description: post.excerpt ?? "",
              slug: post.slug,
              date: post.publishedAt,
              image: post.coverImage?.url,
            })
          ),
        }}
      />

      <Navbar overlay />

      <main>
        <header className={clsx(container, "pt-[118px] lg:pt-[130px]")}>
          <div className="mx-auto max-w-[860px]">
            <Reveal y={0} x={-16} amount={0} className="flex flex-wrap items-center gap-2">
              <Link
                href="/blog"
                className={clsx(
                  "inline-flex h-9 items-center gap-2 rounded-full bg-muted px-3.5 text-[13px] font-medium transition-colors hover:bg-muted/70",
                  focusRing,
                )}
              >
                <ArrowIcon direction="left" className="size-3.5" />
                QA Journal
              </Link>
              <Link
                href={`/blog?category=${encodeURIComponent(post.category)}`}
                className={clsx("rounded-full bg-foreground px-3 py-1 text-[12px] font-medium text-background", focusRing)}
              >
                {post.category}
              </Link>
              {post.tags.map((tag) => (
                <Pill key={tag}>{tag}</Pill>
              ))}
            </Reveal>

            <Words as="h1" text={post.title} className="mt-8 text-[clamp(38px,4.8vw,72px)] leading-[1] font-medium tracking-[-0.05em] text-balance" />
            {post.excerpt && (
              <Reveal delay={0.15} amount={0}>
                <p className="mt-6 max-w-[40rem] text-[clamp(17px,1.4vw,20px)] leading-[1.5] text-muted-foreground">{post.excerpt}</p>
              </Reveal>
            )}
            <Reveal delay={0.22} amount={0} className="mt-6 flex items-center gap-2 text-[13px] text-muted-foreground">
              <span className="rounded-full bg-muted px-3 py-1">{formatDate(post.publishedAt)}</span>
              <span className="rounded-full bg-muted px-3 py-1">{estimateReadingTime(post.body)}</span>
            </Reveal>
          </div>

          <Reveal delay={0.25} amount={0} className="mx-auto mt-12 max-w-[1180px]">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[32px] bg-ink sm:rounded-[44px]">
              {post.coverImage ? (
                <Image src={post.coverImage.url} alt={post.title} fill className="object-cover" priority sizes="(max-width: 1240px) 100vw, 1180px" />
              ) : (
                <SoftField tone="dusk" dots className="absolute inset-0" />
              )}
            </div>
          </Reveal>
        </header>

        <div className={clsx(container, "relative")}>
          <div className="mx-auto max-w-[720px]">
            <div
              className={clsx(
                "article-body prose-site mt-14",
                !hasAccess && "article-fade max-h-[520px] overflow-hidden",
              )}
            >
              <PortableTextContent content={(post.body ?? []) as import("@portabletext/types").TypedObject[]} />
            </div>

            {!hasAccess && (
              <div className="relative z-10 mx-auto -mt-24 flex max-w-lg flex-col items-center gap-5 rounded-[32px] bg-muted p-8 text-center shadow-[0_30px_60px_-40px_rgb(0_0_0/0.5)] sm:p-10">
                <span className="grid size-14 place-items-center rounded-full bg-foreground text-background">
                  <Lock className="size-5" strokeWidth={1.6} />
                </span>
                <div>
                  <h2 className="text-[24px] font-medium tracking-[-0.03em]">Продовжити читання</h2>
                  <p className="mt-2 text-[14.5px] text-muted-foreground">
                    Увійди, щоб відкрити статтю повністю — безкоштовно і без реклами.
                  </p>
                </div>
                <GoogleSignInButton
                  redirectTo={`/blog/${slug}`}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-foreground px-7 text-[15px] font-medium text-background transition-opacity hover:opacity-85"
                />
              </div>
            )}
          </div>
        </div>

        <HomeCTA
          title="Хочеш більше"
          muted="практики?"
          text="Курси QA Roadmap перетворюють теорію зі статей на навички — з завданнями й проєктами для портфоліо."
          cta="Переглянути курси"
        />
      </main>

      <Footer />
    </div>
  );
}
