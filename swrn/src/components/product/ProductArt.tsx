/**
 * Art-directed studio renders used as temporary product imagery until real photography
 * (front, reverse, closure, macro, on-body scale, styled frame, packaging, per guidelines p.15) is supplied.
 *
 * To replace: add `{ type: "photo", src, ... }` entries to a product's `images` in data/products.ts.
 * Nothing else needs to change.
 */
import type { ArtKind, Finish, Ground } from "@/data/types";

type Props = {
  art: ArtKind;
  finish: Finish;
  ground: Ground;
  view?: "studio" | "detail";
  uid: string;
  className?: string;
  title?: string;
};

const grounds: Record<Ground, { a: string; b: string; line: string; shadow: string }> = {
  ivory: { a: "#FAF4EE", b: "#EADBCD", line: "#C6A477", shadow: "#8A6F57" },
  blush: { a: "#E8D6C9", b: "#CFB3A0", line: "#A8835A", shadow: "#6E5240" },
  slate: { a: "#3B4A59", b: "#222D37", line: "#C6A477", shadow: "#0D1217" },
};

const metals: Record<Finish, string[]> = {
  "yellow-gold-tone": ["#7A5A2E", "#C9A066", "#F3DDAE", "#B8894B", "#E6C68C", "#8C6835"],
  "white-gold-tone": ["#7E858E", "#C3C9D0", "#F7F9FB", "#A5ADB6", "#E3E7EB", "#868D96"],
  "silver-tone": ["#787E86", "#BEC4CB", "#FBFCFD", "#9FA6AE", "#E0E4E8", "#7F868E"],
};

// Focal points for the macro "detail" view (in the 400×500 artboard).
const focus: Record<ArtKind, [number, number]> = {
  "stud-cluster": [150, 250],
  huggie: [158, 250],
  "floral-drop": [150, 280],
  "line-drop": [160, 270],
  "fold-stud": [152, 245],
  "solitaire-stud": [155, 255],
  "pendant-bloom": [200, 228],
  "pendant-arch": [200, 236],
  "pendant-sparkle": [200, 232],
  "tennis-necklace": [200, 265],
  "tennis-bracelet": [200, 305],
  "chain-bracelet": [200, 318],
  cuff: [292, 272],
  "ring-solitaire": [200, 222],
  "ring-cluster": [200, 222],
  "ring-fold": [200, 232],
  "set-bloom": [200, 206],
  "set-evening": [200, 262],
};

// Necklaces already span the frame; earrings and rings are lifted closer to the lens.
const studioScale: Partial<Record<ArtKind, number>> = {
  "pendant-bloom": 1,
  "pendant-arch": 1,
  "pendant-sparkle": 1,
  "tennis-necklace": 1,
  "set-bloom": 1,
  "set-evening": 1,
  "tennis-bracelet": 1.08,
  "chain-bracelet": 1.08,
  cuff: 1.08,
  "line-drop": 1.12,
};

