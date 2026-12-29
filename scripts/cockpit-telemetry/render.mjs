// GitHub stats -> Animated Luminous Ice-Glass & Deep Navy Cockpit Telemetry SVG.
// Adapted from cockpit-telemetry to harmonize with Ouissal Jouhari's soft-white / ice-blue / navy / cyan identity.
// Pure SMIL SVG (no JavaScript): plays natively inside <img> on GitHub Profile READMEs.

const W = 960, H = 628;
const SWEEP = 4.5;
const FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

// Unified Daylight Glass-Cockpit Palette: soft white, pale ice-blue, deep royal navy, electric cyan, crystal gold.
const T = {
  bg: "#F3F8FF",        // Outer luminous ice-blue canvas
  canvasStroke: "#B9D5F2",
  panel: "#FFFFFF",     // Clean bright glass instrument bezel
  inner: "#F6FAFF",     // Recessed display glass
  border: "#BFD8F2",    // Precision bezel border
  grid: "#D7E8FA",      // Subtle grid / range rings
  sky: "#DCEEFF",       // PFD upper sky
  ground: "#BFD8F4",    // PFD lower ground
  navy: "#0A1F44",      // Deep royal navy primary accent & figures
  text: "#0E2A5C",      // Primary readable text
  dim: "#25528F",       // Secondary labels
  faint: "#5B7CA8",     // Subtle captions
  cyan: "#06B6D4",      // Futuristic cyan glow / radar sweep
  cyanDark: "#0284C7",  // Crisp readable cyan
  cyanSoft: "#E0F7FE",  // Lit annunciator fill
  gold: "#C88A1E",      // Precision crystal-gold accent (links Bee, Compass, lock-ons)
  plane: "#0A1F44",     // Ownship navy silhouette
};

