// Contribution grid -> Animated Luminous Ice-Glass & Deep Navy Flight-Path Radar SVG.
// Adapted from flight-path-radar to pair seamlessly with Ouissal Jouhari's Cockpit Telemetry & overall identity.
// Pure SMIL SVG (no JavaScript): plays natively inside <img> on GitHub Profile READMEs.

import { PLANES, DEFAULT_PLANE } from "./planes.mjs";

const CELL = 11, STEP = 14, MARGIN = 28, ROWS = 7;
const SLOW = 28;
const FAST = 240;
const NEAR = 2 * STEP;
const HOLD = 3;
const SWEEP = 4.5;

export const THEMES = {
  // Primary theme: Luminous soft-white / ice-blue glass cockpit with deep navy & electric cyan radar.
  cockpit: {
    bg: "#F6FAFF",
    grid: "#D7E8FA",
    ring: "#B5D5F5",
    empty: "#E6F0FA",
    levels: ["#E6F0FA", "#BAE6FD", "#38BDF8", "#0284C7", "#0A1F44"],
    sweep: "#06B6D4",
    sweepEdge: "#0284C7",
    lock: "#D97706",
    plane: "#0A1F44",
    edge: "#38BDF8",
    track: "#0284C7",
    frame: "#F3F8FF",
    canvasStroke: "#B9D5F2",
    panel: "#FFFFFF",
    border: "#BFD8F2",
    navy: "#0A1F44",
    text: "#0E2A5C",
    dim: "#25528F",
    cyan: "#06B6D4",
    cyanDark: "#0284C7",
    litBg: "#0A1F44",
  },
  // Scope-only luminous radar variant
  radar: {
    bg: "#F6FAFF",
    grid: "#D7E8FA",
    ring: "#B5D5F5",
    empty: "#E6F0FA",
    levels: ["#E6F0FA", "#BAE6FD", "#38BDF8", "#0284C7", "#0A1F44"],
    sweep: "#06B6D4",
    sweepEdge: "#0284C7",
    lock: "#D97706",
    plane: "#0A1F44",
    edge: "#38BDF8",
    track: "#0284C7",
  },
};

export const DEFAULT_THEME = "cockpit";

const COCKPIT_W = 960, GUTTER = 16, FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const center = (c) => [MARGIN + c.col * STEP + CELL / 2, MARGIN + c.row * STEP + CELL / 2];
const f = (n) => +n.toFixed(2);
const r = (n) => +n.toFixed(4);

