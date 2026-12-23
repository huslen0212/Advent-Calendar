"use client";

import { useEffect, useRef } from "react";

type Props = {
  text?: string;
  message?: string;
};

type Vec3 = [number, number, number];

export default function Gladiolus({ message }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement) return;

    const glContext = canvasElement.getContext("webgl", {
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    if (!glContext) return;
    const gl = glContext;

    const TAU = Math.PI * 2;
    let seed = 20261110;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const rnd = (a: number, b: number) => a + rand() * (b - a);
    const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
    const smooth = (a: number, b: number, x: number) => {
      x = clamp((x - a) / (b - a));
      return x * x * (3 - 2 * x);
    };
    const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 =>
      [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Vec3;
    const norm = (v: Vec3): Vec3 => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    };
    const cross = (a: Vec3, b: Vec3): Vec3 => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
    const LIGHT = norm([-0.35, 0.55, 0.78]);

    const PTS: number[] = [];
    const HAIR: number[] = [];
    const CONN: number[] = [];
    const surfSamples: Vec3[] = [];

    function put(
      arr: number[],
      p: Vec3,
      c: Vec3,
      v: Vec3,
      sampleSeed: number,
      flag: number,
    ) {
      arr.push(
        p[0],
        p[1],
        p[2],
        c[0],
        c[1],
        c[2],
        v[0],
        v[1],
        v[2],
        sampleSeed,
        flag,
      );
    }

    function frame(center: Vec3, axis: Vec3) {
      const Z = norm(axis);
      let X = cross([0, 1, 0], Z);
      if (Math.hypot(...X) < 1e-3) X = [1, 0, 0];
      X = norm(X);
      const Y = cross(Z, X);
      return {
        pt: (p: Vec3): Vec3 => [
          center[0] + X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
          center[1] + X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
          center[2] + X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2],
        ],
        dir: (p: Vec3): Vec3 => [
          X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
          X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
          X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2],
        ],
      };
    }

    type TulipOptions = {
      L: number;
      W: number;
      az: number;
      phi0: number;
      cup: number;
      lip: number;
      tw: number;
      bend: number;
      k: number;
      ruf: number;
      fr: number;
      ph: number;
    };

    function gladiolusSurface(o: TulipOptions) {
      const N = 140;
      const R = new Float32Array(N + 1);
      const Zt = new Float32Array(N + 1);
      const PH = new Float32Array(N + 1);
      let r = 0.04 * o.L;
      let z = 0;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const ph =
          o.phi0 -
          o.cup * Math.sin(Math.PI * Math.pow(u, 0.74)) +
          o.lip * Math.pow(u, 3);
        R[i] = r;
        Zt[i] = z;
        PH[i] = ph;
        r += (Math.sin(ph) * o.L) / N;
        z += (Math.cos(ph) * o.L) / N;
      }
      const ca = Math.cos(o.az);
      const sa = Math.sin(o.az);
      const width = (u: number) =>
        o.W *
        Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.68)), 0.56);

      function pos(u: number, v: number): Vec3 {
        const uc = clamp(u, 0, 1);
        const f = uc * N;
        const i = Math.min(N - 1, f | 0);
        const t = f - i;
        const rr = R[i] + (R[i + 1] - R[i]) * t;
        const zz = Zt[i] + (Zt[i + 1] - Zt[i]) * t;
        const ph = PH[i] + (PH[i + 1] - PH[i]) * t;
        const w = width(uc);
        const nr = -Math.cos(ph);
        const nz = Math.sin(ph);
        const tw = o.tw * uc;
        const ct = Math.cos(tw);
        const st = Math.sin(tw);
        const off =
          w *
          (-o.k * (1 - 0.3 * uc) * v * v +
            o.ruf *
              Math.sin(uc * o.fr + o.ph + v * 1.6) *
              v *
              v *
              smooth(0.45, 0.95, uc) -
            0.075 * Math.exp(-(v * v) / 0.025) * Math.sin(Math.PI * uc));
        const sv = v * w;
        const sideAmt = sv * ct - off * st;
        const nAmt = sv * st + off * ct;
        const rad = rr + nr * nAmt;
        const zloc = zz + nz * nAmt;
        const tang = sideAmt + o.bend * uc * uc * o.L;
        return [ca * rad - sa * tang, sa * rad + ca * tang, zloc];
      }

      function inner(u: number): Vec3 {
        const i = Math.round(clamp(u, 0, 1) * N);
        const ph = PH[i];
        return [-Math.cos(ph) * ca, -Math.cos(ph) * sa, Math.sin(ph)];
      }
      return { pos, inner };
    }

    const C: Record<string, Vec3> = {
      crimson: [0.84, 0.08, 0.28],
      pink: [0.96, 0.35, 0.54],
      pale: [1, 0.88, 0.91],
      deep: [0.42, 0.01, 0.14],
      indigo: [0.12, 0.03, 0.2],
      gold: [0.94, 0.78, 0.2],
      backPink: [0.82, 0.44, 0.56],
      backGreen: [0.6, 0.68, 0.34],
      wiltY: [0.9, 0.72, 0.28],
      wiltP: [0.82, 0.34, 0.48],
      leafD: [0.11, 0.27, 0.12],
      leafL: [0.34, 0.54, 0.36],
    };

    function addTepal(
      fr: ReturnType<typeof frame>,
      o: TulipOptions,
      mode: "leaf" | "wilt" | "tulip",
      nPts: number,
      nHair: number,
    ) {
      const S = gladiolusSurface(o);
      const flameSeed = rnd(0, 40);
      for (let i = 0; i < nPts; i++) {
        const u = Math.pow(rand(), 0.86);
        const v = rnd(-1, 1);
        const av = Math.abs(v);
        const P = S.pos(u, v);
        const e = 0.004;
        const Pu = S.pos(u + e, v);
        const Pv = S.pos(u, v + e);
        let nl = norm(
          cross(
            [Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]],
            [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]],
          ),
        );
        const ni = S.inner(u);
        if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0)
          nl = [-nl[0], -nl[1], -nl[2]];
        let n = fr.dir(nl);
        const W = fr.pt(P);
        const front = n[2] > 0;
        if (!front) n = [-n[0], -n[1], -n[2]];
        let c: Vec3;
        if (mode === "leaf") {
          c = mix3(C.leafD, C.leafL, 0.28 + 0.52 * rand() * u);
          const rib = 0.5 + 0.5 * Math.cos(v * 24);
          c = mix3(c, C.leafL, 0.16 * rib + (av < 0.06 ? 0.45 : 0));
        } else if (mode === "wilt") {
          const flame =
            0.5 + 0.5 * Math.sin(v * 16 + Math.sin(u * 8 + flameSeed) * 2);
          c = mix3(
            C.wiltY,
            C.wiltP,
            smooth(0.22, 0.88, av) * 0.78 + 0.22 * flame,
          );
          c = mix3(c, C.pale, smooth(0.84, 1, av) * 0.78);
          c = mix3(c, C.indigo, (1 - smooth(0.1, 0.3, u)) * 0.85);
        } else if (front) {
          const flame =
            0.5 + 0.5 * Math.sin(v * 17 + Math.sin(u * 8.5 + flameSeed) * 2.1);
          const flameMask = smooth(0.25, 0.85, flame) * smooth(0.2, 0.9, u);
          c = mix3(C.crimson, C.pink, smooth(0.3, 0.86, av));
          if (av < 0.14 && u > 0.25)
            c = mix3(c, C.deep, 0.35 * (1 - av / 0.14));
          c = mix3(
            c,
            C.pale,
            Math.max(
              flameMask * 0.62,
              Math.max(smooth(0.82, 1, av), smooth(0.88, 1, u) * 0.55),
            ),
          );
          c = mix3(c, C.indigo, (1 - smooth(0.1, 0.31, u)) * 0.92);
          c = mix3(
            c,
            C.gold,
            smooth(0.16, 0.26, u) * (1 - smooth(0.26, 0.38, u)) * 0.78,
          );
        } else {
          c = mix3(C.backPink, C.backGreen, (1 - smooth(0, 0.42, u)) * 0.72);
          c = mix3(c, C.pale, smooth(0.82, 1, av) * 0.65);
        }
        const diff = Math.max(
          0,
          n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2],
        );
        let sh =
          (0.38 + 0.8 * diff) *
          (0.58 + 0.42 * smooth(0, 0.28, u)) *
          (0.84 + 0.3 * rand());
        if (rand() < 0.04) sh *= 1.5;
        put(
          PTS,
          W,
          [
            Math.min(1, c[0] * sh),
            Math.min(1, c[1] * sh),
            Math.min(1, c[2] * sh),
          ],
          [0, 0, 0],
          rand(),
          0,
        );
        if (i % 14 === 0) surfSamples.push(W);
      }
      for (let i = 0; i < nHair; i++) {
        const u = 0.06 + 0.94 * Math.pow(rand(), 0.8);
        const v = rand() < 0.5 ? -1 : 1;
        const P = S.pos(u, v);
        const Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.28);
        let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
        d = norm([
          d[0] + rnd(-0.42, 0.42),
          d[1] + rnd(-0.42, 0.42),
          d[2] + rnd(-0.42, 0.42),
        ]);
        const len =
          o.L *
          rnd(0.024, 0.072) *
          (rand() < 0.08 ? 2.1 : 1) *
          (mode === "leaf" ? 0.58 : 1);
        const W = fr.pt(P);
        const V = fr.dir(d).map((x) => x * len) as Vec3;
        const base =
          mode === "leaf"
            ? ([0.46, 0.64, 0.4] as Vec3)
            : mode === "wilt"
              ? ([0.96, 0.88, 0.62] as Vec3)
              : ([0.98, 0.82, 0.87] as Vec3);
        const tip =
          mode === "leaf"
            ? ([0.72, 0.84, 0.62] as Vec3)
            : ([1, 0.96, 0.96] as Vec3);
        const s = rand();
        put(HAIR, W, base, V, s, 0);
        put(HAIR, W, tip, V, s, 1);
      }
    }

    function gladiolusTepalOpts(
      L: number,
      az: number,
      inner: boolean,
      openBoost: number,
    ): TulipOptions {
      return {
        L: L * (inner ? rnd(0.92, 1) : rnd(0.95, 1.04)),
        W: L * (inner ? rnd(0.28, 0.33) : rnd(0.26, 0.31)),
        az,
        phi0: (inner ? 0.82 : 0.94) + openBoost + rnd(-0.04, 0.04),
        cup: (inner ? 0.48 : 0.56) - openBoost * 0.45 + rnd(-0.04, 0.04),
        lip: rnd(0.16, 0.32) + openBoost * 0.35,
        tw: rnd(-0.24, 0.24),
        bend: rnd(-0.06, 0.06),
        k: inner ? rnd(0.3, 0.38) : rnd(0.34, 0.44),
        ruf: rnd(0.06, 0.14),
        fr: rnd(12, 18),
        ph: rnd(0, TAU),
      };
    }

    function addGladiolusStamens(fr: ReturnType<typeof frame>, L: number) {
      for (let k = 0; k < 760; k++) {
        const t = rand();
        const th = rnd(0, TAU);
        const lobe = 1 + 0.26 * Math.cos(3 * th) * smooth(0.62, 1, t);
        const rad =
          (0.036 + 0.025 * smooth(0.68, 1, t)) * L * lobe * Math.sqrt(rand());
        const p: Vec3 = [rad * Math.cos(th), rad * Math.sin(th), L * 0.48 * t];
        const c = mix3(
          [0.52, 0.68, 0.28],
          [0.9, 0.94, 0.58],
          smooth(0.55, 1, t),
        );
        const sh = rnd(0.75, 1.15);
        put(
          PTS,
          fr.pt(p),
          c.map((x) => Math.min(1, x * sh)) as Vec3,
          [0, 0, 0],
          rand(),
          0,
        );
      }
      const base = rnd(0, TAU);
      for (let i = 0; i < 6; i++) {
        const a = base + (i * TAU) / 6 + rnd(-0.16, 0.16);
        const len = L * rnd(0.46, 0.55);
        const spread = rnd(0.16, 0.24);
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const at = (t: number): Vec3 => {
          const r = spread * len * Math.sin(t * 1.45);
          return [ca * r, sa * r, len * t];
        };
        for (let k = 0; k < 360; k++) {
          const t = rand() * 0.6;
          const p = at(t);
          const j = 0.01 * L;
          put(
            PTS,
            fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]),
            mix3([0.24, 0.14, 0.3], [0.6, 0.5, 0.28], t),
            [0, 0, 0],
            rand(),
            0,
          );
        }
        for (let k = 0; k < 500; k++) {
          const t = 0.56 + 0.44 * rand();
          const p = at(t);
          const th = rnd(0, TAU);
          const rad = 0.024 * L * Math.sin((Math.PI * (t - 0.56)) / 0.44);
          put(
            PTS,
            fr.pt([p[0] + rad * Math.cos(th), p[1] + rad * Math.sin(th), p[2]]),
            rand() < 0.42 ? [0.98, 0.84, 0.18] : [0.14, 0.06, 0.22],
            [0, 0, 0],
            rand(),
            0,
          );
        }
      }
    }

    function addGladiolus(
      center: Vec3,
      axis: Vec3,
      L: number,
      wilt = false,
      n = 14000,
      open = 0.12,
    ) {
      const fr = frame(center, axis);
      const base = rnd(0, TAU);
      for (let k = 0; k < 2; k++) {
        for (let i = 0; i < 3; i++) {
          const az =
            base + (i * TAU) / 3 + (k ? TAU / 6 : 0) + rnd(-0.08, 0.08);
          addTepal(
            fr,
            gladiolusTepalOpts(L, az, k === 1, open),
            wilt ? "wilt" : "tulip",
            k ? n : (n * 0.88) | 0,
            wilt ? 450 : 620,
          );
        }
      }
      addGladiolusStamens(fr, L);
    }

    function addLeaf(origin: Vec3, axis: Vec3, az: number, L: number) {
      const fr = frame(origin, axis);
      addTepal(
        fr,
        {
          L,
          W: L * 0.22,
          az,
          phi0: rnd(0.55, 0.85),
          cup: rnd(0.18, 0.34),
          lip: rnd(0.25, 0.5),
          tw: rnd(-0.5, 0.5),
          bend: rnd(-0.12, 0.12),
          k: 0.36,
          ruf: 0.1,
          fr: 9,
          ph: rnd(0, TAU),
        },
        "leaf",
        7200,
        200,
      );
    }

    function addBud(center: Vec3, axis: Vec3, L: number) {
      const fr = frame(center, axis);
      for (let i = 0; i < 9000; i++) {
        const s = rand();
        const th = rnd(0, TAU);
        const seam = Math.cos(3 * th);
        const rad =
          0.24 *
          L *
          Math.pow(Math.sin(Math.PI * Math.pow(s, 0.66)), 0.74) *
          (1 + 0.08 * seam);
        const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), s * L]);
        let n = fr.dir(norm([Math.cos(th), Math.sin(th), 0.22 - s * 0.45]));
        if (n[2] < 0) n = n.map((x) => -x) as Vec3;
        let c = mix3(
          [0.32, 0.54, 0.2],
          [0.88, 0.34, 0.48],
          smooth(0.3, 0.9, s),
        );
        if (seam < -0.72) c = mix3(c, [0.24, 0.42, 0.16], 0.55);
        const sh =
          (0.32 +
            0.8 *
              Math.max(
                0,
                n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2],
              )) *
          rnd(0.85, 1.15);
        put(
          PTS,
          p,
          c.map((x) => Math.min(1, x * sh)) as Vec3,
          [0, 0, 0],
          rand(),
          0,
        );
        if (i % 14 === 0) surfSamples.push(p);
        if (i % 22 === 0) {
          const d = fr
            .dir(
              norm([
                Math.cos(th) + rnd(-0.4, 0.4),
                Math.sin(th) + rnd(-0.4, 0.4),
                rnd(-0.3, 0.5),
              ]),
            )
            .map((x) => x * L * rnd(0.02, 0.05)) as Vec3;
          const s = rand();
          put(HAIR, p, [0.86, 0.88, 0.6], d, s, 0);
          put(HAIR, p, [1, 0.98, 0.92], d, s, 1);
        }
      }
    }

    function addStem(a: Vec3, ctrl: Vec3, b: Vec3, rad: number) {
      for (let i = 0; i < 4200; i++) {
        const t = rand();
        const m = 1 - t;
        const th = rnd(0, TAU);
        const c = [0, 1, 2].map(
          (q) => m * m * a[q] + 2 * m * t * ctrl[q] + t * t * b[q],
        ) as Vec3;
        const n: Vec3 = [Math.cos(th), 0, Math.sin(th)];
        const p: Vec3 = [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad];
        const sh =
          (0.26 +
            0.75 * Math.max(0, n[0] * LIGHT[0] + Math.abs(n[2]) * LIGHT[2])) *
          rnd(0.8, 1.15);
        put(PTS, p, [0.24 * sh, 0.46 * sh, 0.2 * sh], [0, 0, 0], rand(), 0);
        if (i % 40 === 0) surfSamples.push(p);
      }
    }

    function buildScene() {
      const root: Vec3 = [0.12, -2.5, -0.35];
      const stemTop: Vec3 = [0.12, 1.36, -0.22];
      addStem(stemTop, [0.18, 0.2, -0.28], root, 0.032);

      addLeaf([0.05, 0.55, -0.3], [0.2, 0.9, 0.3], 0.3, 1.05);
      addLeaf([0.08, -0.3, -0.3], [-0.14, 0.9, 0.3], 2.6, 1.02);
      addLeaf([0.18, -0.6, -0.34], [0.48, 0.72, 0.3], 0, 1.12);
      addLeaf([0.08, -1.45, -0.3], [-0.48, 0.65, 0.38], 3.3, 1);
      addLeaf([0.48, 0.75, -0.38], [0.55, 0.65, 0.24], 0.4, 0.88);

      const florets = [
        { c: [0.12, 1.26, -0.14] as Vec3, a: [0.08, 0.96, 0.26] as Vec3, L: 0.66, open: 0.08 },
        { c: [-0.05, 0.84, -0.08] as Vec3, a: [-0.16, 0.9, 0.42] as Vec3, L: 0.78, open: 0.1 },
        { c: [0.18, 0.42, 0.02] as Vec3, a: [0.18, 0.86, 0.48] as Vec3, L: 0.86, open: 0.12 },
        { c: [-0.04, -0.02, 0.08] as Vec3, a: [-0.12, 0.82, 0.56] as Vec3, L: 0.92, open: 0.14 },
        { c: [0.16, -0.46, 0.12] as Vec3, a: [0.16, 0.78, 0.62] as Vec3, L: 0.94, open: 0.16 },
      ];
      for (const floret of florets)
        addGladiolus(floret.c, floret.a, floret.L, false, 9000, floret.open);

      const bins = new Map<number, number[]>();
      const bh = 0.022;
      surfSamples.forEach((p, i) => {
        const k = Math.floor(p[1] / bh);
        if (!bins.has(k)) bins.set(k, []);
        bins.get(k)?.push(i);
      });
      let made = 0;
      let guard = 0;
      while (made < 6000 && guard++ < 200000) {
        const a = surfSamples[(rand() * surfSamples.length) | 0];
        if (!a) continue;
        const row = bins.get(Math.floor(a[1] / bh) + (((rand() * 3) | 0) - 1));
        if (!row) continue;
        const b = surfSamples[row[(rand() * row.length) | 0]];
        if (!b) continue;
        const dx = Math.abs(a[0] - b[0]);
        if (dx < 0.25 || dx > 1.3) continue;
        const z = Math.min(a[2], b[2]) - rnd(0.2, 0.5);
        const g = rnd(0.3, 0.9);
        put(
          CONN,
          [a[0], a[1], z],
          [g, g * 0.95, g * 0.93],
          [0, 0, 0],
          rand(),
          0,
        );
        put(
          CONN,
          [b[0], b[1], z],
          [g, g * 0.95, g * 0.93],
          [0, 0, 0],
          rand(),
          0,
        );
        made++;
      }
    }

    buildScene();

    const VS = `
attribute vec3 aPos, aCol, aVec; attribute vec2 aSF;
uniform mat3 uR; uniform float uT,uF,uAsp,uPs,uAlpha,uBias,uHair;
varying vec4 vC;
vec3 flow(vec3 p,float t){ return vec3(
  sin(p.y*1.9+t*0.55)+0.6*sin(p.z*3.1+p.x*1.3+t*0.37),
  sin(p.x*2.2+t*0.47+1.7)+0.6*sin(p.z*2.7-t*0.41+p.y*0.9),
  sin(p.x*2.9+p.y*1.1+t*0.43)+0.6*sin(p.y*2.5-t*0.52)); }
void main(){
  float s=aSF.x,tip=aSF.y; vec3 p=aPos;
  p+=0.045*flow(p,uT); p+=0.012*flow(p*3.7+4.0,uT*1.9);
  p+=0.0035*vec3(sin(uT*2.3+s*90.0),cos(uT*2.9+s*70.0),sin(uT*1.7+s*50.0));
  vec3 hv=aVec*uHair*(0.7+0.5*sin(uT*1.4+s*40.0));
  hv+=length(aVec)*0.4*vec3(sin(uT*2.1+s*61.0),cos(uT*1.7+s*47.0),sin(uT*1.3+s*29.0));
  p+=tip*hv; vec3 q=uR*p; float w=6.5-q.z;
  gl_Position=vec4(q.x*uF/uAsp,(q.y+0.22)*uF,(-q.z*0.15-uBias)*w,w);
  gl_PointSize=uPs*6.5/w; vC=vec4(aCol,uAlpha*(1.0-0.45*tip)); }`;
    const FS =
      "precision mediump float; varying vec4 vC; void main(){ gl_FragColor=vC; }";

    function shader(type: number, src: string) {
      const s = gl.createShader(type);
      if (!s) throw new Error("Unable to create shader");
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(s) || "Shader compile failed");
      return s;
    }

    const prog = gl.createProgram();
    if (!prog) throw new Error("Unable to create program");
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const loc = {
      pos: gl.getAttribLocation(prog, "aPos"),
      col: gl.getAttribLocation(prog, "aCol"),
      vec: gl.getAttribLocation(prog, "aVec"),
      sf: gl.getAttribLocation(prog, "aSF"),
    };
    const uniform = {
      r: gl.getUniformLocation(prog, "uR"),
      t: gl.getUniformLocation(prog, "uT"),
      f: gl.getUniformLocation(prog, "uF"),
      asp: gl.getUniformLocation(prog, "uAsp"),
      ps: gl.getUniformLocation(prog, "uPs"),
      alpha: gl.getUniformLocation(prog, "uAlpha"),
      bias: gl.getUniformLocation(prog, "uBias"),
      hair: gl.getUniformLocation(prog, "uHair"),
    };

    function buf(arr: number[]) {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      return { b, n: arr.length / 11 };
    }
    const buffers = {
      pts: buf(PTS),
      hair: buf(HAIR),
      conn: buf(CONN),
    };

    function bind(buffer: { b: WebGLBuffer | null }) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer.b);
      const stride = 44;
      gl.enableVertexAttribArray(loc.pos);
      gl.vertexAttribPointer(loc.pos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(loc.col);
      gl.vertexAttribPointer(loc.col, 3, gl.FLOAT, false, stride, 12);
      gl.enableVertexAttribArray(loc.vec);
      gl.vertexAttribPointer(loc.vec, 3, gl.FLOAT, false, stride, 24);
      gl.enableVertexAttribArray(loc.sf);
      gl.vertexAttribPointer(loc.sf, 2, gl.FLOAT, false, stride, 36);
    }

    let W = 0;
    let H = 0;
    let DPR = 1;
    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvasElement.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      canvasElement.width = Math.max(1, W * DPR);
      canvasElement.height = Math.max(1, H * DPR);
      gl.viewport(0, 0, canvasElement.width, canvasElement.height);
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvasElement);
    resize();

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const pointerMove = (event: PointerEvent) => {
      const rect = canvasElement.getBoundingClientRect();
      mouse.tx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.ty = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };
    canvasElement.addEventListener("pointermove", pointerMove);

    const zoom = { cur: 1, target: 1 };
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      zoom.target = clamp(
        zoom.target * Math.exp(-event.deltaY * 0.0012),
        0.65,
        1.9,
      );
    };
    canvasElement.addEventListener("wheel", wheel, { passive: false });

    let paused = false;
    let t = 0;
    let last = performance.now();
    let raf = 0;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === " ") {
        paused = !paused;
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", keydown);

    function loop(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!paused) t += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      zoom.cur += (zoom.target - zoom.cur) * 0.08;

      const ay = Math.sin(t * 0.23) * 0.1 + mouse.x * 0.28;
      const ax = Math.sin(t * 0.17 + 1) * 0.04 + mouse.y * 0.16;
      const cy = Math.cos(ay);
      const sy = Math.sin(ay);
      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      const r = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
      const asp = canvasElement.width / canvasElement.height;
      const baseF = Math.min(6.5 / 2.25, (6.5 * asp) / 2);

      gl.depthMask(true);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.uniformMatrix3fv(uniform.r, false, r);
      gl.uniform1f(uniform.t, t);
      gl.uniform1f(uniform.asp, asp);
      gl.uniform1f(uniform.f, baseF * zoom.cur);
      gl.uniform1f(
        uniform.ps,
        Math.max(
          1.6,
          (Math.min(canvasElement.height, canvasElement.width * 1.2) / 900) *
            2.45 *
            Math.sqrt(zoom.cur),
        ),
      );
      gl.uniform1f(uniform.hair, 1 + 0.45 * Math.sin(t * 0.55));

      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.uniform1f(uniform.alpha, 1);
      gl.uniform1f(uniform.bias, 0);
      bind(buffers.pts);
      gl.drawArrays(gl.POINTS, 0, buffers.pts.n);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(uniform.alpha, 0.2);
      bind(buffers.conn);
      gl.drawArrays(gl.LINES, 0, buffers.conn.n);
      gl.uniform1f(uniform.alpha, 0.7);
      gl.uniform1f(uniform.bias, 0.004);
      bind(buffers.hair);
      gl.drawArrays(gl.LINES, 0, buffers.hair.n);
      raf = requestAnimationFrame(loop);
    }

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      canvasElement.removeEventListener("pointermove", pointerMove);
      canvasElement.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", keydown);
    };
  }, []);

  return (
    <div className="w-full">
      <canvas
        ref={canvasRef}
        aria-label="Хонгорзул / Gladiolus Point-Lines"
        className="block h-[70vh] w-full rounded-2xl bg-black"
      />
      {message && (
        <p className="mt-4 leading-relaxed text-[#3a1a1d]/85">{message}</p>
      )}
    </div>
  );
}