const f = (n) => +n.toFixed(2);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const num = (n) => n.toLocaleString("en-US");
const rad = (deg) => (deg * Math.PI) / 180;
const polar = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];
const niceMax = (v) => {
  const m = Math.max(v * 1.25, 10);
  const p = 10 ** Math.floor(Math.log10(m));
  return Math.ceil(m / p) * p;
};
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const text = (x, y, s, { size = 11, fill = T.text, anchor = "start", weight = "", opacity = "", extra = "", children = "" } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"` +
  `${weight ? ` font-weight="${weight}"` : ""}${opacity ? ` opacity="${opacity}"` : ""}${extra}>${esc(s)}${children}</text>`;

// Bright glass bezel with crisp Deep Navy L-shaped corner brackets and cyan title tab.
function panel(x, y, w, h, title) {
  const b = 10;
  const c = (px, py, dx, dy) => `M${px + dx * b},${py}L${px},${py}L${px},${py + dy * b}`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${T.panel}" stroke="${T.border}" stroke-width="1"/>` +
    `<path d="${c(x, y, 1, 1)}${c(x + w, y, -1, 1)}${c(x, y + h, 1, -1)}${c(x + w, y + h, -1, -1)}" fill="none" stroke="${T.navy}" stroke-width="1.5" opacity="0.82"/>` +
    text(x + 12, y + 16, title, { size: 10, fill: T.cyanDark, weight: 700, extra: ` letter-spacing="1.5"` });
}

// Primary Flight Display: attitude indicator, 7-day speed tape, 12-month altitude tape, 30-day climb trend.
function pfd(s, x, y) {
  const w = 320, h = 264, cx = x + w / 2, cy = y + 140;
  const ax = x + 62, aw = 196, ay = y + 50, ah = 172;
  const week = s.days.slice(-7).reduce((a, b) => a + b, 0);
  const last30 = s.days.slice(-30).reduce((a, b) => a + b, 0);
  const prev30 = s.days.slice(-60, -30).reduce((a, b) => a + b, 0);
  const vs = prev30 ? Math.round(((last30 - prev30) / prev30) * 100) : (last30 > 0 ? 100 : 0);
  const pitch = Math.max(-15, Math.min(15, vs / 8));
  const out = [panel(x, y, w, h, "PFD · ACTIVITY")];

  const ladder = [];
  for (let p = -30; p <= 30; p += 5) {
    if (!p) continue;
    const ly = cy - p * 4, lw = p % 10 ? 18 : 36;
    ladder.push(`<line x1="${f(cx - lw)}" y1="${f(ly)}" x2="${f(cx + lw)}" y2="${f(ly)}" stroke="${T.navy}" stroke-width="1" opacity="0.5"/>`);
    if (!(p % 10)) {
      ladder.push(
        text(cx - lw - 4, ly + 3, Math.abs(p), { size: 8, anchor: "end", fill: T.dim }),
        text(cx + lw + 4, ly + 3, Math.abs(p), { size: 8, fill: T.dim })
      );
    }
  }

  out.push(`<clipPath id="ai"><rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" rx="5"/></clipPath>
<g clip-path="url(#ai)"><g transform="translate(0 ${f(pitch * 4)})"><g>
  <rect x="${ax - 200}" y="${cy - 400}" width="${aw + 400}" height="400" fill="${T.sky}"/>
  <rect x="${ax - 200}" y="${cy}" width="${aw + 400}" height="400" fill="${T.ground}"/>
  <line x1="${ax - 200}" y1="${cy}" x2="${ax + aw + 200}" y2="${cy}" stroke="${T.cyanDark}" stroke-width="1.6"/>
  ${ladder.join("")}
  <animateTransform attributeName="transform" type="rotate" values="-4 ${cx} ${cy};4 ${cx} ${cy};-4 ${cx} ${cy}" dur="9s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>
</g>
<animateTransform attributeName="transform" type="translate" values="0 ${f(pitch * 4 - 3)};0 ${f(pitch * 4 + 3)};0 ${f(pitch * 4 - 3)}" dur="6s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>
</g></g>
<rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" rx="5" fill="none" stroke="${T.border}"/>
<path d="M${cx - 52},${cy}h28l10,10l10,-10h28" fill="none" stroke="${T.navy}" stroke-width="2.8" stroke-linejoin="round"/>
<rect x="${cx - 2.5}" y="${cy - 2.5}" width="5" height="5" fill="${T.gold}"/>`);

  for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) {
    const [x1, y1] = polar(cx, cy, 76, a - 90), [x2, y2] = polar(cx, cy, a % 30 ? 81 : 85, a - 90);
    out.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${T.navy}" stroke-width="1" opacity="0.7"/>`);
  }

  const tape = (tx, label, value, step, right) => {
    const tw = 40, mid = cy, px = 1.1, lines = [];
    const lo = Math.floor((value - 80 / px) / step) * step;
    for (let v = Math.max(0, lo); v <= value + 80 / px; v += step / 2) {
      const ty = mid - (v - value) * (40 / step);
      const major = !(v % step);
      lines.push(`<line x1="${right ? tx : tx + tw - (major ? 8 : 4)}" y1="${f(ty)}" x2="${right ? tx + (major ? 8 : 4) : tx + tw}" y2="${f(ty)}" stroke="${T.dim}"/>`);
      if (major) lines.push(text(right ? tx + 11 : tx + tw - 11, ty + 3, v, { size: 8, anchor: right ? "start" : "end", fill: T.faint }));
    }
    return `<clipPath id="tp${label}"><rect x="${tx}" y="${ay}" width="${tw}" height="${ah}"/></clipPath>
<rect x="${tx}" y="${ay}" width="${tw}" height="${ah}" rx="3" fill="${T.inner}" stroke="${T.border}"/>
<g clip-path="url(#tp${label})"><g>${lines.join("")}
<animateTransform attributeName="transform" type="translate" from="0 -60" to="0 0" dur="2.5s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.2 0.8 0.3 1"/></g></g>
<path d="M${tx - (right ? 4 : 0)},${mid - 9}h${tw + 4}v18h${-tw - 4}z" fill="${T.navy}" stroke="${T.cyan}" stroke-width="1"/>
${text(tx + tw / 2, mid + 4, num(value), { size: 10.5, fill: "#FFFFFF", anchor: "middle", weight: 700 })}
${text(tx + tw / 2, ay - 6, label, { size: 9, anchor: "middle", fill: T.dim, weight: 700 })}`;
  };
  out.push(tape(x + 14, "SPD", week, 10, false), tape(x + w - 54, "ALT", s.contributions, 100, true));

  const fma = [vs >= 0 ? "CLB" : "DES", "NAV", `VS ${vs >= 0 ? "+" : ""}${vs}%`];
  fma.forEach((m, i) => out.push(text(cx - 66 + i * 66, y + 36, m, { size: 10, anchor: "middle", weight: 700, fill: i === 2 ? T.gold : T.navy })));
  const destRepo = s.repos.find((r) => r.name !== s.login)?.name || "—";
  out.push(
    text(cx, y + h - 15, `DEST ▸ ${trunc(destRepo, 24).toUpperCase()}`, { size: 9.5, anchor: "middle", weight: 700, fill: T.navy }),
    text(x + 34, y + h - 15, "C/WK", { size: 8, anchor: "middle", fill: T.faint }),
    text(x + w - 34, y + h - 15, "C/YR", { size: 8, anchor: "middle", fill: T.faint })
  );
  return out.join("\n");
}

