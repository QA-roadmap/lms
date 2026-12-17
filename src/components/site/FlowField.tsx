"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

/*
 * Interactive hero backdrop: a small GPU fluid simulation pushed around by the
 * pointer smears a procedural soft colour field (the same palette as the CSS
 * `.soft-field[data-tone="hero"]`), with colour streaks, a slight RGB split and
 * a breathing halftone dot layer that thickens near the cursor.
 *
 * Progressive enhancement: the CSS soft field stays underneath and is what
 * users see without WebGL2 / float render targets or with reduced motion.
 */

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/* Vorticity of the velocity field (scalar curl) */
const CURL = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uState;
uniform vec2 uTexel;
void main() {
  float vyL = texture(uState, vUv - vec2(uTexel.x, 0.0)).y;
  float vyR = texture(uState, vUv + vec2(uTexel.x, 0.0)).y;
  float vxB = texture(uState, vUv - vec2(0.0, uTexel.y)).x;
  float vxT = texture(uState, vUv + vec2(0.0, uTexel.y)).x;
  outColor = vec4(0.5 * ((vyR - vyL) - (vxT - vxB)), 0.0, 0.0, 1.0);
}`;

/*
 * One simulation step. State texture: xy = velocity (css px / s, y up),
 * zw = accumulated displacement (css px) that slowly relaxes back to zero.
 */
const STEP = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uState;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform vec2 uSize;
uniform float uDt;
uniform float uVelKeep;
uniform float uShiftKeep;
uniform float uSwirl;
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform float uForce;
uniform float uRadius;
void main() {
  vec2 vel = texture(uState, vUv).xy;
  vec2 from = vUv - vel * uDt / uSize;
  vec4 st = texture(uState, from);
  vec4 around = (
      texture(uState, from + vec2(uTexel.x, 0.0)) +
      texture(uState, from - vec2(uTexel.x, 0.0)) +
      texture(uState, from + vec2(0.0, uTexel.y)) +
      texture(uState, from - vec2(0.0, uTexel.y))) * 0.25;
  st = mix(st, around, vec4(0.16, 0.16, 0.3, 0.3));

  float cL = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float cR = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float cB = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float cT = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float c = texture(uCurl, vUv).x;
  vec2 n = vec2(abs(cR) - abs(cL), abs(cT) - abs(cB));
  n /= length(n) + 1e-4;
  vec2 v = st.xy + vec2(n.y, -n.x) * c * uSwirl * uDt;
  v *= uVelKeep;

  vec2 d = vUv * uSize - uPointer;
  float w = clamp(exp(-dot(d, d) / (uRadius * uRadius)) * uForce, 0.0, 1.0);
  v = mix(v, uPointerVel, w);
  float speed = length(v);
  if (speed > 2800.0) v *= 2800.0 / speed;

  vec2 shift = (st.zw + v * uDt * 0.7) * uShiftKeep;
  float reach = length(shift);
  float limit = 0.1 * min(uSize.x, uSize.y);
  if (reach > limit) shift *= limit / reach;
  outColor = vec4(v, shift);
}`;