export function ProductArt({ art, finish, ground, view = "studio", uid, className, title }: Props) {
  const g = grounds[ground];
  const m = metals[finish];
  const id = (s: string) => `${uid}-${s}`;
  const [fx, fy] = focus[art];
  const zoom = 1.7;
  const studio = studioScale[art] ?? 1.22;
  const transform =
    view === "detail"
      ? `translate(${200 - fx * zoom} ${250 - fy * zoom}) scale(${zoom})`
      : `translate(${200 - 200 * studio} ${268 - 268 * studio}) scale(${studio})`;

  return (
    <svg
      viewBox="0 0 400 500"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={id("bg")} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor={g.a} />
          <stop offset="100%" stopColor={g.b} />
        </radialGradient>
        <linearGradient id={id("metal")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={m[0]} />
          <stop offset="22%" stopColor={m[1]} />
          <stop offset="42%" stopColor={m[2]} />
          <stop offset="60%" stopColor={m[3]} />
          <stop offset="80%" stopColor={m[4]} />
          <stop offset="100%" stopColor={m[5]} />
        </linearGradient>
        <linearGradient id={id("metalV")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={m[2]} />
          <stop offset="35%" stopColor={m[1]} />
          <stop offset="70%" stopColor={m[5]} />
          <stop offset="100%" stopColor={m[4]} />
        </linearGradient>
        <radialGradient id={id("stone")} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#EEF2F7" />
          <stop offset="65%" stopColor="#B7C3D0" />
          <stop offset="100%" stopColor="#7F8E9F" />
        </radialGradient>
        <radialGradient id={id("shadow")} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={g.shadow} stopOpacity="0.32" />
          <stop offset="100%" stopColor={g.shadow} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="500" fill={`url(#${id("bg")})`} />
      {/* Arch frame motif (guidelines p.14), 1px champagne line */}
      <path
        d="M78 500 V214 A122 122 0 0 1 322 214 V500"
        fill="none"
        stroke={g.line}
        strokeOpacity={ground === "slate" ? 0.38 : 0.45}
        strokeWidth="1"
      />
      <path
        d="M96 500 V218 A104 104 0 0 1 304 218 V500"
        fill="none"
        stroke={g.line}
        strokeOpacity={ground === "slate" ? 0.18 : 0.22}
        strokeWidth="1"
      />

      <g transform={transform}>
        <Piece art={art} id={id} />
      </g>
    </svg>
  );
}

type IdFn = (s: string) => string;

/** Round computed coordinates: server and browser trig can differ in the last digit, which breaks hydration. */
const q = (n: number) => Math.round(n * 100) / 100;

/* ——— primitives ——— */

function Glint({ x, y, s = 6, opacity = 0.95 }: { x: number; y: number; s?: number; opacity?: number }) {
  const w = s * 0.18;
  return (
    <path
      d={`M${x} ${y - s} Q${x + w} ${y - w} ${x + s} ${y} Q${x + w} ${y + w} ${x} ${y + s} Q${x - w} ${y + w} ${x - s} ${y} Q${x - w} ${y - w} ${x} ${y - s}Z`}
      fill="#FFFFFF"
      opacity={opacity}
    />
  );
}

function Stone({ cx, cy, r, id, bezel = true }: { cx: number; cy: number; r: number; id: IdFn; bezel?: boolean }) {
  // Brilliant-cut reading: alternating light and shadow kite facets around an octagonal table.
  const n = 8;
  const pt = (i: number, k: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [q(cx + Math.cos(a) * r * k), q(cy + Math.sin(a) * r * k)] as const;
  };
  return (
    <g>
      {bezel && <circle cx={cx} cy={cy} r={r * 1.16} fill={`url(#${id("metal")})`} />}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id("stone")})`} />
      {Array.from({ length: n * 2 }, (_, j) => {
        const i = j / 2;
        const [x1, y1] = pt(i, 0.5);
        const [x2, y2] = pt(i + 0.5, 0.98);
        const [x3, y3] = pt(i + 1, 0.5);
        const light = j % 2 === 0;
        return (
          <polygon
            key={j}
            points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`}
            fill={light ? "#FFFFFF" : "#5E6E80"}
            opacity={light ? 0.5 : 0.28}
          />
        );
      })}
      <polygon
        points={Array.from({ length: n }, (_, i) => pt(i, 0.5).join(",")).join(" ")}
        fill="#FFFFFF"
        fillOpacity="0.28"
        stroke="#FFFFFF"
        strokeOpacity="0.8"
        strokeWidth={Math.max(0.35, r * 0.045)}
      />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#6D7B8B" strokeOpacity="0.55" strokeWidth={Math.max(0.35, r * 0.05)} />
      <ellipse cx={cx - r * 0.32} cy={cy - r * 0.36} rx={r * 0.2} ry={r * 0.12} fill="#FFFFFF" opacity="0.95" />
    </g>
  );
}

