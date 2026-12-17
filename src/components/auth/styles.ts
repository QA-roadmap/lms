import { clsx } from "clsx";

/* Shared Softfocus styling for the auth forms (sign-in, sign-up, reset). */

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Soft pill input on the muted surface */
export const inputCls = clsx(
  "h-14 w-full rounded-full bg-muted px-5 text-[16px] text-foreground sm:text-[15px] placeholder:text-muted-foreground transition-colors duration-300 hover:bg-muted/80 focus:outline-2 focus:outline-offset-2 focus:outline-ring",
);

/** Primary action: solid pill */
export const primaryBtnCls = clsx(
  "inline-flex h-14 w-full items-center justify-center rounded-full bg-foreground px-7 text-[15px] font-medium text-background transition-[opacity,scale] duration-300 hover:opacity-85 active:scale-[0.98] disabled:cursor-default disabled:opacity-60",
  ring,
);

/** OAuth provider buttons: quiet muted pill with icon */
export const providerBtnCls = clsx(
  "flex h-14 w-full items-center justify-center gap-3 rounded-full bg-muted px-6 text-[15px] font-medium text-foreground transition-[background-color,scale] duration-300 hover:bg-muted/70 active:scale-[0.98]",
  ring,
);

export const errorCls = "rounded-[18px] bg-red-500/10 px-4 py-3 text-[14px] text-red-500";
export const infoCls = "rounded-[18px] bg-muted px-4 py-3 text-[14px] text-foreground/85";
export const textLinkCls = "font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground";
