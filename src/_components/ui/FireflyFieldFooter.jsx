"use client";

import { useEffect, useRef } from "react";

/* ------------------------------------------------------------------ */
/*  helpers                                                            */
/* ------------------------------------------------------------------ */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// small seeded RNG so the field looks the same on every load / resize
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// h: 0-360, s/l: 0-100  ->  [r, g, b] 0-255
function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/* ------------------------------------------------------------------ */
/*  look & feel                                                        */
/* ------------------------------------------------------------------ */

// back -> front. Far grass is small and hazy, near grass is big and dark.
const LAYERS = [
  { spacing: 1.0, hMin: 0.26, hMax: 0.5, width: 1.5, tuft: 3, stalkP: 0, alpha: 0.9 },
  { spacing: 1.25, hMin: 0.34, hMax: 0.74, width: 2.3, tuft: 3, stalkP: 0.07, alpha: 0.96 },
  { spacing: 2.3, hMin: 0.46, hMax: 0.94, width: 3.5, tuft: 2, stalkP: 0, alpha: 1 },
];

const PALETTE = {
  dark: {
    layers: [
      { h: 126, s: 30, l: 44 },
      { h: 122, s: 34, l: 32 },
      { h: 118, s: 38, l: 22 },
    ],
    rootMul: 0.62,
    tipMul: 1.35,
    head: { h: 46, s: 26, l: 30 },
    warm: [255, 214, 64], // firefly light spilling onto grass
    glow: { core: [255, 246, 160], mid: [255, 214, 38], outer: [255, 176, 0] },
    mist: [150, 178, 158],
    mistA: 0.085,
    shade: [0, 0, 0],
    shadeA: 0.42,
    additive: true,
  },
  light: {
    layers: [
      { h: 140, s: 13, l: 76 },
      { h: 136, s: 16, l: 62 },
      { h: 130, s: 19, l: 47 },
    ],
    rootMul: 0.82,
    tipMul: 1.1,
    head: { h: 40, s: 32, l: 56 },
    warm: [255, 206, 60],
    glow: { core: [255, 240, 140], mid: [255, 208, 30], outer: [255, 170, 0] },
    mist: [255, 255, 255],
    mistA: 0.22,
    shade: [52, 74, 58],
    shadeA: 0.22,
    additive: false,
  },
};

const TRAIL_N = 14;
const HEIGHT_BOOST = 1.06; // grass height multiplier

