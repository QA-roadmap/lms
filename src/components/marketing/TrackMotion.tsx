"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { clsx } from "clsx";

/*
 * Quiet, technical line-art motion for the "Напрями" columns. Plain SVG with
 * SMIL animation: structure is drawn in currentColor at low opacity (works in
 * both themes), accents use the site palette. Animations pause while the SVG
 * is off screen and freeze on a representative frame under reduced motion.
 */

export const BLUE = "#6b8cff";
export const OK = "var(--ok)";
export const EMBER = "#e1692b";
export const BG = "var(--background)";

/** Repeating loop helper: opacity off → on at `t` (0..1) → off near the end */
export function onAt(t: number, dur: number, end = 0.92) {
  const k = (x: number) => Math.min(0.999, Math.max(0.001, x)).toFixed(3);
  return (
    <animate
      attributeName="opacity"
      dur={`${dur}s`}
      repeatCount="indefinite"
      keyTimes={`0;${k(t)};${k(t + 0.02)};${k(end)};1`}
      values="0;0;1;1;0"
    />
  );
}

function Frame({ children, label, freezeAt }: { children: ReactNode; label: string; freezeAt: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.pauseAnimations();
      svg.setCurrentTime(freezeAt);
      return;
    }
    svg.pauseAnimations();
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) svg.unpauseAnimations();
      else svg.pauseAnimations();
    });
    io.observe(svg);
    return () => io.disconnect();
  }, [freezeAt]);

  return (
    <svg ref={ref} viewBox="0 0 400 400" aria-hidden className="block size-full overflow-visible text-foreground">
      <defs>
        <pattern id={`dots-${id}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="0.9" fill="currentColor" opacity="0.16" />
        </pattern>
        <radialGradient id={`fade-${id}`}>
          <stop offset="0.35" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`mask-${id}`}>
          <rect width="400" height="400" fill={`url(#fade-${id})`} />
        </mask>
      </defs>
      <rect width="400" height="400" fill={`url(#dots-${id})`} mask={`url(#mask-${id})`} />
      <text x="40" y="58" className="font-mono" fontSize="10.5" letterSpacing="0.06em" fill="currentColor" opacity="0.45">
        {label}
      </text>
      {children}
    </svg>
  );
}

/* ---------- Ручне: boundary values + test cases being checked ---------- */

const CASES = [
  { t: "Логін з валідними даними", ok: true },
  { t: "Порожній пароль", ok: true },
  { t: "Пароль 8 символів", ok: true },
  { t: "Пароль 129 символів", ok: false },
];

export function ManualMotion({ className }: { className?: string }) {
  const dur = 8;
  const rowY = (i: number) => 168 + i * 50;
  const at = (i: number) => 0.15 + i * 0.175;
  const scanTimes = "0;0.13;0.18;0.305;0.355;0.48;0.53;0.655;0.8;1";
  const scanY = [0, 0, 1, 1, 2, 2, 3, 3, 3, 3].map(rowY).join(";");

  return (
    <div className={clsx("size-full", className)}>
      <Frame label="BOUNDARY · PASSWORD LENGTH" freezeAt={6}>
        {/* equivalence classes on a number line */}
        <rect x="40" y="99" width="70" height="10" rx="3" fill={EMBER} opacity="0.22" />
        <rect x="112" y="99" width="176" height="10" rx="3" fill={OK} opacity="0.22" />
        <rect x="290" y="99" width="70" height="10" rx="3" fill={EMBER} opacity="0.22" />
        {[110, 290].map((x) => (
          <line key={x} x1={x + 1} x2={x + 1} y1="90" y2="118" stroke="currentColor" strokeOpacity="0.35" />
        ))}
        {[
          { x: 75, s: "0–7" },
          { x: 111, s: "8" },
          { x: 200, s: "валідні" },
          { x: 291, s: "128" },
          { x: 325, s: "129+" },
        ].map((l) => (
          <text key={l.s} x={l.x} y="135" textAnchor="middle" className="font-mono" fontSize="10" fill="currentColor" opacity="0.45">
            {l.s}
          </text>
        ))}
        {/* probe sweeping the range */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            dur="9s"
            repeatCount="indefinite"
            values="40 0; 360 0; 40 0"
            keyTimes="0;0.5;1"
            calcMode="spline"
            keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
          />
          <circle cy="104" r="11" fill={BLUE} opacity="0.14" />
          <line y1="86" y2="122" stroke="currentColor" strokeOpacity="0.6" />
          <circle cy="104" r="3.5" fill="currentColor" />
        </g>

        {/* scan highlight moving through the cases */}
        <rect x="40" width="320" height="40" rx="11" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeOpacity="0.3">
          <animate attributeName="y" dur={`${dur}s`} repeatCount="indefinite" keyTimes={scanTimes} values={scanY} calcMode="spline"
            keySplines={Array(9).fill("0.4 0 0.2 1").join(";")} />
          <animate attributeName="opacity" dur={`${dur}s`} repeatCount="indefinite" keyTimes="0;0.72;0.8;0.97;1" values="1;1;0;0;1" />
        </rect>

        {CASES.map((c, i) => {
          const y = rowY(i);
          const color = c.ok ? OK : EMBER;
          return (
            <g key={c.t}>
              <rect x="40" y={y} width="320" height="40" rx="11" fill="currentColor" fillOpacity="0.035" stroke="currentColor" strokeOpacity="0.08" />
              <circle cx="63" cy={y + 20} r="8.5" fill="none" stroke="currentColor" strokeOpacity="0.28" />
              <g>
                {onAt(at(i), dur)}
                <circle cx="63" cy={y + 20} r="8.5" fill={color} />
                <path
                  d={c.ok ? `M59 ${y + 20} l2.8 2.8 l5.4 -5.6` : `M60 ${y + 17} l6 6 M66 ${y + 17} l-6 6`}
                  fill="none"
                  stroke={BG}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="346" y={y + 24} textAnchor="end" className="font-mono" fontSize="10.5" fill={color}>
                  {c.ok ? "pass" : "fail"}
                </text>
              </g>
              <text x="82" y={y + 24.5} fontSize="12.5" fill="currentColor" opacity="0.85">
                {c.t}
              </text>
            </g>
          );
        })}
      </Frame>
    </div>
  );
}

/* ---------- API: client → api → db and back, with live latency ---------- */

const BARS = [18, 26, 14, 30, 22, 16, 34, 20, 24, 12, 28, 18, 22, 15];

export function ApiMotion({ className }: { className?: string }) {
  const dur = 6;
  const y = 182;
  const node = "fill-[var(--background)]";
  return (
    <div className={clsx("size-full", className)}>
      <Frame label="REQUEST · RESPONSE" freezeAt={5.4}>
        {/* links with a slow dashed flow */}
        {[
          [110, 160],
          [240, 290],
        ].map(([a, b]) => (
          <line key={a} x1={a} x2={b} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.3" strokeDasharray="3 4">
            <animate attributeName="stroke-dashoffset" values="0;-14" dur="1.4s" repeatCount="indefinite" />
          </line>
        ))}

        {/* request (blue) out, response (ember) back */}
        <circle r="4" fill={BLUE}>
          <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={`M110 ${y} H290`} keyPoints="0;0;1;1" keyTimes="0;0.06;0.4;1" calcMode="linear" />
          <animate attributeName="opacity" dur={`${dur}s`} repeatCount="indefinite" keyTimes="0;0.06;0.38;0.42;1" values="0;1;1;0;0" />
        </circle>
        <circle r="4" fill={EMBER}>
          <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={`M110 ${y} H290`} keyPoints="1;1;0;0" keyTimes="0;0.5;0.84;1" calcMode="linear" />
          <animate attributeName="opacity" dur={`${dur}s`} repeatCount="indefinite" keyTimes="0;0.48;0.5;0.82;0.86;1" values="0;0;1;1;0;0" />
        </circle>

        {/* nodes (opaque so packets pass "through" them) */}
        <rect x="30" y={y - 24} width="80" height="48" rx="12" className={node} stroke="currentColor" strokeOpacity="0.3" />
        <rect x="160" y={y - 24} width="80" height="48" rx="12" className={node} stroke="currentColor" strokeOpacity="0.3" />
        <rect x="160" y={y - 24} width="80" height="48" rx="12" fill="none" stroke={BLUE} strokeWidth="1.5">
          <animate attributeName="opacity" dur={`${dur}s`} repeatCount="indefinite" keyTimes="0;0.2;0.24;0.3;0.66;0.7;0.76;1" values="0;0;1;0;0;1;0;0" />
        </rect>
        <path
          d={`M290 ${y - 16} v32 a40 9 0 0 0 80 0 v-32`}
          className={node}
          stroke="currentColor"
          strokeOpacity="0.3"
        />
        <ellipse cx="330" cy={y - 16} rx="40" ry="9" className={node} stroke="currentColor" strokeOpacity="0.3" />
        <ellipse cx="330" cy={y - 16} rx="40" ry="9" fill="none" stroke={BLUE} strokeWidth="1.5">
          <animate attributeName="opacity" dur={`${dur}s`} repeatCount="indefinite" keyTimes="0;0.4;0.43;0.52;1" values="0;0;1;0;0" />
        </ellipse>
        {[
          { x: 70, s: "client" },
          { x: 200, s: "api" },
          { x: 330, s: "db" },
        ].map((n) => (
          <text key={n.s} x={n.x} y={y + 5} textAnchor="middle" className="font-mono" fontSize="11" fill="currentColor" opacity="0.7">
            {n.s}
          </text>
        ))}

        {/* request / query / response labels */}
        <g className="font-mono" fontSize="11">
          <text x="70" y={y - 40} textAnchor="middle" fill="currentColor">
            {onAt(0.04, dur, 0.46)}
            <tspan fontWeight="600">GET</tspan> /users/42
          </text>
          <text x="330" y={y - 40} textAnchor="middle" fill="currentColor" opacity="0.6">
            {onAt(0.4, dur, 0.6)}
            SELECT … id = 42
          </text>
          <g>
            {onAt(0.84, dur, 0.98)}
            <rect x="34" y={y + 36} width="72" height="22" rx="11" fill={OK} />
            <text x="70" y={y + 51} textAnchor="middle" fill={BG} fontSize="10.5">
              200 OK
            </text>
          </g>
          <text x="200" y={y + 52} textAnchor="middle" fill="currentColor" opacity="0.45" fontSize="10">
            {onAt(0.84, dur, 0.98)}
            38 ms
          </text>
        </g>

        {/* latency sparkline */}
        <text x="40" y="282" className="font-mono" fontSize="10" letterSpacing="0.06em" fill="currentColor" opacity="0.45">
          LATENCY · P95 42 MS
        </text>
        {BARS.map((h, i) => {
          const x = 40 + i * 23;
          const h2 = BARS[(i + 5) % BARS.length];
          return (
            <rect key={i} x={x} width="9" rx="2" fill={i === BARS.length - 1 ? BLUE : "currentColor"} fillOpacity={i === BARS.length - 1 ? 0.9 : 0.22}>
              <animate attributeName="height" dur={`${3 + (i % 4) * 0.7}s`} repeatCount="indefinite" values={`${h};${h2};${h}`} calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
              <animate attributeName="y" dur={`${3 + (i % 4) * 0.7}s`} repeatCount="indefinite" values={`${334 - h};${334 - h2};${334 - h}`} calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
            </rect>
          );
        })}
        <line x1="40" x2="360" y1="335" y2="335" stroke="currentColor" strokeOpacity="0.15" />
      </Frame>
    </div>
  );
}

/* ---------- Авто: CI pipeline and a suite of 48 tests going green ---------- */

const STAGES = ["lint", "unit", "e2e", "report"];

/** Grid cells reported as skipped: a real run rarely fills every cell */
const SKIPPED = new Set([9, 22, 31, 43]);

export function AutoMotion({ className }: { className?: string }) {
  const dur = 9;
  const y = 120;
  const xs = [52, 151, 250, 348];
  const reach = (i: number) => 0.04 + (i / 3) * 0.6;
  // deterministic pseudo-random order for the test grid
  const order = Array.from({ length: 48 }, (_, i) => ((i * 29) % 48) / 48);

  return (
    <div className={clsx("size-full", className)}>
      <Frame label="PIPELINE · MAIN" freezeAt={8}>
        <line x1={xs[0]} x2={xs[3]} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" />
        <line x1={xs[0]} x2={xs[3]} y1={y} y2={y} stroke={OK} strokeWidth="2" pathLength="1" strokeDasharray="1" strokeLinecap="round">
          <animate attributeName="stroke-dashoffset" dur={`${dur}s`} repeatCount="indefinite" keyTimes="0;0.04;0.64;0.92;1" values="1;1;0;0;1" />
          <animate attributeName="opacity" dur={`${dur}s`} repeatCount="indefinite" keyTimes="0;0.9;0.96;1" values="1;1;0;1" />
        </line>
        {STAGES.map((s, i) => (
          <g key={s}>
            <circle cx={xs[i]} cy={y} r="9" fill={BG} stroke="currentColor" strokeOpacity="0.35" />
            <g>
              {onAt(reach(i), dur)}
              <circle cx={xs[i]} cy={y} r="9" fill={OK} />
              <path d={`M${xs[i] - 3.6} ${y} l2.6 2.6 l5 -5.2`} fill="none" stroke={BG} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            {/* soft ping when the stage starts */}
            <circle cx={xs[i]} cy={y} r="9" fill="none" stroke={OK}>
              <animate attributeName="r" dur={`${dur}s`} repeatCount="indefinite" keyTimes={`0;${reach(i).toFixed(3)};${(reach(i) + 0.08).toFixed(3)};1`} values="9;9;20;20" />
              <animate attributeName="opacity" dur={`${dur}s`} repeatCount="indefinite" keyTimes={`0;${reach(i).toFixed(3)};${(reach(i) + 0.08).toFixed(3)};1`} values="0;0.6;0;0" />
            </circle>
            <text x={xs[i]} y={y + 30} textAnchor="middle" className="font-mono" fontSize="10.5" fill="currentColor" opacity="0.5">
              {s}
            </text>
          </g>
        ))}

        {/* 48 tests: 12 × 4 grid */}
        {order.map((o, i) => {
          const col = i % 12;
          const row = Math.floor(i / 12);
          const x = 52 + col * 25;
          const ty = 196 + row * 25;
          return (
            <g key={i}>
              <rect x={x} y={ty} width="15" height="15" rx="4" fill="currentColor" fillOpacity="0.07" />
              {SKIPPED.has(i) ? (
                <rect x={x + 0.75} y={ty + 0.75} width="13.5" height="13.5" rx="3.5" fill="none" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="2.5 2.5">
                  {onAt(0.3 + o * 0.42, dur)}
                </rect>
              ) : (
                <rect x={x} y={ty} width="15" height="15" rx="4" fill={BLUE} fillOpacity={i % 9 === 4 ? 0.55 : 0.9}>
                  {onAt(0.3 + o * 0.42, dur)}
                </rect>
              )}
            </g>
          );
        })}

        <g className="font-mono" fontSize="11.5">
          <text x="52" y="324" fill="currentColor" opacity="0.5">
            <animate attributeName="opacity" dur={`${dur}s`} repeatCount="indefinite" keyTimes="0;0.74;0.76;0.97;1" values="0.5;0.5;0;0;0.5" />
            running 48 tests…
          </text>
          <text x="52" y="324" fill="currentColor">
            {onAt(0.76, dur, 0.97)}
            <tspan fill={BLUE}>✓ {48 - SKIPPED.size} passed</tspan>
            <tspan opacity="0.5"> · {SKIPPED.size} skipped · 0 failed · 12.4s</tspan>
          </text>
        </g>
      </Frame>
    </div>
  );
}
