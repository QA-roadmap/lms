import { clsx } from "clsx";

/** Thin rounded progress track on the Softfocus tokens */
export function ProgressBar({
  value,
  className,
  tone = "default",
}: {
  value: number;
  className?: string;
  /** `inverse` sits on dark ink cards in both themes */
  tone?: "default" | "inverse";
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={clsx(
        "h-1.5 w-full overflow-hidden rounded-full",
        tone === "inverse" ? "bg-white/15" : "bg-foreground/10",
        className,
      )}
    >
      <div
        className={clsx(
          "h-full rounded-full transition-[width] duration-700",
          tone === "inverse" ? "bg-white" : "bg-accent",
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Ukrainian plural for "урок" */
export function lessonsWord(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "урок";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "уроки";
  return "уроків";
}
