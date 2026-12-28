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
  // ---------- cores de uma imagem ----------
  function lab(r, g, b) {
    const [x, y, z] = [r, g, b].map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), [l, m, s] = [0.4122214708 * x + 0.5363325363 * y + 0.0514459929 * z, 0.2119034982 * x + 0.6806995451 * y + 0.1073969566 * z, 0.0883024619 * x + 0.2817188376 * y + 0.6299787005 * z].map(Math.cbrt);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  const hexToLab = hex => lab(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))), apart = (a, b) => Math.hypot((a[0] - b[0]) * 0.8, (a[1] - b[1]) * 2, (a[2] - b[2]) * 2), force = c => Math.hypot(c[1], c[2]);
  /** As cores que mais se notam numa imagem: [{ color, share }], das mais presentes para as menos. pixels é r, g, b, a seguidos. */
  function extract(pixels, most = 8) {
    const boxes = new Map(), step = Math.max(1, Math.floor(pixels.length / 4 / 60000)) * 4;
    let total = 0;
    for (let i = 0; i < pixels.length; i += step) {
      if (pixels[i + 3] < 128) continue;
      const key = pixels[i] >> 4 << 8 | pixels[i + 1] >> 4 << 4 | pixels[i + 2] >> 4, box = boxes.get(key) ?? [0, 0, 0, 0];
      box[0] += pixels[i]; box[1] += pixels[i + 1]; box[2] += pixels[i + 2]; box[3]++; boxes.set(key, box); total++;
    }
    const groups = [], all = [...boxes.values()].map(([r, g, b, n]) => ({ rgb: [r / n, g / n, b / n], n, at: lab(r / n, g / n, b / n) }));
    // uma cor viva nota-se mesmo quando ocupa pouco
    for (const c of all.sort((a, b) => b.n * (0.15 + force(b.at) * 6) - a.n * (0.15 + force(a.at) * 6))) { const near = groups.find(g => apart(g.at, c.at) < 0.16); if (near) near.n += c.n; else if (groups.length < most * 2) groups.push({ ...c }); }
    return groups.filter(g => g.n > total * 0.004).slice(0, most).sort((a, b) => b.n - a.n).map(g => ({ color: "#" + g.rgb.map(v => Math.round(v).toString(16).padStart(2, "0")).join(""), share: g.n / total }));
  }
  /** Onde cada cor fica melhor: { accent, spark, bg, tint, ink }. Clareia ou escurece só o que é preciso. */
  function arrange(colors) {
    const list = colors.map(c => ({ ...c, at: hexToLab(c.color) })), hue = c => Math.atan2(c.at[2], c.at[1]) * 180 / Math.PI, vivid = [...list].sort((a, b) => force(b.at) * (0.3 + Math.sqrt(b.share)) - force(a.at) * (0.3 + Math.sqrt(a.share)));
    const main = (force(vivid[0].at) < 0.03 ? [...list].sort((a, b) => a.at[0] - b.at[0]) : vivid.filter(c => c.at[0] < 0.93))[0] ?? list[0], second = vivid.filter(c => c !== main && apart(c.at, main.at) > 0.2 && force(c.at) > 0.03).sort((a, b) => apart(b.at, main.at) - apart(a.at, main.at))[0], light = [...list].filter(c => c.at[0] > 0.8).sort((a, b) => b.share - a.share)[0], dark = [...list].filter(c => c.at[0] < 0.42).sort((a, b) => a.at[0] - b.at[0])[0], base = light ?? main;
    return { accent: main.color, ...(second && { spark: second.color }), bg: light && light.at[0] > 0.9 ? light.color : oklch(0.965, Math.min(0.02, force(base.at)), hue(base)), tint: oklch(0.9, Math.min(0.05, force(base.at) < 0.01 && force(main.at) < 0.03 ? 0 : force(base.at) + 0.015), hue(light && force(light.at) > 0.02 ? light : main)), ink: dark && dark.at[0] < 0.35 ? dark.color : oklch(0.25, Math.min(0.05, force(main.at)), hue(main)) };
  }
  return { PALETTES, KEYS, pack, shuffle, extract, arrange };
})();
