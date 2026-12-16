import { Reveal, Section, SectionHead } from "@/components/site/primitives";

/** «Після курсу ти зможеш» — numbered soft tiles */
export function CourseOutcomes({ outcomes }: { outcomes?: string[] }) {
  if (!outcomes || outcomes.length === 0) return null;

  return (
    <Section id="outcomes">
      <SectionHead title="Після курсу" muted="ти зможеш" />
      <ol className="mt-14 grid gap-2 sm:grid-cols-2 sm:gap-3 lg:mt-20 lg:grid-cols-3">
        {outcomes.map((outcome, i) => (
          <li key={outcome} className="h-full">
            <Reveal delay={(i % 3) * 0.06} className="flex h-full min-h-[200px] flex-col justify-between gap-8 rounded-[28px] bg-muted p-6 sm:p-7">
              <span className="grid size-11 place-items-center rounded-full bg-background text-[13px] font-medium tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-[clamp(17px,1.4vw,20px)] leading-[1.35] font-medium tracking-[-0.02em]">{outcome}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