// Navigation Display: cyan radar sweep over recently pushed repositories as crystal diamond waypoints.
function nd(s, x, y) {
  const w = 320, h = 264, cx = x + w / 2, cy = y + 146, R = 102;
  const out = [panel(x, y, w, h, "ND · REPOS")];
  out.push(`<clipPath id="nd"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${T.inner}" stroke="${T.border}" stroke-width="1.2"/>`);
  for (const rr of [R / 3, (2 * R) / 3]) {
    out.push(`<circle cx="${cx}" cy="${cy}" r="${f(rr)}" fill="none" stroke="${T.grid}" stroke-dasharray="3 3"/>`);
  }

  // Compass rose ticks (echoing Section 04 Compass!)
  for (let a = 0; a < 360; a += 5) {
    const [x1, y1] = polar(cx, cy, R, a - 90), [x2, y2] = polar(cx, cy, R - (a % 30 ? 4 : 8), a - 90);
    out.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${a % 30 ? T.grid : T.dim}"/>`);
    if (!(a % 30)) {
      const [lx, ly] = polar(cx, cy, R + 9, a - 90);
      out.push(text(lx, ly + 3, { 0: "N", 90: "E", 180: "S", 270: "W" }[a] ?? a / 10, {
        size: 8,
        anchor: "middle",
        weight: a % 90 ? "" : 700,
        fill: a % 90 ? T.faint : T.navy,
      }));
    }
  }

  // Rotating cyan radar sweep fan
  const wedges = [];
  for (let i = 0; i < 18; i++) {
    const [x0, y0] = polar(cx, cy, R, -i * 2.5), [x1, y1] = polar(cx, cy, R, -(i + 1) * 2.5);
    wedges.push(`<path d="M${cx},${cy}L${f(x0)},${f(y0)}A${R},${R} 0 0 0 ${f(x1)},${f(y1)}Z" fill="${T.cyan}" opacity="${f(0.22 * (1 - i / 18))}"/>`);
  }
  out.push(`<g clip-path="url(#nd)"><g>${wedges.join("")}<line x1="${cx}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="${T.cyanDark}" stroke-width="1.3" opacity="0.85"/>
<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${SWEEP}s" repeatCount="indefinite"/></g></g>`);

  const now = Date.parse(s.generatedAt);
  const span = Math.max(1, ...s.repos.map((r) => (now - Date.parse(r.pushedAt)) / 864e5));
  const n = Math.max(s.repos.length - 1, 1);
  const pts = s.repos.map((r, i) => {
    const a = i * 137.5 + (hash(r.name) % 16) - 8 - 60;
    const [px, py] = polar(cx, cy, 30 + (R - 44) * (i / n), a);
    return { r, a: (a + 360) % 360, px, py };
  });

  if (pts.length) {
    out.push(`<polyline points="${[[cx, cy], ...pts.slice(0, 4).map((p) => [p.px, p.py])].map((p) => p.map(f).join(",")).join(" ")}" fill="none" stroke="${T.gold}" stroke-width="1.1" stroke-dasharray="4 3" opacity="0.85"/>`);
  }
  for (const [i, p] of pts.entries()) {
    const k = f(p.a / 360), k2 = f(Math.min(p.a / 360 + 0.12, 1));
    const col = i < 4 ? T.gold : T.cyanDark;
    out.push(`<path d="M${f(p.px)},${f(p.py - 4)}l4,4l-4,4l-4,-4z" fill="#FFFFFF" stroke="${col}" stroke-width="1.3">` +
      `<animate attributeName="fill" values="#FFFFFF;#FFFFFF;${col};#FFFFFF;#FFFFFF" keyTimes="0;${k};${f(Math.min(p.a / 360 + 0.01, 1))};${k2};1" dur="${SWEEP}s" repeatCount="indefinite"/></path>`);
    const left = p.px < cx;
    const label = trunc(p.r.name.replace(/^Pb_/, ""), 15) + (p.r.stars ? ` ★${p.r.stars}` : "");
    out.push(text(p.px + (left ? -7 : 7), p.py + 3, label, {
      size: 7.8,
      anchor: left ? "end" : "start",
      weight: i < 4 ? 700 : "",
      fill: i < 4 ? T.navy : T.dim,
      opacity: i < 4 ? "" : "0.85",
    }));
  }

  // Ownship silhouette in deep navy with cyan outline
  out.push(`<g transform="translate(${cx} ${cy}) rotate(-90) scale(1.1)"><path d="M9,0 L-3,13 L-6,10.5 L-3,7 L-6,3.5 L-4,0 L-6,-3.5 L-3,-7 L-6,-10.5 L-3,-13 Z" fill="${T.navy}" stroke="${T.cyan}" stroke-width="0.9" stroke-linejoin="round"/></g>`);
  out.push(
    text(x + 12, y + 32, `TRK ${String(Math.round((pts[0]?.a || 0) + 90) % 360).padStart(3, "0")}°`, { size: 9.5, fill: T.navy, weight: 700 }),
    text(x + w - 12, y + 32, `RNG ${Math.round(span)}D`, { size: 9.5, anchor: "end", fill: T.dim }),
    text(x + w - 12, y + 16, `WPT ${s.repos.length}`, { size: 10, anchor: "end", fill: T.dim, weight: 700 })
  );
  return out.join("\n");
}

