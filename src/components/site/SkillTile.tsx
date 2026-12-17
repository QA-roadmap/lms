import Link from "next/link";
import { clsx } from "clsx";
import { BADGES, type BadgeKind, type SkillCard } from "@/lib/skills";
import { ArrowIcon, ease, focusRing } from "@/components/site/primitives";

const BADGE_TONE: Record<BadgeKind, string> = {
  must: "bg-foreground text-background",
  key: "bg-accent text-accent-foreground",
  bonus: "bg-foreground/[0.06] text-foreground",
  ai: "bg-[linear-gradient(100deg,#6b4ef0,#b2367a_55%,#e1692b)] text-white",
};

/** Priority badge (Must / Key / +Бонус / AI-Era) as a template pill */
export function SkillBadge({ kind, className }: { kind: BadgeKind; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full px-3 py-1 text-[12px] font-medium whitespace-nowrap", BADGE_TONE[kind], className)}>
      {BADGES[kind].label}
    </span>
  );
}

/** Soft skill card; links to the guide when one exists */
export function SkillTile({ skill, eyebrow }: { skill: SkillCard; eyebrow?: string }) {
  const inner = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {eyebrow ? <span className="text-[13px] text-muted-foreground">{eyebrow}</span> : <span />}
        <SkillBadge kind={skill.badge} />
      </div>
      <h3 className="mt-4 flex items-start justify-between gap-4 text-[18px] sm:mt-8 sm:text-[20px] leading-[1.15] font-medium tracking-[-0.025em]">
        {skill.title}
        {skill.slug && (
          <span
            aria-hidden
            className={clsx("grid size-9 shrink-0 place-items-center rounded-full bg-background transition-[rotate] duration-500 group-hover:-rotate-45", ease)}
          >
            <ArrowIcon className="size-4" />
          </span>
        )}
      </h3>
      <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground sm:mt-3 sm:text-[14.5px]">{skill.description}</p>
      {skill.tools && <p className="mt-3 text-[13px] text-foreground/75 sm:mt-5">{skill.tools}</p>}
      {skill.slug && <p className="mt-5 hidden text-[13px] font-medium sm:block">Читати гайд</p>}
    </>
  );
  const card = "group flex h-full flex-col rounded-[24px] bg-muted p-5 transition-colors duration-500 sm:rounded-[28px] sm:p-7";
  return skill.slug ? (
    <Link href={`/skills/${skill.slug}`} className={clsx(card, "hover:bg-muted/70", focusRing)}>
      {inner}
    </Link>
  ) : (
    <div className={card}>{inner}</div>
  );
}
