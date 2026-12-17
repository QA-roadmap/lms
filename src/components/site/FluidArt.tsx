"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

/*
 * Slow iridescent "liquid light" ribbons on near-black — the format cards'
 * artwork. A domain-warped fbm field is shaded with a muted cyclic ramp in the
 * site palette (ember, plum, brand blue, steel); each card picks a slice (`hue`) so the
 * four cards read as a family without every card being a full rainbow.
 *
 * Kept deliberately calm: low saturation, brightness capped well below white,
 * large black areas, ~0.03 rad/s drift, rendered at half resolution and capped
 * at 30 fps. Pauses off-screen; reduced motion gets a single still frame.
 * Without WebGL the CSS SoftField placed underneath is what shows.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uSeed;
uniform float uHue;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 x) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

/* Cyclic ramp in the site palette: ember → plum → brand blue → steel */
vec3 ramp(float h) {
  h = fract(h) * 4.0;
  vec3 c0 = vec3(0.80, 0.42, 0.20);
  vec3 c1 = vec3(0.55, 0.30, 0.62);
  vec3 c2 = vec3(0.20, 0.30, 0.85);
  vec3 c3 = vec3(0.55, 0.62, 0.78);
  float i = floor(h);
  float k = smoothstep(0.0, 1.0, fract(h));
  vec3 a = i < 0.5 ? c0 : i < 1.5 ? c1 : i < 2.5 ? c2 : c3;
  vec3 b = i < 0.5 ? c1 : i < 1.5 ? c2 : i < 2.5 ? c3 : c0;
  return mix(a, b, k);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y * vec2(0.8, 1.15) + uSeed;
  float t = uTime * 0.03;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + 0.6 * t),
                fbm(p + 3.2 * q + vec2(8.3, 2.8) - 0.4 * t));
  float f = fbm(p + 3.0 * r);

  /* Ribbon bodies, plus thin glowing rims along one contour of the field */
  float body = smoothstep(0.46, 0.72, f);
  float rim = exp(-pow((f - 0.47) * 26.0, 2.0)) * smoothstep(0.3, 0.6, r.y);

  float h = uHue + (f - 0.5) * 0.5 + (r.x - 0.5) * 0.35;
  vec3 col = ramp(h) * (body * 0.66 + rim * 0.55);
  col += ramp(h + 0.12) * rim * 0.12;

  /* Calm it down: a touch of desaturation and a hard ceiling on brightness */
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, 0.62);
  col = min(col, vec3(0.5));

  vec3 base = vec3(0.051, 0.055, 0.071);
  col = base + col;
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("[FluidArt]", gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

export function FluidArt({
  hue = 0.5,
  seed = 0,
  className,
}: {
  /** Position on the cyclic ramp: 0 ember, .25 plum, .5 blue, .75 steel */
  hue?: number;
  /** Picks a different region of the noise field */
  seed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "aPos");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[FluidArt]", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    gl.uniform2f(gl.getUniformLocation(prog, "uSeed"), seed * 7.31, seed * 3.17);
    gl.uniform1f(gl.getUniformLocation(prog, "uHue"), hue);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // The field is soft, so half resolution upscaled by the browser looks the same
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.5;
      canvas.width = Math.max(16, Math.round(rect.width * scale));
      canvas.height = Math.max(16, Math.round(rect.height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      if (reduced || !raf) draw();
    };

    // Each card starts at a different moment so they never move in lockstep
    let time = 40 + seed * 23;
    let speed = 1;
    let speedTarget = 1;
    let last = performance.now();
    let lastDraw = 0;
    let raf = 0;
    let visible = false;
    let disposed = false;
    let shown = false;

    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!shown) {
        shown = true;
        setReady(true);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (disposed || !visible || document.visibilityState !== "visible") return;
      raf = requestAnimationFrame(frame);
      if (now - lastDraw < 32) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      lastDraw = now;
      speed += (speedTarget - speed) * (1 - Math.exp(-3 * dt));
      time += dt * speed;
      draw();
    };

    const kick = () => {
      if (reduced || raf || disposed) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    // Hovering the card stirs the flow a little faster (text overlays sit
    // above the canvas, so listen on the card itself)
    const host = canvas.closest("article") ?? canvas.parentElement;
    const onEnter = () => (speedTarget = 2.6);
    const onLeave = () => (speedTarget = 1);
    host?.addEventListener("pointerenter", onEnter);
    host?.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVisibility = () => document.visibilityState === "visible" && visible && kick();
    document.addEventListener("visibilitychange", onVisibility);
    const onLost = (e: Event) => {
      e.preventDefault();
      disposed = true;
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    resize();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host?.removeEventListener("pointerenter", onEnter);
      host?.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteBuffer(quad);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [hue, seed]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={clsx(
        "pointer-events-none block size-full transition-opacity duration-1000",
        ready ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