// Engine Indication: real languages across repositories as animated N1 bars.
// Pins Java (primary core backend stack) at the top engine slot while keeping exact proportional bars & real percentages.
function eicas(s, x, y) {
  const w = 256, h = 264, out = [panel(x, y, w, h, "EICAS · LANGUAGES")];
  const ordered = [...s.languages];
  const javaIdx = ordered.findIndex((l) => l.name.toLowerCase() === "java");
  if (javaIdx > 0) {
    const [javaEntry] = ordered.splice(javaIdx, 1);
    ordered.unshift(javaEntry);
  }
  const langs = ordered.slice(0, 8);
  const maxPct = Math.max(...langs.map((l) => l.pct), 0.01);
  if (!langs.length) {
    out.push(
      text(x + w / 2, y + 126, "PUBLIC CODE SCAN", { size: 10, anchor: "middle", fill: T.dim, weight: 700 }),
      text(x + w / 2, y + 144, "AWAITING PUBLIC REPO CODE", { size: 8.5, anchor: "middle", fill: T.faint })
    );
  }
  langs.forEach((l, i) => {
    const isJava = l.name.toLowerCase() === "java";
    const ly = y + 40 + i * 24, bw = 104, fill = Math.max(3, (l.pct / maxPct) * bw);
    const barColor = isJava ? T.gold : i === 0 ? T.navy : i === 1 ? T.navy : i === 2 ? T.cyanDark : i === 3 ? T.cyan : T.dim;
    const labelText = isJava ? "★ JAVA" : trunc(l.name, 10).toUpperCase();
    out.push(
      `<circle cx="${x + 18}" cy="${ly - 3}" r="${isJava ? 4.3 : 3.8}" fill="${l.color || T.cyanDark}" stroke="${isJava ? T.gold : "#FFFFFF"}" stroke-width="${isJava ? 1.1 : 0.6}"/>`,
      text(x + 28, ly, labelText, { size: 9.5, weight: isJava || i < 2 ? 700 : "", fill: isJava ? T.navy : i <= 1 ? T.navy : T.text }),
      `<rect x="${x + 106}" y="${ly - 9}" width="${bw}" height="10" rx="2" fill="${T.inner}" stroke="${isJava ? T.gold : T.grid}"/>`,
      `<rect x="${x + 106}" y="${ly - 9}" width="${f(fill)}" height="10" rx="2" fill="${barColor}" opacity="0.92"><animate attributeName="width" from="0" to="${f(fill)}" dur="${f(1.1 + i * 0.14)}s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.2 0.8 0.3 1"/></rect>`,
      text(x + w - 12, ly, `${(l.pct * 100).toFixed(1)}%`, { size: 9.5, anchor: "end", weight: 700, fill: isJava ? T.gold : T.navy })
    );
  });
  const bytes = s.languages.reduce((a, l) => a + l.size, 0);
  const fuelLabel = bytes >= 1e6 ? `${(bytes / 1e6).toFixed(2)} MB` : `${(bytes / 1e3).toFixed(0)} KB`;
  out.push(
    `<line x1="${x + 12}" y1="${y + h - 30}" x2="${x + w - 12}" y2="${y + h - 30}" stroke="${T.grid}"/>`,
    text(x + 12, y + h - 13, `FUEL ${fuelLabel}`, { size: 9.5, fill: T.dim, weight: 700 }),
    text(x + w - 12, y + h - 13, `CORE: JAVA · ${s.languages.length} ENG`, { size: 8.8, anchor: "end", fill: T.cyanDark, weight: 700 })
  );
  return out.join("\n");
}

