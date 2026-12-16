import Link from "next/link";
import { TIERS } from "@/lib/skills";
import { ghostButton, Reveal, Section, SectionHead } from "@/components/site/primitives";
import { SkillTile } from "@/components/site/SkillTile";

export function CourseSkillsSection() {
  const skills = TIERS.flatMap((tier) => tier.cards.map((card) => ({ card, tier: tier.title })));

  return (
    <Section id="skills">
      <SectionHead
        title="Скіли QA-тестувальника"
        muted="у 2026"
        lead="Карта навичок, які реально шукають роботодавці: Must — база, без якої не візьмуть, Key — конкурентна перевага, +Бонус — для росту, AI-Era — новий стандарт."
      />

      <ul className="mt-14 grid gap-2 sm:grid-cols-2 sm:gap-3 lg:mt-20 lg:grid-cols-3">
        {skills.map(({ card, tier }, i) => (
          <li key={card.title}>
            <Reveal delay={(i % 3) * 0.05} y={20} className="h-full">
              <SkillTile skill={card} eyebrow={tier} />
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="mt-10">
        <Link href="/skills" className={ghostButton}>
          Повна карта скілів QA →
        </Link>
      </Reveal>
    </Section>
  );
}
