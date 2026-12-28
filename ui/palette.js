"use strict";
// As paletas prontas e o baralhar. É igual na interface e no comando.
globalThis.Palette = (() => {
  // accent, spark, bg, tint, ink
  const PALETTES = [["#0f766e", "#f59e0b", "#f4f8f7", "#dcebe8", "#14302d"], ["#1d4ed8", "#f97316", "#f6f8fd", "#dfe7fb", "#152238"], ["#be185d", "#0ea5a4", "#fdf5f8", "#f8dfe9", "#3a1526"], ["#6d28d9", "#fbbf24", "#f8f6fd", "#e7defa", "#24163f"], ["#15803d", "#eab308", "#f5faf3", "#dceeda", "#17301d"], ["#b91c1c", "#1e3a5f", "#fbf7f7", "#f3dedd", "#2b1717"],
    ["#0369a1", "#f43f5e", "#e8f4fb", "#cfe7f5", "#0f2b3d"], ["#111827", "#facc15", "#ffffff", "#eef0f3", "#111827"], ["#7c2d12", "#65a30d", "#f8efe2", "#ecdcc4", "#33190d"], ["#4338ca", "#fb7185", "#ffe9d6", "#ffd7b8", "#241c52"]];
  const KEYS = ["accent", "spark", "bg", "tint", "ink"], pack = list => Object.fromEntries(KEYS.map((k, i) => [k, list[i]]));
  /** Uma cor a partir de luz, força e tom (OKLCH). Baixa a força até caber no ecrã. */
  function oklch(l, c, h) {
    for (; ; c -= 0.01) {
      const a = Math.max(0, c) * Math.cos(h * Math.PI / 180), b = Math.max(0, c) * Math.sin(h * Math.PI / 180), [x, y, z] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map(v => v ** 3);
      const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
      if (c <= 0 || rgb.every(v => v >= -0.001 && v <= 1.001)) return "#" + rgb.map(v => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))).toString(16).padStart(2, "0")).join("");
    }
  }
  const between = (a, b) => a + Math.random() * (b - a), any = list => list[Math.floor(Math.random() * list.length)];
  /** Cores ao acaso que ficam bem juntas. Salta os tons entre o mostarda e o caqui, que em escuro ficam sujos: { accent, spark, bg, tint, ink, dark }. O que estiver em keep não muda. */
  function shuffle(keep = {}) {
    const spin = between(0, 305), hue = spin > 70 ? spin + 55 : spin, other = hue + any([150, 180, 210, 120, -120, 60, -60]), base = any([hue, hue, other]), strength = any([0.006, 0.014, 0.03, 0.075]);
    const day = { accent: oklch(between(0.42, 0.56), between(0.12, 0.22), hue), spark: oklch(between(0.72, 0.84), between(0.12, 0.18), other), bg: oklch(strength > 0.05 ? 0.92 : 0.975, strength, base), tint: oklch(strength > 0.05 ? 0.86 : 0.93, strength + 0.025, base), ink: oklch(0.24, 0.045, hue) };
    const night = { accent: oklch(0.8, 0.13, hue), spark: day.spark, bg: oklch(0.2, 0.035, base), tint: oklch(0.27, 0.045, base), ink: oklch(0.95, 0.012, base) };
    return { ...day, ...Object.fromEntries(Object.entries(keep).filter(([k]) => k !== "dark")), dark: { ...night, ...keep.dark } };
  }
  return { PALETTES, KEYS, pack, shuffle };
})();