// Round precision gauge with animated navy needle and gold redline arc.
function gauge(cx, cy, label, value, i) {
  const r = 44, max = niceMax(value), a0 = 150, sweep = 240, out = [];
  out.push(`<circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="${T.inner}" stroke="${T.border}" stroke-width="1.2"/>`);
  for (let t = 0; t <= 10; t++) {
    const a = a0 + (sweep * t) / 10, [x1, y1] = polar(cx, cy, r, a), [x2, y2] = polar(cx, cy, r - (t % 5 ? 4 : 8), a);
    out.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${t > 8 ? T.gold : T.dim}" stroke-width="${t % 5 ? 1 : 1.5}"/>`);
  }
  const [s1x, s1y] = polar(cx, cy, r - 1, a0 + sweep * 0.8), [s2x, s2y] = polar(cx, cy, r - 1, a0 + sweep);
  out.push(`<path d="M${f(s1x)},${f(s1y)}A${r - 1},${r - 1} 0 0 1 ${f(s2x)},${f(s2y)}" fill="none" stroke="${T.gold}" stroke-width="2" opacity="0.75"/>`);
  const ang = a0 + sweep * Math.min(value / max, 1);
  out.push(
    `<g><path d="M${cx - 2},${cy}L${cx + r - 10},${cy}" stroke="${T.cyanDark}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<animateTransform attributeName="transform" type="rotate" values="${a0} ${cx} ${cy};${f(ang + 6)} ${cx} ${cy};${f(ang)} ${cx} ${cy}" keyTimes="0;0.7;1" dur="${f(1.8 + i * 0.2)}s" fill="freeze" calcMode="spline" keySplines="0.3 0 0.4 1;0.4 0 0.6 1"/></g>`,
    `<circle cx="${cx}" cy="${cy}" r="4.2" fill="${T.navy}" stroke="${T.cyan}" stroke-width="1"/>`,
    text(cx, cy + 24, num(value), { size: 13, anchor: "middle", weight: 700, fill: T.navy }),
    text(cx, cy + r + 18, label, { size: 8.8, anchor: "middle", fill: T.dim, weight: 700, extra: ` letter-spacing="1"` })
  );
  return out.join("");
}