function Bloom({ cx, cy, r, id, rotate = 0 }: { cx: number; cy: number; r: number; id: IdFn; rotate?: number }) {
  const petals = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + (rotate * Math.PI) / 180;
    return [q(cx + Math.cos(a) * r * 1.08), q(cy + Math.sin(a) * r * 1.08)] as const;
  });
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.72} fill={`url(#${id("metal")})`} />
      {petals.map(([x, y], i) => (
        <Stone key={i} cx={x} cy={y} r={r * 0.6} id={id} bezel={false} />
      ))}
      <Stone cx={cx} cy={cy} r={r * 0.52} id={id} />
      <Glint x={petals[4][0] + r * 0.1} y={petals[4][1] - r * 0.2} s={r * 0.45} />
    </g>
  );
}

function Shadow({ cx, cy, rx, ry, id }: { cx: number; cy: number; rx: number; ry: number; id: IdFn }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id("shadow")})`} />;
}

function Chain({ d, id, width = 1.6 }: { d: string; id: IdFn; width?: number }) {
  return (
    <g>
      <path d={d} fill="none" stroke={`url(#${id("metalV")})`} strokeWidth={width + 0.8} strokeLinecap="round" opacity="0.55" />
      <path
        d={d}
        fill="none"
        stroke={`url(#${id("metal")})`}
        strokeWidth={width}
        strokeDasharray="3.2 1.6"
        strokeLinecap="round"
      />
    </g>
  );
}

function Hoop({ cx, cy, rx, ry, w, id, rotate = 0 }: { cx: number; cy: number; rx: number; ry: number; w: number; id: IdFn; rotate?: number }) {
  return (
    <g transform={`rotate(${rotate} ${cx} ${cy})`}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={`url(#${id("metal")})`} strokeWidth={w} />
      <ellipse
        cx={cx - w * 0.12}
        cy={cy - w * 0.12}
        rx={rx}
        ry={ry}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth={w * 0.14}
        strokeDasharray={`${rx * 1.3} ${rx * 5}`}
        strokeDashoffset={rx * 3.6}
      />
    </g>
  );
}

function pointsOnQuad(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number, t0 = 0, t1 = 1) {
  return Array.from({ length: n }, (_, i) => {
    const t = t0 + ((t1 - t0) * i) / (n - 1);
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    return { x: q(x), y: q(y), t };
  });
}