/* ------------------------------------------------------------------ */
/*  component                                                          */
/* ------------------------------------------------------------------ */
export default function FireflyFieldFooter({
  containerRef,
  fireflyCount = 26,
  bladeSpacing = 8,
  windStrength = 1,
  idleGlow = 0.04, // how visible a firefly is between glows (0 = fully dark)
  maxGlowing = 3, // how many fireflies may glow at the same time
  lightBackground = false, // set true if the footer background is light
  mist = false, // optional soft haze between the grass layers
  className = "pointer-events-none block h-36 w-full sm:h-44",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const target = containerRef?.current;
    if (!canvas || !target) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pal = lightBackground ? PALETTE.light : PALETTE.dark;
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let last = 0;
    let t = 0; // simulation time (s)
    let layers = [];
    let fireflies = [];
    const lights = []; // glowing fireflies this frame (lights the grass)

    const pointer = { x: -9999, y: -9999, vx: 0, amount: 0, target: 0, lastT: 0 };

    /* ------------------------- wind ------------------------------- */
    // travelling gust waves: you can watch a gust roll across the field
    const windField = (x, time) =>
      Math.sin(x * 0.0052 - time * 0.95 + 0.7) * 0.5 +
      Math.sin(x * 0.0118 - time * 1.75) * 0.24 +
      Math.sin(x * 0.0019 - time * 0.38) * 0.7;

    /* ------------------------- grass ------------------------------ */
    const buildField = () => {
      const rand = mulberry32(90210);
      const sc = clamp(height / 150, 0.75, 2);

      layers = LAYERS.map((g, li) => {
        const blades = [];
        const spacing = bladeSpacing * g.spacing;
        const base = pal.layers[li];
        let x = -12 + rand() * spacing;

        while (x < width + 12) {
          // grass grows in tufts, not evenly spaced
          const count = 1 + Math.floor(rand() * g.tuft);
          const tuftH = lerp(g.hMin, g.hMax, Math.pow(rand(), 0.75)) * height;

          for (let j = 0; j < count; j++) {
            const off = j - (count - 1) / 2;
            const stalk = g.stalkP > 0 && rand() < g.stalkP;
            const h = stalk
              ? height * (0.6 + rand() * 0.24) * HEIGHT_BOOST
              : tuftH * HEIGHT_BOOST * (1 - Math.abs(off) * 0.12) * (0.86 + rand() * 0.28);
            const hf = h / height;
            const lean = off * 0.13 + (rand() - 0.5) * 0.16;
            const side = lean === 0 ? (rand() < 0.5 ? -1 : 1) : Math.sign(lean);

            const hue = base.h + (rand() - 0.5) * 16;
            const sat = base.s + (rand() - 0.5) * 8;
            const lit = base.l + (rand() - 0.5) * 4;

            // taller blades are softer: lower natural frequency
            const freq =
              (0.9 / (0.45 + hf)) * (0.85 + rand() * 0.3) * (stalk ? 0.75 : 1);
            const w0 = TAU * freq;

            blades.push({
              x: x + off * spacing * 0.38 + (rand() - 0.5) * 2.5,
              h,
              w: g.width * sc * (stalk ? 0.55 : 0.8 + rand() * 0.45),
              lean,
              curve: side * (0.08 + rand() * 0.42) * (0.4 + hf),
              // spring-damper state (bend is a fraction of blade length)
              bend: 0,
              vel: 0,
              k: w0 * w0,
              c: 2 * (0.16 + rand() * 0.14) * w0,
              sens: (0.55 + hf * 0.9) * (stalk ? 1.2 : 1),
              phase: rand() * TAU,
              segs: h > height * 0.6 ? 7 : 5,
              stalk,
              headLen: (12 + rand() * 8) * sc,
              headW: (3 + rand() * 1.2) * sc,
              root: hsl(hue, sat, clamp(lit * pal.rootMul, 1, 90)),
              tip: hsl(hue + 10, sat * 0.95, clamp(lit * pal.tipMul + 3, 1, 92)),
              headRGB: hsl(
                pal.head.h + (rand() - 0.5) * 10,
                pal.head.s,
                pal.head.l + (rand() - 0.5) * 6
              ),
            });
          }
          x += spacing * count * (0.8 + rand() * 0.6);
        }
        return blades;
      });
    };

    const angleAt = (b, bendAngle, u) =>
      b.lean * (0.35 + 0.65 * u) + // natural lean
      b.curve * u * u + // droop toward the tip
      bendAngle * Math.pow(u, 1.35); // wind / touch bending, mostly in the upper half

    /* ----------------------- fireflies ---------------------------- */
    const makeFireflies = () =>
      Array.from({ length: fireflyCount }, (_, i) => {
        const z = Math.random(); // 0 = far, 1 = near
        return {
          x: ((i * 0.61803398875) % 1) * width,
          y: (0.2 + Math.random() * 0.65) * height,
          vx: (Math.random() - 0.5) * 10,
          vy: (Math.random() - 0.5) * 6,
          z,
          zs: 0.7 + 0.65 * z,
          band: z < 0.34 ? 0 : z < 0.7 ? 1 : 2, // which grass layer it sits behind
          size: 0.85 + Math.random() * 0.35,
          radius: 1.2 + Math.random() * 0.9,
          homeY: 0.28 + Math.random() * 0.5,
          w1: 0.2 + Math.random() * 0.3,
          w2: 0.3 + Math.random() * 0.3,
          p1: Math.random() * TAU,
          p2: Math.random() * TAU,
          p3: Math.random() * TAU,
          p4: Math.random() * TAU,
          // flash state
          flashing: false,
          flashStart: 0,
          flashDur: 0,
          pulses: 1,
          pulseLen: 0.5,
          gap: 0.2,
          env: 0,
          g: idleGlow,
          nextFlash: 0.5 + Math.random() * 7,
          lastEnd: -10,
          // light trail
          tx: new Float32Array(TRAIL_N),
          ty: new Float32Array(TRAIL_N),
          th: 0,
          tn: 0,
          trailT: 0,
        };
      });

    const startFlash = (f) => {
      f.flashing = true;
      f.flashStart = t;
      f.pulses = Math.random() < 0.12 ? 2 : 1;
      f.pulseLen = 1.8 + Math.random() * 1.2; // slow swell and fade
      f.gap = 0.5 + Math.random() * 0.4;
      f.flashDur = f.pulses * f.pulseLen + (f.pulses - 1) * f.gap;
    };

    /* ------------------------- simulation ------------------------- */
    const step = (dt) => {
      t += dt;

      pointer.amount += (pointer.target - pointer.amount) * Math.min(1, dt * 5);
      pointer.vx *= Math.exp(-dt * 7);

      /* grass: damped springs chasing a moving wind target */
      const gust = 0.8 + 0.2 * Math.sin(t * 0.23);
      const pr = pointer.amount;

      for (const layer of layers) {
        for (const b of layer) {
          const w = windField(b.x, t) * gust;
          let goal = windStrength * b.sens * (0.1 + 0.12 * w);
          goal += Math.sin(t * 2.6 + b.phase) * 0.012 * windStrength * b.sens; // flutter

          if (pr > 0.01) {
            const mx = b.x + b.bend * b.h * 0.3;
            const my = height - b.h * 0.5;
            const dx = mx - pointer.x;
            const dy = my - pointer.y;
            const R = 90 + b.h * 0.55;
            const d = Math.hypot(dx, dy);
            if (d < R) {
              const inf = 1 - d / R;
              const dir = dx / (Math.abs(dx) + 14);
              // pushed away, and dragged along by how fast the cursor moves
              goal +=
                pr *
                (dir * inf * inf * 0.75 +
                  clamp(pointer.vx * 0.00035, -0.5, 0.5) * inf);
            }
          }

          const acc = b.k * (goal - b.bend) - b.c * b.vel;
          b.vel += acc * dt;
          b.bend += b.vel * dt;
          if (b.bend > 1) {
            b.bend = 1;
            b.vel *= -0.2;
          } else if (b.bend < -1) {
            b.bend = -1;
            b.vel *= -0.2;
          }
        }
      }

      /* fireflies: wandering flight + curiosity + soft bounds */
      lights.length = 0;
      const ff = fireflies;
      let glowing = 0;
      for (let i = 0; i < ff.length; i++) if (ff[i].flashing) glowing++;

      for (let i = 0; i < ff.length; i++) {
        const f = ff[i];
        const zs = f.zs;

        // slow looping wander (never a straight line)
        let ax =
          (Math.cos(t * f.w1 + f.p1) + Math.cos(t * f.w2 * 1.7 + f.p2) * 0.5) *
          12 *
          zs;
        let ay =
          (Math.sin(t * f.w1 * 0.8 + f.p3) * 0.8 +
            Math.sin(t * f.w2 * 1.3 + f.p4) * 0.5) *
          8 *
          zs;

        // each one prefers its own altitude
        ay += (f.homeY * height - f.y) * 0.9;

        // keep inside the field
        const mx = 26;
        if (f.x < mx) ax += (mx - f.x) * 4;
        else if (f.x > width - mx) ax -= (f.x - (width - mx)) * 4;
        const top = height * 0.1;
        const bottom = height * 0.92;
        if (f.y < top) ay += (top - f.y) * 6;
        else if (f.y > bottom) ay -= (f.y - bottom) * 6;

        // the breeze nudges them too
        ax += windField(f.x, t) * windStrength * 4;

        // curious about the cursor, but startled if it gets too close
        let pd = 9999;
        if (pointer.amount > 0.05) {
          const dx = pointer.x - f.x;
          const dy = pointer.y - f.y;
          pd = Math.hypot(dx, dy);
          if (pd < 170 && pd > 0.001) {
            if (pd > 26) {
              const s = (1 - pd / 170) * 20 * pointer.amount;
              ax += (dx / pd) * s;
              ay += (dy / pd) * s;
            } else {
              const s = (1 - pd / 26) * 140;
              ax -= (dx / pd) * s;
              ay -= (dy / pd) * s;
            }
          }
        }

        // don't stack on each other
        for (let j = i + 1; j < ff.length; j++) {
          const o = ff[j];
          const dx = f.x - o.x;
          const dy = f.y - o.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 676 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const s = (1 - d / 26) * 30;
            ax += (dx / d) * s;
            ay += (dy / d) * s;
            o.vx -= (dx / d) * s * dt;
            o.vy -= (dy / d) * s * dt;
          }
        }

        f.vx += ax * dt;
        f.vy += ay * dt;
        const drag = Math.exp(-1.2 * dt);
        f.vx *= drag;
        f.vy *= drag;
        const sp = Math.hypot(f.vx, f.vy);
        const maxSp = 16 * zs;
        if (sp > maxSp) {
          f.vx *= maxSp / sp;
          f.vy *= maxSp / sp;
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;

        // trail samples (only drawn while glowing)
        f.trailT += dt;
        if (f.trailT > 0.035) {
          f.trailT = 0;
          f.tx[f.th] = f.x;
          f.ty[f.th] = f.y;
          f.th = (f.th + 1) % TRAIL_N;
          f.tn = Math.min(TRAIL_N, f.tn + 1);
        }

        // flashing: quick rise, slow fade, sometimes a double blink
        if (f.flashing) {
          const lt = t - f.flashStart;
          if (lt >= f.flashDur) {
            f.flashing = false;
            f.env = 0;
            f.lastEnd = t;
            f.nextFlash = t + 3 + Math.random() * 9;
          } else {
            const cycle = f.pulseLen + f.gap;
            const idx = Math.floor(lt / cycle);
            const within = lt - idx * cycle;
            if (idx < f.pulses && within < f.pulseLen) {
              const u = within / f.pulseLen;
              f.env =
                u < 0.4
                  ? smooth(u / 0.4)
                  : Math.pow(1 - (u - 0.4) / 0.6, 1.35);
            } else {
              f.env = 0;
            }
          }
        } else {
          f.env = 0;
          if (pd < 110 && t - f.lastEnd > 2 && Math.random() < dt * 0.35) {
            f.nextFlash = t; // cursor coaxes one to glow
          }
          if (t >= f.nextFlash) {
            // keep it cozy: only a few glow at once
            if (glowing < maxGlowing) {
              startFlash(f);
              glowing++;
            } else {
              f.nextFlash = t + 0.4 + Math.random() * 1.2;
            }
          }
        }

        const shimmer = 0.97 + 0.03 * Math.sin(t * 5 + f.p1);
        f.g = idleGlow + (1 - idleGlow) * f.env * shimmer;
        if (f.g > 0.05) lights.push(f);
      }
    };

    /* --------------------------- drawing -------------------------- */
    const LX = new Float32Array(9);
    const LY = new Float32Array(9);
    const RX = new Float32Array(9);
    const RY = new Float32Array(9);

    const drawLayer = (li) => {
      const blades = layers[li];
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = LAYERS[li].alpha;
      const warm = pal.warm;

      for (let bi = 0; bi < blades.length; bi++) {
        const b = blades[bi];
        const n = b.segs;
        const ds = b.h / n;
        const ba = b.bend * 1.45;
        let px = b.x;
        let py = height + 2;

        for (let i = 0; i <= n; i++) {
          const u = i / n;
          const a = angleAt(b, ba, u);
          const hw = 0.5 * b.w * Math.pow(1 - u, 0.72); // tapers to a point
          const cx = Math.cos(a);
          const sx = Math.sin(a);
          LX[i] = px - cx * hw;
          LY[i] = py - sx * hw;
          RX[i] = px + cx * hw;
          RY[i] = py + sx * hw;
          if (i < n) {
            const am = angleAt(b, ba, (i + 0.5) / n);
            px += Math.sin(am) * ds;
            py -= Math.cos(am) * ds;
          }
        }

        // warm light from nearby fireflies
        let L = 0;
        if (lights.length) {
          const m = n >> 1;
          const mx = (LX[m] + RX[m]) * 0.5;
          const my = (LY[m] + RY[m]) * 0.5;
          for (let k = 0; k < lights.length; k++) {
            const f = lights[k];
            const dx = f.x - mx;
            const dy = f.y - my;
            const r = 55 * f.zs;
            L += f.g / (1 + (dx * dx + dy * dy) / (r * r));
          }
          L = 1 - Math.exp(-L * 1.1);
        }

        const rt = b.root;
        const tp = b.tip;
        const m0 = L * 0.3;
        const m1 = L * 0.85;
        const grad = ctx.createLinearGradient(b.x, height, px, py);
        grad.addColorStop(
          0,
          `rgb(${(rt[0] + (warm[0] - rt[0]) * m0) | 0},${
            (rt[1] + (warm[1] - rt[1]) * m0) | 0
          },${(rt[2] + (warm[2] - rt[2]) * m0) | 0})`
        );
        grad.addColorStop(
          1,
          `rgb(${(tp[0] + (warm[0] - tp[0]) * m1) | 0},${
            (tp[1] + (warm[1] - tp[1]) * m1) | 0
          },${(tp[2] + (warm[2] - tp[2]) * m1) | 0})`
        );
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.moveTo(LX[0], LY[0]);
        for (let i = 1; i <= n; i++) ctx.lineTo(LX[i], LY[i]);
        for (let i = n - 1; i >= 0; i--) ctx.lineTo(RX[i], RY[i]);
        ctx.closePath();
        ctx.fill();

        // seed head on the tall stalks
        if (b.stalk) {
          const hc = b.headRGB;
          const hm = L * 0.8;
          const col = [
            hc[0] + (warm[0] - hc[0]) * hm,
            hc[1] + (warm[1] - hc[1]) * hm,
            hc[2] + (warm[2] - hc[2]) * hm,
          ];
          const hl = b.headLen;
          const hwid = b.headW;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(angleAt(b, ba, 1));
          ctx.fillStyle = rgba(col, 1);
          ctx.beginPath();
          ctx.ellipse(0, -hl * 0.46, hwid * 0.5, hl * 0.5, 0, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = rgba(col, 0.75);
          ctx.lineWidth = Math.max(0.5, hwid * 0.12);
          ctx.beginPath();
          for (let i = 0; i < 7; i++) {
            const yy = -hl * (0.08 + (0.8 * i) / 6);
            const s = hwid * 0.42;
            ctx.moveTo(-s, yy);
            ctx.lineTo(-s - hwid * 0.55, yy - hl * 0.2);
            ctx.moveTo(s, yy);
            ctx.lineTo(s + hwid * 0.55, yy - hl * 0.2);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawFireflies = (band) => {
      const gc = pal.glow;
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";

      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i];
        if (f.band !== band) continue;
        const gl = f.g;
        const zs = f.zs;

        // long-exposure style light trail
        if (gl > 0.12 && f.tn > 1) {
          let prevX = 0;
          let prevY = 0;
          for (let k = 0; k <= f.tn; k++) {
            let cx;
            let cy;
            if (k === f.tn) {
              cx = f.x;
              cy = f.y;
            } else {
              const idx = (f.th - f.tn + k + TRAIL_N * 2) % TRAIL_N;
              cx = f.tx[idx];
              cy = f.ty[idx];
            }
            if (k > 0) {
              const q = k / f.tn;
              ctx.strokeStyle = rgba(gc.mid, gl * q * q * 0.45);
              ctx.lineWidth = f.radius * zs * (0.4 + 0.9 * q);
              ctx.beginPath();
              ctx.moveTo(prevX, prevY);
              ctx.lineTo(cx, cy);
              ctx.stroke();
            }
            prevX = cx;
            prevY = cy;
          }
        }

        // halo: normal blending so it reads on light AND dark backgrounds
        const R = (11 + 26 * gl) * zs * f.size;
        ctx.globalCompositeOperation = "source-over";
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, R);
        grad.addColorStop(0, rgba(gc.core, Math.min(1, 1.0 * gl)));
        grad.addColorStop(0.14, rgba(gc.mid, Math.min(1, 0.8 * gl)));
        grad.addColorStop(0.42, rgba(gc.outer, 0.3 * gl));
        grad.addColorStop(1, rgba(gc.outer, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, R, 0, TAU);
        ctx.fill();

        // golden core
        const cr = f.radius * zs * (0.75 + 0.6 * gl);
        ctx.fillStyle = rgba(gc.mid, clamp(0.5 + 0.5 * gl, 0, 1));
        ctx.beginPath();
        ctx.arc(f.x, f.y, cr, 0, TAU);
        ctx.fill();

        // shine: bright hot centre + a soft star flare while flashing
        ctx.globalCompositeOperation = pal.additive ? "lighter" : "source-over";
        ctx.fillStyle = rgba([255, 252, 220], clamp(0.3 + 0.7 * gl, 0, 1));
        ctx.beginPath();
        ctx.arc(f.x, f.y, cr * 0.55, 0, TAU);
        ctx.fill();

        if (gl > 0.45) {
          const flare = R * 1.15 * smooth((gl - 0.45) / 0.55);
          const a = rgba([255, 244, 170], 0.65 * gl * gl);
          ctx.strokeStyle = a;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(f.x - flare, f.y);
          ctx.lineTo(f.x + flare, f.y);
          ctx.moveTo(f.x, f.y - flare * 0.8);
          ctx.lineTo(f.x, f.y + flare * 0.8);
          ctx.stroke();
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(f.x - flare * 0.45, f.y - flare * 0.45);
          ctx.lineTo(f.x + flare * 0.45, f.y + flare * 0.45);
          ctx.moveTo(f.x - flare * 0.45, f.y + flare * 0.45);
          ctx.lineTo(f.x + flare * 0.45, f.y - flare * 0.45);
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let li = 0; li < layers.length; li++) {
        drawLayer(li);

        if (li === 0 && mist) {
          // optional low mist between the distant and middle grass
          const mg = ctx.createLinearGradient(0, height * 0.3, 0, height);
          mg.addColorStop(0, rgba(pal.mist, 0));
          mg.addColorStop(1, rgba(pal.mist, pal.mistA));
          ctx.fillStyle = mg;
          ctx.fillRect(0, height * 0.3, width, height * 0.7);
        }

        drawFireflies(li);
      }
    };

    /* --------------------------- setup ---------------------------- */
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nw = Math.max(1, Math.floor(rect.width));
      const nh = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (width && height) {
        for (const f of fireflies) {
          f.x *= nw / width;
          f.y *= nh / height;
        }
      }
      width = nw;
      height = nh;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildField();
      if (rafId == null) draw();
    };

    resize();
    fireflies = makeFireflies();

    // let the wind and flashes settle in before the first paint
    const warmupSteps = reduceMotion ? 120 : 60;
    for (let i = 0; i < warmupSteps; i++) step(1 / 30);
    draw();

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    if (!ro) window.addEventListener("resize", resize);

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();
      if (pointer.lastT) {
        const dtp = Math.max(0.008, (now - pointer.lastT) / 1000);
        pointer.vx = lerp(pointer.vx, clamp((x - pointer.x) / dtp, -3000, 3000), 0.35);
      }
      pointer.x = x;
      pointer.y = y;
      pointer.lastT = now;
      pointer.target = 1;
    };
    const onLeave = () => {
      pointer.target = 0;
      pointer.lastT = 0;
    };

    if (!reduceMotion) {
      target.addEventListener("pointermove", onMove);
      target.addEventListener("pointerleave", onLeave);
      target.addEventListener("pointercancel", onLeave);
    }

    const frame = (now) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      step(dt);
      draw();
    };
    const start = () => {
      if (rafId != null || reduceMotion) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (rafId != null) cancelAnimationFrame(rafId);
      rafId = null;
    };

    // only animate while the footer is actually on screen
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) start();
            else stop();
          })
        : null;
    if (io) io.observe(canvas);
    else start();

    return () => {
      stop();
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", onLeave);
      target.removeEventListener("pointercancel", onLeave);
    };
  }, [containerRef, fireflyCount, bladeSpacing, windStrength, idleGlow, maxGlowing, lightBackground, mist]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}