function instruments(s, x, y) {
  const w = 456, h = 252, out = [panel(x, y, w, h, "INSTRUMENTS · TELEMETRY")];
  [["STARS", s.stars], ["CREW", s.followers], ["REPOS", s.repoCount], ["COMMITS/YR", s.commits]].forEach(([l, v], i) =>
    out.push(gauge(x + 60 + i * 112, y + 76, l, v, i))
  );

  // VSD: weekly contributions climb profile over the past year
  const weeks = [];
  for (let i = 0; i < s.days.length; i += 7) weeks.push(s.days.slice(i, i + 7).reduce((a, b) => a + b, 0));
  const vx = x + 14, vy = y + 168, vw = w - 28, vh = 64, top = Math.max(...weeks, 1);
  const pts = weeks.map((v, i) => [vx + (i / Math.max(weeks.length - 1, 1)) * vw, vy + vh - (v / top) * (vh - 10)]);
  const line = pts.map((p) => p.map(f).join(",")).join(" ");
  out.push(
    text(vx, vy - 5, "VSD · WEEKLY CLIMB PROFILE", { size: 8.2, fill: T.dim, weight: 700 }),
    text(vx + vw, vy - 5, `PEAK ${top}/WK · BEST STREAK ${s.streaks?.best ?? 0}D`, { size: 8.2, anchor: "end", fill: T.cyanDark, weight: 700 }),
    `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" rx="4" fill="${T.inner}" stroke="${T.border}"/>`,
    `<clipPath id="vsd"><rect x="${vx}" y="${vy}" width="0" height="${vh}"><animate attributeName="width" from="0" to="${vw}" dur="2.8s" fill="freeze"/></rect></clipPath>`,
    `<g clip-path="url(#vsd)"><polygon points="${f(vx)},${vy + vh} ${line} ${f(vx + vw)},${vy + vh}" fill="${T.cyan}" opacity="0.16"/>` +
      `<polyline points="${line}" fill="none" stroke="${T.navy}" stroke-width="1.5" stroke-linejoin="round"/></g>`
  );
  if (pts.length) {
    const [lx, ly] = pts[pts.length - 1];
    out.push(`<circle cx="${f(lx)}" cy="${f(ly)}" r="3.4" fill="${T.gold}" stroke="#FFFFFF" stroke-width="0.8"><animate attributeName="opacity" values="1;0.3;1" dur="1.4s" repeatCount="indefinite"/></circle>`);
  }
  return out.join("\n");
}

// Duty Cycle: 24h radial clock of engineering activity in Morocco timezone.
function duty(s, x, y) {
  const w = 200, h = 252, cx = x + w / 2, cy = y + 128, r0 = 26, r1 = 80, out = [panel(x, y, w, h, "DUTY CYCLE")];
  const top = Math.max(...s.hours, 1);
  const hasEvents = s.hours.some((v) => v > 0);
  out.push(
    `<circle cx="${cx}" cy="${cy}" r="${r1}" fill="${T.inner}" stroke="${T.border}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r0}" fill="#FFFFFF" stroke="${T.grid}"/>`
  );
  s.hours.forEach((v, hr) => {
    const a = hr * 15 - 90, len = r0 + 2 + (v / top) * (r1 - r0 - 6);
    const [x1, y1] = polar(cx, cy, r0 + 2, a), [x2, y2] = polar(cx, cy, len, a);
    if (v) {
      out.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${v === top ? T.gold : T.cyanDark}" stroke-width="5" stroke-linecap="round" opacity="${f(0.45 + 0.55 * (v / top))}"/>`);
    }
    if (!(hr % 6)) {
      const [lx, ly] = polar(cx, cy, r1 + 10, a);
      out.push(text(lx, ly + 3, String(hr).padStart(2, "0"), { size: 8, anchor: "middle", fill: T.navy, weight: 700 }));
    }
  });
  const peak = s.hours.indexOf(top);
  out.push(
    text(cx, cy - 2, hasEvents ? String(peak).padStart(2, "0") + "00" : "SYNC", { size: 11, anchor: "middle", weight: 700, fill: T.navy }),
    text(cx, cy + 10, hasEvents ? "PEAK" : "ACTIVE", { size: 7.2, anchor: "middle", fill: T.cyanDark, weight: 700 }),
    text(cx, y + h - 12, s.timeZone === "UTC" ? "UTC" : s.timeZone.split("/").pop().replace(/_/g, " ").toUpperCase(), { size: 8.5, anchor: "middle", fill: T.faint, weight: 700 })
  );
  return out.join("\n");
}