function Band({ cx, cy, rx, ry, w, id }: { cx: number; cy: number; rx: number; ry: number; w: number; id: IdFn }) {
  return (
    <g>
      {/* back half */}
      <path
        d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`}
        fill="none"
        stroke={`url(#${id("metalV")})`}
        strokeWidth={w * 0.75}
        opacity="0.8"
      />
      {/* front half */}
      <path
        d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`}
        fill="none"
        stroke={`url(#${id("metal")})`}
        strokeWidth={w}
        strokeLinecap="round"
      />
      <path
        d={`M${cx - rx * 0.7} ${cy + ry * 0.62} A${rx} ${ry} 0 0 0 ${cx + rx * 0.4} ${cy + ry * 0.88}`}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth={w * 0.18}
        strokeLinecap="round"
      />
    </g>
  );
}

function Fold({ x, y, s, id, flip = false }: { x: number; y: number; s: number; id: IdFn; flip?: boolean }) {
  // A sculpted, fabric-like fold: two overlapping petals with a highlight edge.
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path
        d="M0 -38 C26 -40 38 -14 24 4 C14 18 -6 16 -10 2 C-14 -12 4 -20 10 -10 C14 -4 8 4 2 2"
        fill="none"
        stroke={`url(#${id("metal")})`}
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M-4 8 C-24 20 -30 44 -12 58 C0 66 14 58 12 46"
        fill="none"
        stroke={`url(#${id("metal")})`}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path d="M2 -36 C22 -36 32 -16 22 0" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
      <path d="M-8 14 C-22 24 -24 42 -14 52" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function FourPoint({ x, y, s, id }: { x: number; y: number; s: number; id: IdFn }) {
  const w = s * 0.2;
  return (
    <path
      d={`M${x} ${y - s} Q${x + w} ${y - w} ${x + s} ${y} Q${x + w} ${y + w} ${x} ${y + s} Q${x - w} ${y + w} ${x - s} ${y} Q${x - w} ${y - w} ${x} ${y - s}Z`}
      fill={`url(#${id("metal")})`}
    />
  );
}

/* ——— pieces ——— */

function Piece({ art, id }: { art: ArtKind; id: IdFn }) {
  switch (art) {
    case "stud-cluster":
      return (
        <g>
          <Shadow cx={160} cy={300} rx={70} ry={14} id={id} />
          <Shadow cx={262} cy={318} rx={58} ry={11} id={id} />
          <Bloom cx={150} cy={248} r={24} id={id} />
          <Bloom cx={262} cy={276} r={19} id={id} rotate={18} />
          <Glint x={300} y={190} s={9} opacity={0.7} />
        </g>
      );
    case "huggie":
      return (
        <g>
          <Shadow cx={200} cy={342} rx={120} ry={16} id={id} />
          <Hoop cx={158} cy={250} rx={44} ry={50} w={13} id={id} rotate={-8} />
          <Hoop cx={252} cy={272} rx={38} ry={43} w={11} id={id} rotate={14} />
          <Glint x={130} y={206} s={8} />
        </g>
      );
    case "floral-drop":
      return (
        <g>
          <Shadow cx={200} cy={372} rx={120} ry={14} id={id} />
          <Hoop cx={150} cy={222} rx={16} ry={22} w={5} id={id} />
          <Bloom cx={150} cy={284} r={22} id={id} />
          <Hoop cx={258} cy={240} rx={14} ry={19} w={4.4} id={id} rotate={10} />
          <Bloom cx={262} cy={294} r={19} id={id} rotate={14} />
          <Glint x={300} y={196} s={8} opacity={0.75} />
        </g>
      );
    case "line-drop": {
      const drop = (x: number, y: number, k: number) => (
        <g>
          <line x1={x} y1={y} x2={x} y2={y + 150 * k} stroke={`url(#${id("metalV")})`} strokeWidth={2.2 * k} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Stone key={i} cx={x} cy={y + i * 33 * k + (i * i * 1.4 * k)} r={(7 + i * 2.2) * k} id={id} />
          ))}
        </g>
      );
      return (
        <g>
          <Shadow cx={200} cy={420} rx={110} ry={12} id={id} />
          {drop(160, 170, 1)}
          {drop(252, 196, 0.86)}
          <Glint x={180} y={300} s={9} />
        </g>
      );
    }
    case "fold-stud":
      return (
        <g>
          <Shadow cx={200} cy={340} rx={120} ry={15} id={id} />
          <Fold x={150} y={236} s={1.15} id={id} />
          <Fold x={262} y={262} s={0.95} id={id} flip />
          <Glint x={176} y={196} s={8} />
        </g>
      );
    case "solitaire-stud": {
      const sol = (x: number, y: number, r: number) => (
        <g>
          {[45, 135, 225, 315].map((a) => (
            <circle
              key={a}
              cx={q(x + Math.cos((a * Math.PI) / 180) * r * 0.98)}
              cy={q(y + Math.sin((a * Math.PI) / 180) * r * 0.98)}
              r={r * 0.16}
              fill={`url(#${id("metal")})`}
            />
          ))}
          <Stone cx={x} cy={y} r={r} id={id} bezel={false} />
        </g>
      );
      return (
        <g>
          <Shadow cx={156} cy={300} rx={56} ry={11} id={id} />
          <Shadow cx={258} cy={312} rx={46} ry={9} id={id} />
          {sol(155, 254, 30)}
          {sol(258, 274, 25)}
          <Glint x={140} y={236} s={10} />
        </g>
      );
    }
    case "pendant-bloom":
      return (
        <g>
          <Chain d="M58 40 Q200 360 342 40" id={id} />
          <circle cx={200} cy={198} r={5} fill="none" stroke={`url(#${id("metal")})`} strokeWidth={2.4} />
          <Bloom cx={200} cy={228} r={20} id={id} />
          <Glint x={232} y={206} s={8} />
        </g>
      );
    case "pendant-arch":
      return (
        <g>
          <Chain d="M58 40 Q200 360 342 40" id={id} />
          <circle cx={200} cy={198} r={5} fill="none" stroke={`url(#${id("metal")})`} strokeWidth={2.4} />
          <path
            d="M178 268 V228 A22 22 0 0 1 222 228 V268"
            fill="none"
            stroke={`url(#${id("metal")})`}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <line x1={200} y1={204} x2={200} y2={208} stroke={`url(#${id("metal")})`} strokeWidth={2.4} />
          <line x1={200} y1={222} x2={200} y2={232} stroke={`url(#${id("metalV")})`} strokeWidth={1.2} />
          <Stone cx={200} cy={243} r={10} id={id} />
          <Glint x={214} y={226} s={7} />
        </g>
      );
    case "pendant-sparkle":
      return (
        <g>
          <Chain d="M58 40 Q200 360 342 40" id={id} />
          <circle cx={200} cy={198} r={5} fill="none" stroke={`url(#${id("metal")})`} strokeWidth={2.4} />
          <FourPoint x={200} y={234} s={30} id={id} />
          <Stone cx={200} cy={234} r={5.5} id={id} />
          <Glint x={226} y={210} s={8} />
        </g>
      );
    case "tennis-necklace": {
      const pts = pointsOnQuad(50, 50, 200, 470, 350, 50, 34, 0.12, 0.88);
      return (
        <g>
          <Chain d="M50 50 Q200 470 350 50" id={id} width={1.4} />
          {pts.map((p, i) => {
            const k = 1 - Math.abs(p.t - 0.5) * 1.5;
            return <Stone key={i} cx={p.x} cy={p.y} r={4 + k * 4.2} id={id} />;
          })}
          <Glint x={232} y={244} s={9} />
          <Glint x={150} y={216} s={6} opacity={0.7} />
        </g>
      );
    }
    case "tennis-bracelet": {
      const n = 26;
      const stones = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return { x: q(200 + Math.cos(a) * 118), y: q(290 + Math.sin(a) * 48), front: q(Math.sin(a)) };
      }).sort((a, b) => a.front - b.front);
      return (
        <g>
          <Shadow cx={200} cy={352} rx={140} ry={18} id={id} />
          <ellipse cx={200} cy={290} rx={118} ry={48} fill="none" stroke={`url(#${id("metal")})`} strokeWidth={3} />
          {stones.map((s, i) => (
            <g key={i} opacity={s.front < 0 ? 0.7 : 1}>
              <Stone cx={s.x} cy={s.y} r={7 + (s.front + 1) * 1.6} id={id} />
            </g>
          ))}
          <Glint x={226} y={330} s={10} />
        </g>
      );
    }
    case "chain-bracelet":
      return (
        <g>
          <Shadow cx={200} cy={352} rx={140} ry={16} id={id} />
          <path
            d="M82 290 A118 46 0 0 1 318 290"
            fill="none"
            stroke={`url(#${id("metal")})`}
            strokeWidth={1.6}
            strokeDasharray="3.2 1.6"
            opacity="0.7"
          />
          <path d="M82 290 A118 46 0 0 0 318 290" fill="none" stroke={`url(#${id("metal")})`} strokeWidth={2} strokeDasharray="3.6 1.8" />
          <circle cx={200} cy={336} r={3.4} fill="none" stroke={`url(#${id("metal")})`} strokeWidth={1.6} />
          <Bloom cx={200} cy={318} r={11} id={id} />
          <Glint x={218} y={300} s={7} />
        </g>
      );
    case "cuff":
      return (
        <g>
          <Shadow cx={200} cy={346} rx={140} ry={17} id={id} />
          <path
            d="M286 248 A110 52 0 1 0 290 302"
            fill="none"
            stroke={`url(#${id("metal")})`}
            strokeWidth={15}
            strokeLinecap="round"
          />
          <path
            d="M120 306 A110 52 0 0 0 252 334"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.5"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <Stone cx={290} cy={246} r={10} id={id} />
          <Stone cx={294} cy={302} r={10} id={id} />
          <Glint x={306} y={234} s={8} />
        </g>
      );
    case "ring-solitaire":
      return (
        <g>
          <Shadow cx={200} cy={344} rx={92} ry={14} id={id} />
          <Band cx={200} cy={290} rx={70} ry={36} w={9} id={id} />
          <path d="M188 254 L182 226 M212 254 L218 226" stroke={`url(#${id("metal")})`} strokeWidth={4} strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={q(200 + Math.cos((i * Math.PI) / 2 + Math.PI / 4) * 21)} cy={q(222 + Math.sin((i * Math.PI) / 2 + Math.PI / 4) * 21)} r={3.4} fill={`url(#${id("metal")})`} />
          ))}
          <Stone cx={200} cy={222} r={21} id={id} bezel={false} />
          <Glint x={186} y={206} s={9} />
        </g>
      );
    case "ring-cluster":
      return (
        <g>
          <Shadow cx={200} cy={344} rx={92} ry={14} id={id} />
          <Band cx={200} cy={290} rx={70} ry={36} w={8} id={id} />
          <Bloom cx={200} cy={240} r={19} id={id} />
        </g>
      );
    case "ring-fold":
      return (
        <g>
          <Shadow cx={200} cy={344} rx={92} ry={14} id={id} />
          <Band cx={200} cy={290} rx={70} ry={36} w={10} id={id} />
          <path
            d="M156 266 C176 238 224 238 244 266 C226 256 212 262 200 274 C188 262 174 256 156 266Z"
            fill={`url(#${id("metal")})`}
          />
          <path d="M162 262 C180 244 220 244 238 262" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth={1.8} />
          <Glint x={222} y={244} s={7} />
        </g>
      );
    case "set-bloom":
      return (
        <g>
          <Chain d="M70 30 Q200 300 330 30" id={id} />
          <circle cx={200} cy={168} r={4.4} fill="none" stroke={`url(#${id("metal")})`} strokeWidth={2.2} />
          <Bloom cx={200} cy={194} r={17} id={id} />
          <Shadow cx={140} cy={372} rx={46} ry={9} id={id} />
          <Shadow cx={260} cy={372} rx={46} ry={9} id={id} />
          <Bloom cx={140} cy={338} r={15} id={id} rotate={10} />
          <Bloom cx={260} cy={338} r={15} id={id} />
          <Glint x={226} y={176} s={8} />
        </g>
      );
    case "set-evening":
      return (
        <g>
          <Chain d="M200 30 V176" id={id} width={1.2} />
          <Chain d="M60 30 Q200 260 340 30" id={id} width={1.2} />
          {[0, 1, 2].map((i) => (
            <Stone key={i} cx={200} cy={150 + i * 20 + i * i * 2} r={5 + i * 1.8} id={id} />
          ))}
          {[
            [140, 250],
            [262, 262],
          ].map(([x, y], j) => (
            <g key={j}>
              <line x1={x} y1={y} x2={x} y2={y + 112} stroke={`url(#${id("metalV")})`} strokeWidth={1.8} />
              {[0, 1, 2, 3].map((i) => (
                <Stone key={i} cx={x} cy={y + i * 32 + i * i * 1.6} r={6 + i * 2} id={id} />
              ))}
            </g>
          ))}
          <Shadow cx={200} cy={420} rx={110} ry={12} id={id} />
          <Glint x={160} y={350} s={9} />
        </g>
      );
  }
}
