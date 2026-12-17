import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const WORDMARK = "qaroadmap";

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

const fontCache = new Map<number, Promise<ArrayBuffer | null>>();

/**
 * Loads Inter (Latin + Cyrillic) as one ttf from Google Fonts. Satori (used by next/og)
 * only reads ttf/otf/woff, which Google serves when no UA signals woff2 support.
 * Not Geist, the site font: Satori spaces its words unevenly. And the whole font, not a
 * `text=` subset, which drops the space glyph data the same way.
 */
export function loadOgFont(weight: 400 | 500 = 500) {
  let font = fontCache.get(weight);
  if (!font) {
    font = (async () => {
      try {
        const css = await fetch(`https://fonts.googleapis.com/css2?family=Inter:wght@${weight}`).then((r) => r.text());
        const url = css.match(/src: url\(([^)]+)\) format\('(?:opentype|truetype)'\)/)?.[1];
        if (!url) return null;
        const res = await fetch(url);
        return res.ok ? await res.arrayBuffer() : null;
      } catch {
        return null;
      }
    })();
    fontCache.set(weight, font);
    // a failed fetch is retried on the next image, not cached
    void font.then((data) => data || fontCache.delete(weight));
  }
  return font;
}

/** The header logo: light disc with a soft blue→ember core */
function LogoDot({ size }: { size: number }) {
  const inset = Math.round(size * 0.11);
  return (
    <div
      style={{
        display: "flex",
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: "#eceef3",
        padding: inset,
      }}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          borderRadius: size,
          backgroundImage: "radial-gradient(circle at 30% 30%, #6b8cff, #2442f5 45%, #e1692b 120%)",
        }}
      />
    </div>
  );
}

/** Hero-style card: soft colour stage, logo, eyebrow pill, title, giant wordmark */
export function OgCard({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0a0b0e",
        fontFamily: "Inter",
        color: "#eceef3",
      }}
    >
      {/* Colour field, as in the homepage hero */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          backgroundImage: [
            "radial-gradient(circle at 90% 10%, rgba(36,66,245,0.55), transparent 45%)",
            "radial-gradient(circle at 62% 110%, rgba(107,78,240,0.45), transparent 42%)",
            "radial-gradient(circle at 4% 110%, rgba(225,105,43,0.32), transparent 38%)",
          ].join(", "),
        }}
      />
      {/* Halftone dots */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          backgroundImage: "radial-gradient(circle, rgba(236,238,243,0.10) 1.2px, transparent 1.6px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Giant wordmark sunk into the bottom edge */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: -70,
          display: "flex",
          justifyContent: "center",
          fontSize: 236,
          fontWeight: 500,
          letterSpacing: -14,
          lineHeight: 1,
          color: "rgba(236,238,243,0.09)",
        }}
      >
        {WORDMARK}
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "56px 64px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 500, letterSpacing: -1.4 }}>
            <LogoDot size={44} />
            {WORDMARK}
          </div>
          {eyebrow && (
            <div
              style={{
                display: "flex",
                padding: "12px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(236,238,243,0.08)",
                border: "1px solid rgba(236,238,243,0.14)",
                fontSize: 22,
                color: "rgba(236,238,243,0.8)",
              }}
            >
              {truncate(eyebrow, 36)}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 64, maxWidth: 940 }}>
          <div style={{ display: "flex", fontSize: title.length > 48 ? 54 : 66, fontWeight: 500, lineHeight: 1.08, letterSpacing: title.length > 48 ? -2 : -2.6 }}>
            {truncate(title, 80)}
          </div>
          {description && (
            <div style={{ display: "flex", fontSize: 26, lineHeight: 1.4, color: "rgba(236,238,243,0.6)", maxWidth: 820 }}>
              {truncate(description, title.length > 48 ? 96 : 130)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Renders the card in Inter (medium for headings, regular for body) */
export async function ogImage(props: { eyebrow?: string; title: string; description?: string }) {
  const [medium, regular] = await Promise.all([loadOgFont(500), loadOgFont(400)]);
  const fonts = [
    ...(medium ? [{ name: "Inter", data: medium, weight: 500 as const, style: "normal" as const }] : []),
    ...(regular ? [{ name: "Inter", data: regular, weight: 400 as const, style: "normal" as const }] : []),
  ];
  return new ImageResponse(<OgCard {...props} />, { ...ogSize, ...(fonts.length && { fonts }) });
}