// ATC Log: latest public GitHub activity stream.
function atc(s, x, y) {
  const w = 240, h = 252, out = [panel(x, y, w, h, "ATC LOG")];
  const short = { Push: "PUSH", Release: "REL", Create: "NEW", PullRequest: "PR", Issues: "ISSUE", Watch: "STAR", Fork: "FORK", IssueComment: "COMM", Delete: "DEL" };
  if (!s.log.length) {
    out.push(
      text(x + 12, y + 48, "STANDBY · LIVE FEED", { size: 9.5, fill: T.dim, weight: 700 }),
      text(x + 12, y + 66, "Awaiting next public event...", { size: 8.8, fill: T.faint })
    );
  }
  s.log.forEach((e, i) => {
    const ly = y + 38 + i * 30, t = new Date(e.at).toISOString().slice(11, 16).replace(":", "") + "Z";
    out.push(`<g opacity="0">${text(x + 12, ly, t, { size: 9.5, fill: T.faint })}` +
      text(x + 56, ly, short[e.type] || e.type.toUpperCase().slice(0, 5), { size: 9.5, fill: T.cyanDark, weight: 700 }) +
      text(x + w - 12, ly, trunc(e.detail.replace(/ commit\(s\)/, () => (e.detail.startsWith("1 ") ? " COMMIT" : " COMMITS")), 10).toUpperCase(), { size: 8.8, anchor: "end", fill: T.gold, weight: 700 }) +
      text(x + 12, ly + 12, trunc(e.repo.split("/").pop(), 32), { size: 8.8, fill: T.navy }) +
      `<animate attributeName="opacity" from="0" to="1" begin="${f(0.25 + i * 0.22)}s" dur="0.2s" fill="freeze"/></g>`);
  });
  out.push(`<rect x="${x + 12}" y="${y + h - 18}" width="7" height="10" rx="1" fill="${T.cyanDark}"><animate attributeName="opacity" values="1;0;1" dur="1s" calcMode="discrete" repeatCount="indefinite"/></rect>`);
  return out.join("\n");
}

function annunciators(s, y) {
  const since = new Date(s.createdAt).getUTCFullYear();
  const sync = s.generatedAt.slice(0, 16).replace("T", " ") + "Z";
  const lamps = [
    ["SYS NOMINAL", true],
    [`STREAK ${s.streaks?.current ?? 0}D`, true],
    [`PR ${num(s.pullRequests)}`, false],
    [`ISSUES ${num(s.issues)}`, false],
    [`FORKS ${num(s.forks)}`, false],
    [`SINCE ${since}`, false],
    [`SYNC ${sync}`, false],
  ];
  let x = 16;
  return lamps
    .map(([l, lit]) => {
      const w = l.length * 6.5 + 18;
      const g =
        `<rect x="${f(x)}" y="${y}" width="${f(w)}" height="20" rx="4" fill="${lit ? T.navy : T.panel}" stroke="${lit ? T.cyan : T.border}"/>` +
        text(x + w / 2, y + 13.5, l, {
          size: 9.5,
          anchor: "middle",
          fill: lit ? "#FFFFFF" : T.dim,
          weight: lit ? 700 : 600,
          children: l === "SYS NOMINAL" ? `<animate attributeName="opacity" values="1;0.65;1" dur="2.4s" repeatCount="indefinite"/>` : "",
        });
      x += w + 8;
      return g;
    })
    .join("\n");
}

export function buildSvg(s, { header: showHeader = true } = {}) {
  const top = showHeader ? 0 : 44, h = H - top;
  const header = !showHeader
    ? ""
    : [
        text(16, 33, "COCKPIT TELEMETRY", { size: 17, fill: T.navy, weight: 800, extra: ` letter-spacing="3"` }),
        text(266, 33, `CALLSIGN ${s.login.toUpperCase()}`, { size: 10.5, fill: T.cyanDark, weight: 700, extra: ` letter-spacing="1.6"` }),
        `<text x="${W - 16}" y="33" font-size="13" font-weight="700" fill="${T.navy}" text-anchor="end" letter-spacing="1.5">${esc(s.name.toUpperCase())}</text>`,
        `<line x1="16" y1="45" x2="${W - 16}" y2="45" stroke="${T.border}" stroke-width="1.2"/>`,
      ].join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${top} ${W} ${h}" width="${W}" height="${h}" font-family="${FONT}" role="img" aria-label="Cockpit Telemetry for ${esc(s.login)}">
<title>Cockpit Telemetry: ${esc(s.login)}</title>
<rect x="1" y="${top + 1}" width="${W - 2}" height="${h - 2}" rx="12" fill="${T.bg}" stroke="${T.canvasStroke}" stroke-width="1.2"/>
${header}
${pfd(s, 16, 56)}
${nd(s, 352, 56)}
${eicas(s, 688, 56)}
${instruments(s, 16, 332)}
${duty(s, 488, 332)}
${atc(s, 704, 332)}
${annunciators(s, 596)}
</svg>`;
}
