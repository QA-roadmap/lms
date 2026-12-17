"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { clsx } from "clsx";
import { focusRing } from "@/components/site/primitives";

type Props = {
  courseSlug: string;
  lessonSlug: string;
  userId: string;
  isCompleted: boolean;
};

export function MarkCompleteButton({ courseSlug, lessonSlug, isCompleted }: Props) {
  const [completed, setCompleted] = useState(isCompleted);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function toggle() {
    setLoading(true);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug, lessonSlug, completed: !completed }),
      });
      setCompleted(!completed);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-pressed={completed}
      className={clsx(
        "group inline-flex h-12 max-sm:w-full items-center gap-3 rounded-full py-1.5 pr-5 pl-1.5 text-[14px] font-medium transition-[background-color,opacity] duration-300 disabled:opacity-60",
        completed ? "bg-accent text-accent-foreground" : "bg-background text-foreground hover:bg-foreground/10",
        focusRing,
      )}
    >
      <span
        className={clsx(
          "grid size-9 place-items-center rounded-full transition-colors",
          completed ? "bg-white/20" : "border-[1.5px] border-foreground/20 group-hover:border-foreground/50",
        )}
      >
        {completed && <Check className="size-4" strokeWidth={2.6} />}
      </span>
      {completed ? "Урок пройдено" : "Позначити як пройдений"}
    </button>
  );
}
