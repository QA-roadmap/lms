import type { Metadata } from "next";
import { getAllPosts } from "@/lib/sanity";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { HomeCTA } from "@/components/marketing/HomeSections";
import { BlogPostsGrid } from "@/components/blog/BlogPostsGrid";
import { container, PageIntro } from "@/components/site/primitives";

export const metadata: Metadata = {
  title: "QA Journal — статті та гайди для QA-інженерів",
  description:
    "Статті, гайди та практичні поради для QA-інженерів — від основ тестування до AI-інструментів.",
  alternates: { canonical: "/blog" },
};

type Props = { searchParams: Promise<{ category?: string }> };

export default async function BlogPage({ searchParams }: Props) {
  const posts = await getAllPosts();
  const { category } = await searchParams;

  return (
    <div className="site min-h-screen bg-background">
      <Navbar overlay />

      <main>
        <PageIntro
          title="QA Journal —"
          muted="статті й гайди"
          lead="Практичні поради для QA-інженерів — від основ тестування до AI-інструментів."
        />

        <div className={`${container} pt-6 pb-8`}>
          {posts.length === 0 ? (
            <p className="text-muted-foreground">Статей поки немає — зазирни трохи згодом.</p>
          ) : (
            <BlogPostsGrid posts={posts} initialCategory={category} />
          )}
        </div>

        <HomeCTA
          title="Від статей"
          muted="до системи"
          text="У курсах QA Roadmap ці теми складаються в один маршрут — з практикою та проєктами для портфоліо."
          cta="Переглянути курси"
        />
      </main>

      <Footer />
    </div>
  );
}
