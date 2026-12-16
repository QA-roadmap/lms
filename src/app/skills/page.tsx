import type { Metadata } from "next";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { SkillsMap } from "@/components/marketing/SkillsMap";
import { HomeCTA } from "@/components/marketing/HomeSections";
import { container, PageIntro } from "@/components/site/primitives";

export const metadata: Metadata = {
  title: "Карта навичок QA-інженера",
  description:
    "Які навички реально шукають роботодавці у QA — від основ ручного тестування до AI-інструментів. Пріоритети Must, Key, Bonus та AI-Era.",
  alternates: { canonical: "/skills" },
};

export default function SkillsPage() {
  return (
    <div className="site min-h-screen bg-background">
      <Navbar overlay />

      <main>
        <PageIntro
          title="Скіли QA-тестувальника"
          muted="у 2026"
          lead="Карта навичок, які реально шукають роботодавці — від основ ручного тестування до AI-ери. Бейдж показує пріоритет кожної навички."
        />

        <div className={`${container} pt-10 pb-8`}>
          <SkillsMap />
        </div>

        <HomeCTA
          title="Прокачай ці скіли"
          muted="системно"
          text="Наші курси покривають весь шлях — від першого тест-кейсу до автоматизації та AI-інструментів у тестуванні."
          cta="Переглянути курси"
        />
      </main>

      <Footer />
    </div>
  );
}
