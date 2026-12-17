"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { clsx } from "clsx";
import { formatDate, estimateReadingTime } from "@/lib/blog";
import type { SanityPost } from "@/types/sanity";
import { ArrowIcon, ease, focusRing, Pill, Reveal, roundButton, SoftField, toneAt } from "@/components/site/primitives";

const ALL = "Усі";

const CATEGORY_ORDER = ["AI & Automation", "Інструменти", "Методологія", "Кар'єра", "Основи"];

export function BlogPostsGrid({ posts, initialCategory }: { posts: SanityPost[]; initialCategory?: string }) {
  const categories = useMemo(() => {
    const present = new Set(posts.map((p) => p.category));
    const known = CATEGORY_ORDER.filter((c) => present.has(c));
    const rest = [...present].filter((c) => !CATEGORY_ORDER.includes(c)).sort();
    return [ALL, ...known, ...rest];
  }, [posts]);

  const [active, setActive] = useState(() =>
    initialCategory && categories.includes(initialCategory) ? initialCategory : ALL,
  );

  const filtered = active === ALL ? posts : posts.filter((p) => p.category === active);

  return (
    <>
      <div role="group" aria-label="Категорії" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <div className="inline-flex rounded-full bg-muted p-1.5">
          {categories.map((category) => {
            const count = category === ALL ? posts.length : posts.filter((p) => p.category === category).length;
            const isActive = active === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(category)}
                className={clsx(
                  "relative h-11 shrink-0 rounded-full px-5 text-[14px] font-medium whitespace-nowrap transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isActive && <span className="absolute inset-0 rounded-full bg-background shadow-[0_6px_18px_-12px_rgb(0_0_0/0.35)]" />}
                <span className="relative">
                  {category}
                  <span className="ml-2 text-muted-foreground tabular-nums">{count}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-12 text-muted-foreground">Статей поки немає — зазирни трохи згодом.</p>
      ) : (
        <ul key={active} className="mt-8 grid gap-x-3 gap-y-6 sm:mt-10 sm:grid-cols-2 sm:gap-y-10 lg:mt-14 lg:grid-cols-3">
          {filtered.map((post, i) => {
            const featured = i === 0 && filtered.length > 2;
            // Phones: every post but the featured one is a compact row. The colour
            // placeholder says nothing, so without a real cover there is no picture
            // at all there — posts are split by hairlines instead.
            const row = !featured;
            const noCover = !post.coverImage;
            return (
              <li
                key={post.slug}
                className={clsx(
                  featured && "sm:col-span-2",
                  "max-sm:border-t max-sm:border-foreground/10 max-sm:pt-6 max-sm:first:border-t-0 max-sm:first:pt-0",
                )}
              >
                <Reveal delay={Math.min(i % 3, 2) * 0.06} y={24} className="h-full">
                  <Link
                    href={`/blog/${post.slug}`}
                    className={clsx("group relative flex h-full flex-col rounded-[30px]", row && "max-sm:flex-row max-sm:items-start max-sm:gap-4 max-sm:rounded-[20px]", focusRing)}
                  >
                    <div
                      className={clsx(
                        "notch relative overflow-hidden rounded-[30px] bg-ink",
                        featured ? "aspect-[16/10] sm:aspect-[21/10]" : "aspect-[16/10]",
                        row && "notch-off-sm max-sm:aspect-square max-sm:w-[96px] max-sm:shrink-0 max-sm:rounded-[20px]",
                        noCover && "max-sm:hidden",
                      )}
                    >
                      {post.coverImage ? (
                        <Image
                          src={post.coverImage.url}
                          alt=""
                          fill
                          className={clsx("object-cover transition-transform duration-[1.2s] group-hover:scale-105", ease)}
                          sizes={featured ? "(max-width: 640px) 100vw, 66vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
                        />
                      ) : (
                        <SoftField tone={toneAt(i)} dots className={clsx("absolute inset-0 transition-transform duration-[1.2s] group-hover:scale-110", ease)} />
                      )}
                      <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_9_12/0.55),transparent_55%)]" />
                      <Pill tone="glass" className={clsx("absolute bottom-4 left-4", row && "max-sm:hidden")}>
                        {post.category}
                      </Pill>
                    </div>
                    <span aria-hidden className={clsx(roundButton, "absolute top-0 right-0 group-hover:-rotate-45", (row || noCover) && "max-sm:hidden")}>
                      <ArrowIcon />
                    </span>
                    <div className={clsx("flex flex-1 flex-col px-1 pt-5", row && "max-sm:min-w-0 max-sm:px-0 max-sm:pt-0.5", noCover && "max-sm:px-0 max-sm:pt-0")}>
                      {(row || noCover) && <span className="mb-1.5 text-[12px] font-medium text-muted-foreground sm:hidden">{post.category}</span>}
                      <h2
                        className={clsx(
                          "font-medium text-balance",
                          featured
                            ? "text-[clamp(24px,2.4vw,34px)] leading-[1.05] tracking-[-0.04em]"
                            : "text-[17px] leading-[1.2] tracking-[-0.02em] sm:text-[20px] sm:leading-[1.15] sm:tracking-[-0.025em]",
                        )}
                      >
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p
                          className={clsx(
                            "mt-2 line-clamp-3 max-w-[40rem] flex-1 text-[14.5px] leading-relaxed text-muted-foreground",
                            row && "max-sm:line-clamp-2 max-sm:flex-none max-sm:text-[13.5px] max-sm:leading-snug",
                          )}
                        >
                          {post.excerpt}
                        </p>
                      )}
                      <p className={clsx("mt-4 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground", row && "max-sm:mt-2 max-sm:text-[12px]")}>
                        <span>{formatDate(post.publishedAt)}</span>
                        <span aria-hidden>·</span>
                        <span>{estimateReadingTime(post.body)}</span>
                        {post.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className={clsx("rounded-full bg-muted px-2.5 py-0.5 text-[12px] text-foreground/80", row && "max-sm:hidden")}>
                            {tag}
                          </span>
                        ))}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