// Nearest-neighbour flight route through every contributed day, smoothed with Catmull-Rom curves.
function routeSegments(cells, cols) {
  const todo = cells.filter((c) => c.level > 0).map(center);
  const midY = MARGIN + 3 * STEP + CELL / 2;
  const route = [[-40, midY]];
  while (todo.length) {
    const last = route[route.length - 1];
    let bi = 0, bd = Infinity;
    todo.forEach((p, i) => {
      const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (d < bd) { bd = d; bi = i; }
    });
    route.push(todo.splice(bi, 1)[0]);
  }
  route.push([MARGIN * 2 + cols * STEP + 40, midY]);
  const segs = [];
  for (let i = 0; i < route.length - 1; i++) {
    const p0 = route[i - 1] || route[i], p1 = route[i], p2 = route[i + 1], p3 = route[i + 2] || p2;
    segs.push({
      a: p1,
      c1: [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      c2: [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
      p: p2,
    });
  }
  return segs;
}

function samplePath(segs) {
  const pts = [{ x: segs[0].a[0], y: segs[0].a[1], s: 0 }];
  const bounds = [0];
  let s = 0, prev = segs[0].a;
  for (const g of segs) {
    for (let i = 1; i <= 24; i++) {
      const t = i / 24, u = 1 - t;
      const p = [0, 1].map((k) => u * u * u * g.a[k] + 3 * u * u * t * g.c1[k] + 3 * u * t * t * g.c2[k] + t * t * t * g.p[k]);
      s += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      pts.push({ x: p[0], y: p[1], s });
      prev = p;
    }
    bounds.push(s);
  }
  return { pts, length: s, bounds };
}

const toD = (segs) =>
  `M${segs[0].a.map(f).join(",")}` +
  segs.map((g) => `C${g.c1.map(f).join(",")} ${g.c2.map(f).join(",")} ${g.p.map(f).join(",")}`).join("");

export function buildSvg(cells, { plane = DEFAULT_PLANE, theme = DEFAULT_THEME, user = "", range = null, titles = true } = {}) {
  const craft = PLANES[plane];
  if (!craft) throw new Error(`Unknown plane "${plane}". Choose one of: ${Object.keys(PLANES).join(", ")}`);
  const T = THEMES[theme];
  if (!T) throw new Error(`Unknown theme "${theme}". Choose one of: ${Object.keys(THEMES).join(", ")}`);
  const cockpit = theme === "cockpit";
  const cols = Math.max(...cells.map((c) => c.col)) + 1;
  const W = MARGIN * 2 + cols * STEP, H = MARGIN * 2 + ROWS * STEP;
  const cx = W / 2, cy = H / 2, R = Math.hypot(cx, cy) + 4;
  const segs = routeSegments(cells, cols);
  const { pts, length, bounds } = samplePath(segs);

  const hopTime = (L) => Math.min(L, NEAR) / SLOW + Math.max(0, L - NEAR) / FAST;
  const times = [0];
  for (let i = 1; i < bounds.length; i++) times.push(times[i - 1] + hopTime(bounds[i] - bounds[i - 1]));
  const fly = times[times.length - 1], dur = fly + HOLD;
  const frac = (s) => {
    let i = 1;
    while (i < bounds.length - 1 && bounds[i] < s) i++;
    const u = (s - bounds[i - 1]) / (bounds[i] - bounds[i - 1] || 1);
    return (times[i - 1] + u * (times[i] - times[i - 1])) / dur;
  };
  const keyTimes = [...times.map((t) => r(t / dur)), 1].join(";");
  const keySplines = [...segs.map((_, i) => (bounds[i + 1] - bounds[i] > NEAR * 2 ? "0.5 0 0.5 1" : "0 0 1 1")), "0 0 1 1"].join(";");
  const timing = `keyTimes="${keyTimes}" keySplines="${keySplines}" calcMode="spline" dur="${r(dur)}s" repeatCount="indefinite"`;
  const anim = (attr, values, kt) =>
    `<animate attributeName="${attr}" values="${values}" keyTimes="${kt}" dur="${r(dur)}s" repeatCount="indefinite"/>`;

  const scale = cockpit ? (COCKPIT_W - GUTTER * 2 - 24) / W : 1;
  const scopeRx = f((cockpit ? 5 : 8) / scale);

  const passTime = (c) => {
    const [x, y] = center(c);
    let best = pts[0], bd = Infinity;
    for (const p of pts) {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) { bd = d; best = p; }
    }
    return frac(best.s);
  };

  // Light-glass navigation radar scope: coordinate grid, concentric range rings, crosshairs.
  const scope = [`<rect width="${W}" height="${H}" rx="${scopeRx}" fill="${T.bg}" stroke="${T.ring}" stroke-width="0.9"/>`];
  for (let x = MARGIN - STEP / 2 + STEP * 4; x < W; x += STEP * 4) {
    scope.push(`<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${H}" stroke="${T.grid}" stroke-width="0.6"/>`);
  }
  for (let y = MARGIN - STEP / 2; y <= H; y += STEP * 2) {
    scope.push(`<line x1="0" y1="${f(y)}" x2="${W}" y2="${f(y)}" stroke="${T.grid}" stroke-width="0.6"/>`);
  }
  for (let rr = 70; rr < R; rr += 70) {
    scope.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${rr}" fill="none" stroke="${T.ring}" stroke-width="0.85" stroke-dasharray="3 3"/>`);
  }
  scope.push(
    `<line x1="${f(cx)}" y1="0" x2="${f(cx)}" y2="${H}" stroke="${T.ring}" stroke-width="0.85"/>`,
    `<line x1="0" y1="${f(cy)}" x2="${W}" y2="${f(cy)}" stroke="${T.ring}" stroke-width="0.85"/>`
  );

  // Rotating cyan radar sweep
  const wedges = [];
  for (let i = 0; i < 18; i++) {
    const a0 = (-i * 2.5) * Math.PI / 180, a1 = (-(i + 1) * 2.5) * Math.PI / 180;
    wedges.push(`<path d="M${f(cx)},${f(cy)} L${f(cx + R * Math.cos(a0))},${f(cy + R * Math.sin(a0))} A${f(R)},${f(R)} 0 0 0 ${f(cx + R * Math.cos(a1))},${f(cy + R * Math.sin(a1))} Z" fill="${T.sweep}" opacity="${r(0.18 * (1 - i / 18))}"/>`);
  }
  const sweep = `<g>${wedges.join("")}
    <line x1="${f(cx)}" y1="${f(cy)}" x2="${f(cx + R)}" y2="${f(cy)}" stroke="${T.sweepEdge}" stroke-width="1.3" opacity="0.8"/>
    <animateTransform attributeName="transform" type="rotate" from="0 ${f(cx)} ${f(cy)}" to="360 ${f(cx)} ${f(cy)}" dur="${SWEEP}s" repeatCount="indefinite"/></g>`;

  // Contribution grid blips: lit in ice-cyan/deep-navy until aircraft locks on and clears each target
  const blips = [];
  for (const c of cells) {
    const x = MARGIN + c.col * STEP, y = MARGIN + c.row * STEP, [bx, by] = center(c);
    if (c.level === 0) {
      blips.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2.2" fill="${T.empty}"/>`);
      continue;
    }
    const col = T.levels[c.level];
    const k = passTime(c), k1 = r(Math.min(k + 0.001, 0.975)), k2 = Math.min(k + 0.004, 0.98), k3 = Math.min(k + 0.03, 0.985);
    const lockKt = `0;${r(k)};${k1};${r(k3)};1`;
    blips.push(
      `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2.2" fill="${col}"${c.level >= 3 ? ` filter="url(#glow)"` : ""}>` +
        anim("fill", `${col};${col};${T.lock};${T.empty};${T.empty};${col}`, `0;${r(k)};${r(k2)};${r(k3)};0.99;1`) +
        `</rect>`
    );
    blips.push(
      `<rect x="${f(bx - 3)}" y="${f(by - 3)}" width="6" height="6" fill="none" stroke="${T.lock}" stroke-width="1.15" opacity="0">` +
        anim("opacity", "0;0;1;0;0", lockKt) +
        anim("width", "6;6;6;16;6", lockKt) +
        anim("height", "6;6;6;16;6", lockKt) +
        anim("x", `${f(bx - 3)};${f(bx - 3)};${f(bx - 3)};${f(bx - 8)};${f(bx - 3)}`, lockKt) +
        anim("y", `${f(by - 3)};${f(by - 3)};${f(by - 3)};${f(by - 8)};${f(by - 3)}`, lockKt) +
        `</rect>`
    );
  }

  const d = toD(segs);
  const track = `<path d="${d}" fill="none" stroke="${T.track}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="2 4" mask="url(#reveal)"/>`;

  const defs = `<defs>
  <clipPath id="scope"><rect width="${W}" height="${H}" rx="${scopeRx}"/></clipPath>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <mask id="reveal"><path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="${f(length)} ${f(length)}" stroke-dashoffset="${f(length)}">
    <animate attributeName="stroke-dashoffset" values="${[...bounds.map((b) => f(length - b)), 0].join(";")}" ${timing}/></path></mask>
</defs>`;

  const body = `<g clip-path="url(#scope)">
${scope.join("\n")}
${blips.join("\n")}
${track}
${sweep}
<g opacity="0.96"><g transform="scale(${craft.scale})">${craft.draw(T)}</g>
  <animateMotion path="${d}" rotate="auto" keyPoints="${[...bounds.map((b) => r(b / length)), 1].join(";")}" ${timing}/>
</g>
</g>`;

  if (!cockpit) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Flight Path Radar: ${craft.name}">
<title>Flight Path Radar: ${craft.name}</title>
${defs}
${body}
</svg>`;
  }

  const targets = cells.filter((c) => c.level > 0).length;
  const span = range
    ? range.from.endsWith("-01-01") && range.to === `${range.from.slice(0, 4)}-12-31`
      ? range.from.slice(0, 4)
      : `${range.from} TO ${range.to}`
    : "LAST 12 MONTHS";
  return cockpitFrame(T, { defs, body, scale, W, H, user, span, craft, targets, days: cells.length, loop: Math.round(dur), titles });
}

const text = (x, y, s, { size = 11, fill, anchor = "start", weight = "", extra = "", children = "" }) =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"` +
  `${weight ? ` font-weight="${weight}"` : ""}${extra}>${esc(s)}${children}</text>`;

function cockpitFrame(T, { defs, body, scale, W, H, user, span, craft, targets, days, loop, titles }) {
  const top = titles ? 26 : 12;
  const px = GUTTER, py = titles ? 56 : GUTTER, pw = COCKPIT_W - GUTTER * 2, ph = top + H * scale + 12;
  const ay = py + ph + 10, CH = ay + 20 + GUTTER;
  const b = 10, c = (x, y, dx, dy) => `M${x + dx * b},${y}L${x},${y}L${x},${y + dy * b}`;
  const lamps = [
    ["RADAR ACTIVE", true],
    [`TGT ${targets}`, false],
    [`CRAFT ${craft.name.toUpperCase()}`, false],
    [`DAYS ${days}`, false],
    [`LOOP ${loop}S`, false],
    ["TRAJECTORY · EVOLUTION", false],
  ];
  let lx = GUTTER;
  const strip = lamps
    .map(([l, lit]) => {
      const w = l.length * 6.5 + 18;
      const g =
        `<rect x="${f(lx)}" y="${f(ay)}" width="${f(w)}" height="20" rx="4" fill="${lit ? T.litBg : T.panel}" stroke="${lit ? T.cyan : T.border}"/>` +
        text(lx + w / 2, ay + 13.5, l, {
          size: 9.5,
          anchor: "middle",
          fill: lit ? "#FFFFFF" : T.dim,
          weight: lit ? 700 : 600,
          children: lit ? `<animate attributeName="opacity" values="1;0.65;1" dur="2.4s" repeatCount="indefinite"/>` : "",
        });
      lx += w + 8;
      return g;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COCKPIT_W} ${f(CH)}" width="${COCKPIT_W}" height="${f(CH)}" font-family="${FONT}" role="img" aria-label="Flight Path Radar for ${esc(user)}">
<title>${titles && user ? `Flight Path Radar: ${esc(user)}` : "Flight Path Radar"}</title>
<rect x="1" y="1" width="${COCKPIT_W - 2}" height="${f(CH - 2)}" rx="12" fill="${T.frame}" stroke="${T.canvasStroke}" stroke-width="1.2"/>
${titles ? header(T, user, span) : ""}
<rect x="${px}" y="${py}" width="${pw}" height="${f(ph)}" rx="7" fill="${T.panel}" stroke="${T.border}"/>
<path d="${c(px, py, 1, 1)}${c(px + pw, py, -1, 1)}${c(px, py + ph, 1, -1)}${c(px + pw, py + ph, -1, -1)}" fill="none" stroke="${T.navy}" stroke-width="1.5" opacity="0.82"/>
${titles ? text(px + 12, py + 16, "FLIGHT-PATH CONTRIBUTION TRAJECTORY", { size: 10, fill: T.cyanDark, weight: 700, extra: ` letter-spacing="1.5"` }) : ""}
<g transform="translate(${px + 12} ${py + top}) scale(${r(scale)})">
${defs}
${body}
</g>
${strip}
</svg>`;
}

const header = (T, user, span) =>
  [
    text(GUTTER, 33, "FLIGHT PATH RADAR", { size: 17, fill: T.navy, weight: 800, extra: ` letter-spacing="3"` }),
    user ? text(286, 33, `CALLSIGN ${user.toUpperCase()}`, { size: 10.5, fill: T.cyanDark, weight: 700, extra: ` letter-spacing="1.6"` }) : "",
    text(COCKPIT_W - GUTTER, 33, span, { size: 13, fill: T.navy, weight: 700, anchor: "end", extra: ` letter-spacing="1.2"` }),
    `<line x1="${GUTTER}" y1="45" x2="${COCKPIT_W - GUTTER}" y2="45" stroke="${T.border}" stroke-width="1.2"/>`,
  ].join("\n");
