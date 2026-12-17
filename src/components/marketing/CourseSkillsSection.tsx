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

      {/* Phones: a swipeable rail instead of ~two dozen stacked cards */}
      <ul
        aria-label="Навички"
        className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-14 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:p-0 lg:mt-20 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden"
      >
        {skills.map(({ card, tier }, i) => (
          <li key={card.title} className="w-[80vw] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none">
            <Reveal delay={(i % 3) * 0.05} y={20} amount={0} className="h-full">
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