const RENDER = `#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uState;
uniform vec2 uSize;
uniform float uDpr;
uniform float uTime;
uniform float uMix;
uniform float uIntro;
uniform vec2 uPointer;
uniform float uNear;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 x) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

vec3 pal(vec3 dark, vec3 light) { return mix(dark, light, uMix); }

vec3 blob(vec3 col, vec2 q, vec2 c, vec2 r, vec3 tint, float k) {
  vec2 d = (q - c) / r;
  return mix(col, tint, clamp(exp(-dot(d, d)) * k, 0.0, 1.0));
}

/* Procedural soft field in css px (y down) — mirrors the CSS hero tone */
vec3 field(vec2 p) {
  vec2 uv = p / uSize;
  float asp = uSize.x / uSize.y;
  float t = uTime * 0.05;
  vec2 warp = vec2(vnoise(uv * 2.2 + t), vnoise(uv * 2.2 - t + 7.0)) - 0.5;
  vec2 q = vec2(uv.x * asp, uv.y) + warp * 0.16;
  vec2 drift = vec2(sin(t * 1.7), cos(t * 1.3)) * 0.04;

  vec3 col = pal(vec3(0.086, 0.094, 0.114), vec3(0.914, 0.922, 0.941));
  vec3 c1 = pal(vec3(0.141, 0.259, 0.961), vec3(0.247, 0.384, 1.0));
  vec3 c2 = pal(vec3(0.882, 0.412, 0.169), vec3(1.0, 0.490, 0.231));
  vec3 c3 = pal(vec3(0.420, 0.549, 1.0), vec3(0.490, 0.592, 1.0));
  float k = pal(vec3(0.78), vec3(0.9)).x;

  col = blob(col, q, vec2(0.14 * asp, 0.22) + drift, vec2(0.36 * asp, 0.42), c1, k);
  col = blob(col, q, vec2(0.90 * asp, 0.16) - drift, vec2(0.30 * asp, 0.40), c2, k * 0.95);
  col = blob(col, q, vec2(0.66 * asp, 0.98) + drift.yx, vec2(0.40 * asp, 0.36), c3, k * 0.9);
  col = blob(col, q, vec2(0.70 * asp, 0.60) - drift.yx, vec2(0.22 * asp, 0.26), c1, k * 0.45);
  col = blob(col, q, vec2(0.30 * asp, 0.80) + drift, vec2(0.20 * asp, 0.22), c2, k * 0.4);
  return col;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 suv = vec2(p.x / uSize.x, 1.0 - p.y / uSize.y);
  vec4 st = texture(uState, suv);
  vec2 vel = vec2(st.x, -st.y);
  vec2 shift = vec2(st.z, -st.w);

  vec2 disp = vel * 0.14;
  float len = length(disp);
  if (len > 260.0) disp *= 260.0 / len;
  disp += vec2(-uSize.x * 0.24 * uIntro, 0.0);
  len = length(disp);
  vec2 origin = p - shift;

  vec3 col;
  if (len < 0.5) {
    col = field(origin);
  } else {
    float streak = smoothstep(6.0, 110.0, len);
    vec3 acc = vec3(0.0);
    float total = 0.0;
    for (int i = 0; i < 12; i++) {
      float f = float(i) / 11.0;
      vec3 s = field(origin - disp * (f - 0.2));
      float lum = dot(s, vec3(0.299, 0.587, 0.114));
      vec3 vivid = clamp(vec3(lum) + (s - vec3(lum)) * 1.85, 0.0, 1.0) * (1.0 + 0.3 * f);
      s = mix(s, vivid, streak * f);
      float w = 1.0 - 0.65 * f;
      acc += s * w;
      total += w;
    }
    col = acc / total;
    vec2 dir = disp / len;
    float split = min(len * 0.09, 14.0);
    float amt = smoothstep(8.0, 70.0, len) * 0.6;
    vec3 base = field(origin);
    col.r += (field(origin + dir * split).r - base.r) * amt;
    col.b += (field(origin - dir * split).b - base.b) * amt;
  }

  /* Halftone dots that ride the displacement and gather near the pointer */
  float near = 0.0;
  if (uNear > 0.001) {
    vec2 dp = p - uPointer;
    near = uNear * exp(-dot(dp, dp) / 24000.0);
  }
  float cell = 7.0;
  vec2 cid = floor(p / cell);
  vec2 f = fract(p / cell) - 0.5;
  vec3 src = field((cid + 0.5) * cell - shift);
  float lum = dot(src, vec3(0.299, 0.587, 0.114));
  float chroma = max(max(src.r, src.g), src.b) - min(min(src.r, src.g), src.b);
  float h = hash(cid + 3.1);
  float breath = 0.82 + 0.18 * sin(uTime * (0.4 + h * 0.6) + h * 6.2832);
  float value = clamp((chroma * 2.3 - 0.18 + mix(0.0, (0.75 - lum) * 0.4, uMix)) * breath + near * 0.55, 0.0, 1.0);
  float r = 0.46 * sqrt(value);
  float dotA = 1.0 - smoothstep(r - 0.1, r + 0.04, length(f));
  dotA *= step(h * 0.55, value);
  float region = smoothstep(0.1, 0.75, suv.x * 0.55 + (1.0 - suv.y) * 0.45 + near * 0.6);
  dotA *= region * mix(0.32, 0.42, near);
  vec3 ink = mix(min(src * 1.5 + 0.1, 1.0), src * 0.55, uMix);
  col = mix(col, ink, dotA);

  col += (hash(p * uDpr + fract(uTime * 7.0)) - 0.5) * 0.012;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer };

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("[FlowField]", gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

function program(gl: WebGL2RenderingContext, frag: string, names: string[]) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return null;
  const p = gl.createProgram()!;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.bindAttribLocation(p, 0, "aPos");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.warn("[FlowField]", gl.getProgramInfoLog(p));
    return null;
  }
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (const n of names) u[n] = gl.getUniformLocation(p, n);
  return { p, u };
}

function target(gl: WebGL2RenderingContext, w: number, h: number): Target | null {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return ok ? { tex, fbo } : null;
}

export function FlowField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Phones/tablets: the pointer-driven sim adds little and costs battery —
    // the CSS soft field underneath is the whole effect there
    if (window.matchMedia("(max-width: 767px), (hover: none)").matches) return;

    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) return;

    const curlProg = program(gl, CURL, ["uState", "uTexel"]);
    const stepProg = program(gl, STEP, [
      "uState", "uCurl", "uTexel", "uSize", "uDt", "uVelKeep", "uShiftKeep", "uSwirl",
      "uPointer", "uPointerVel", "uForce", "uRadius",
    ]);
    const renderProg = program(gl, RENDER, [
      "uState", "uSize", "uDpr", "uTime", "uMix", "uIntro", "uPointer", "uNear",
    ]);
    if (!curlProg || !stepProg || !renderProg) return;

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let simW = 0;
    let simH = 0;
    let state: [Target, Target] | null = null;
    let curl: Target | null = null;
    let disposed = false;

    const freeTargets = () => {
      for (const t of [...(state ?? []), curl]) {
        if (!t) continue;
        gl.deleteTexture(t.tex);
        gl.deleteFramebuffer(t.fbo);
      }
      state = null;
      curl = null;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, cssW < 768 ? 1.25 : 1.5);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const scale = Math.min(1, 300 / cssW);
      const sw = Math.max(32, Math.round(cssW * scale));
      const sh = Math.max(32, Math.round(cssH * scale));
      if (sw !== simW || sh !== simH || !state) {
        freeTargets();
        simW = sw;
        simH = sh;
        const a = target(gl, sw, sh);
        const b = target(gl, sw, sh);
        curl = target(gl, sw, sh);
        state = a && b ? [a, b] : null;
      }
    };
    resize();
    if (!state || !curl) {
      freeTargets();
      return;
    }

    /* Pointer, in canvas css px (y down) */
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, inside: false, lastT: 0 };
    const onMove = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const now = performance.now();
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (pointer.inside && inside) {
        const dt = Math.max(8, now - pointer.lastT) / 1000;
        const k = 0.55;
        pointer.vx = pointer.vx * (1 - k) + ((x - pointer.x) / dt) * k;
        pointer.vy = pointer.vy * (1 - k) + ((y - pointer.y) / dt) * k;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.inside = inside;
      pointer.lastT = now;
    };
    const onPointer = (e: PointerEvent) => onMove(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onMove(t.clientX, t.clientY);
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    /* Theme: html.light → light palette, eased */
    const isLight = () => document.documentElement.classList.contains("light");
    let mixTarget = isLight() ? 1 : 0;
    let mix = mixTarget;
    const themeObserver = new MutationObserver(() => {
      mixTarget = isLight() ? 1 : 0;
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    const onVisibility = () => document.visibilityState === "visible" && kick();
    document.addEventListener("visibilitychange", onVisibility);

    const onLost = (e: Event) => {
      e.preventDefault();
      disposed = true;
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    const start = performance.now();
    let last = start;
    let near = 0;
    let raf = 0;
    let shown = false;

    const frame = (now: number) => {
      raf = 0;
      if (disposed || !state || !curl) return;
      if (!visible || document.visibilityState !== "visible") return;
      const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
      last = now;
      const time = (now - start) / 1000;
      const introT = Math.min(1, time / 1.7);
      const intro = Math.pow(1 - introT, 3);

      mix += (mixTarget - mix) * (1 - Math.exp(-6 * dt));
      near += ((pointer.inside ? 1 : 0) - near) * (1 - Math.exp(-4 * dt));
      const speed = Math.hypot(pointer.vx, pointer.vy);
      const force = pointer.inside ? Math.min(1, speed / 400) : 0;

      gl.viewport(0, 0, simW, simH);
      gl.disable(gl.BLEND);

      // curl
      gl.useProgram(curlProg.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, curl.fbo);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, state[0].tex);
      gl.uniform1i(curlProg.u.uState, 0);
      gl.uniform2f(curlProg.u.uTexel, 1 / simW, 1 / simH);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // step
      gl.useProgram(stepProg.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, state[1].fbo);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, state[0].tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, curl.tex);
      const u = stepProg.u;
      gl.uniform1i(u.uState, 0);
      gl.uniform1i(u.uCurl, 1);
      gl.uniform2f(u.uTexel, 1 / simW, 1 / simH);
      gl.uniform2f(u.uSize, cssW, cssH);
      gl.uniform1f(u.uDt, dt);
      gl.uniform1f(u.uVelKeep, Math.exp(-1.5 * dt));
      gl.uniform1f(u.uShiftKeep, Math.exp(-1.4 * dt));
      gl.uniform1f(u.uSwirl, 24);
      gl.uniform2f(u.uPointer, pointer.x, cssH - pointer.y);
      gl.uniform2f(u.uPointerVel, pointer.vx, -pointer.vy);
      gl.uniform1f(u.uForce, force);
      gl.uniform1f(u.uRadius, Math.max(80, 0.14 * Math.min(cssW, cssH)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      state = [state[1], state[0]];

      pointer.vx *= Math.exp(-10 * dt);
      pointer.vy *= Math.exp(-10 * dt);

      // render
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(renderProg.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, state[0].tex);
      const r = renderProg.u;
      gl.uniform1i(r.uState, 0);
      gl.uniform2f(r.uSize, cssW, cssH);
      gl.uniform1f(r.uDpr, dpr);
      gl.uniform1f(r.uTime, time);
      gl.uniform1f(r.uMix, mix);
      gl.uniform1f(r.uIntro, intro);
      gl.uniform2f(r.uPointer, pointer.x, pointer.y);
      gl.uniform1f(r.uNear, near);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!shown) {
        shown = true;
        setReady(true);
      }
      raf = requestAnimationFrame(frame);
    };

    function kick() {
      if (!raf && !disposed) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }
    kick();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      themeObserver.disconnect();
      io.disconnect();
      ro.disconnect();
      freeTargets();
      gl.deleteBuffer(quad);
      for (const prog of [curlProg, stepProg, renderProg]) gl.deleteProgram(prog.p);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={clsx(
        "pointer-events-none block size-full transition-opacity duration-700",
        ready ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
