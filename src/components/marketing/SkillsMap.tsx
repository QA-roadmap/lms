import { LEGEND, TIERS } from "@/lib/skills";
import { Reveal } from "@/components/site/primitives";
import { SkillBadge, SkillTile } from "@/components/site/SkillTile";

/** Ukrainian plural: 1 навичка, 2–4 навички, 5+ навичок */
function skillsWord(n: number) {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return "навичка";
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return "навички";
  return "навичок";
}

/** Full skills map: priority legend, then one soft grid per career tier */
export function SkillsMap() {
  return (
    <div>
      <Reveal>
        <ul className="flex flex-wrap gap-2">
          {LEGEND.map((item) => (
            <li key={item.badge} className="flex items-center gap-3 rounded-full bg-muted p-1.5 pr-5 text-[14px] text-muted-foreground">
              <SkillBadge kind={item.badge} />
              {item.hint}
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="mt-16 flex flex-col gap-16 sm:mt-28 sm:gap-32">
        {TIERS.map((tier, t) => (
          <section key={tier.title} aria-labelledby={`tier-${t}`}>
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <h2 id={`tier-${t}`} className="text-[clamp(32px,3.6vw,56px)] leading-[0.98] font-medium tracking-[-0.045em]">
                <span aria-hidden className="mr-3">
                  {tier.emoji}
                </span>
                {tier.title}
              </h2>
              <span className="rounded-full bg-muted px-4 py-2 text-[13px] text-muted-foreground tabular-nums">
                {tier.cards.length} {skillsWord(tier.cards.length)}
              </span>
            </Reveal>
            <ul className="mt-6 grid gap-2 sm:mt-8 sm:grid-cols-2 sm:gap-3 lg:mt-10 lg:grid-cols-4">
              {tier.cards.map((card, i) => (
                <li key={card.title}>
                  <Reveal delay={(i % 4) * 0.05} y={20} className="h-full">
                    <SkillTile skill={card} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
