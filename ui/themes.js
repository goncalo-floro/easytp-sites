"use strict";
// As cores: paletas prontas, baralhar, e os temas que a pessoa guarda.
const Themes = (() => {
  const { PALETTES, KEYS, pack, shuffle } = Palette;
  const COLOR_NAMES = () => ({ accent: L("Principal", "Main"), spark: L("Segunda", "Second"), bg: L("Fundo", "Background"), tint: L("Fundo suave", "Soft background"), ink: L("Texto", "Text") });
  const swatches = colors => el("i", { className: "swatches" }, KEYS.map(k => { const s = el("b"); s.style.background = colors[k]; return s; }));

  /** Os campos de cor. style é onde se escreve; locked, as que não mudam ao baralhar. */
  function colorFields(style, site, night, locked, change) {
    const now = Core.colors(night ? Core.styleOf(site).dark : Core.styleOf(site)), raw = night ? Core.styleOf(site).dark : Core.styleOf(site), names = COLOR_NAMES();
    return el("div", { className: "colors" }, KEYS.map(key => {
      const id = night ? `dark.${key}` : key, input = el("input", { type: "color", value: raw[key] ?? now[key], "aria-label": names[key] }), code = el("input", { type: "text", value: input.value, maxLength: 7, spellcheck: false, "aria-label": `${names[key]}, ${L("código", "code")}` });
      const set = value => { if (night) (style.dark ??= {})[key] = value; else style[key] = value; change(false); };
      input.addEventListener("input", () => { code.value = input.value; set(input.value); }); input.addEventListener("change", () => change(true));
      code.addEventListener("input", () => { const v = `#${code.value.replace(/^#/, "")}`.toLowerCase(), full = /^#[0-9a-f]{3}$/.test(v) ? `#${[...v.slice(1)].map(x => x + x).join("")}` : v; if (/^#[0-9a-f]{6}$/.test(full)) { input.value = full; set(full); } });
      return el("div", { className: "color" }, input, el("span", {}, names[key]), code, button(locked.has(id) ? "🔒" : "🔓", () => { locked.has(id) ? locked.delete(id) : locked.add(id); change(true); }, "plain small", { "aria-pressed": undefined, title: locked.has(id) ? L("Presa: não muda ao baralhar", "Locked: doesn't change when shuffling") : L("Prender esta cor", "Lock this color"), "aria-label": `${L("Prender esta cor", "Lock this color")}: ${names[key]}${locked.has(id) ? " ✓" : ""}` }));
    }));
  }
  /** As cores de uma imagem: escolhe-se qual vai para cada sítio, ou nenhuma. */
  async function fromPicture(done) {
    const [picked] = await easytp.pick(PICTURES);
    if (!picked) return;
    const url = new URL(easytp.url(picked.file), document.baseURI).href, img = new Image(); img.crossOrigin = "anonymous"; img.src = url;
    let found = [];
    try { await img.decode(); const k = Math.min(1, 220 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k)), g = el("canvas", { width: w, height: h }).getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h); found = Palette.extract(g.getImageData(0, 0, w, h).data); } catch { /* fica sem cores */ }
    if (!found.length) return notice(L("Não consegui tirar cores dessa imagem.", "I couldn't get colors from that picture."));
    const best = Palette.arrange(found), chosen = { ...best }, names = COLOR_NAMES(), rows = el("div", { className: "stack" });
    const draw = () => rows.replaceChildren(...KEYS.map(key => el("fieldset", { className: "from-picture" }, el("legend", {}, names[key]), [...found.map(f => f.color), ...(best[key] && !found.some(f => f.color === best[key]) ? [best[key]] : [])].map(color => { const b = button("", () => { chosen[key] = color; draw(); }, "", { "aria-label": `${names[key]}: ${color}`, title: color, "aria-pressed": String(chosen[key] === color) }); b.style.background = color; return b; }), button(L("Manter", "Keep"), () => { delete chosen[key]; draw(); }, "small", { "aria-label": `${names[key]}: ${L("Manter", "Keep")}`, "aria-pressed": String(!chosen[key]) }))));
    const dialog = el("dialog", {}, el("form", { method: "dialog" }, el("h2", {}, L("Cores da imagem", "Colors from the picture")), el("img", { src: url, alt: "", className: "picture-colors" }), el("p", { className: "hint" }, L("Já estão onde ficam melhor. Troca as que quiseres.", "They're already where they look best. Change any you like.")), rows, el("div", { className: "bar" }, el("button", { value: "ok", className: "main" }, L("Usar estas cores", "Use these colors")), el("button", { value: "" }, L("Cancelar", "Cancel")))));
    dialog.addEventListener("close", () => { dialog.remove(); if (dialog.returnValue === "ok" && Object.keys(chosen).length) done(chosen); });
    draw(); document.body.append(dialog); dialog.showModal();
  }
  const locked = new Set();
  const kept = (site, set) => { const s = Core.styleOf(site), out = {}, now = Core.colors(s), night = Core.colors(s.dark); for (const id of set) id.startsWith("dark.") ? (out.dark ??= {})[id.slice(5)] = s.dark[id.slice(5)] ?? night[id.slice(5)] : out[id] = s[id] ?? now[id]; return out; };
  const setColors = (style, colors) => { for (const k of KEYS) delete style[k]; delete style.dark; Object.assign(style, colors); };

  /** As letras que se podem escolher: as que já vêm e as da pessoa. */
  const fontOptions = site => [...Object.entries(Core.FONTS).map(([id, f]) => [id, f.name || L("A do aparelho", "The device's own")]), ...(site.fonts ?? []).map(f => [f.id, f.name || f.id])];
  async function addFonts(site) {
    const added = [];
    for (const { file, name } of await easytp.pick([".woff2", ".woff", ".ttf", ".otf"], true)) {
      const dot = name.lastIndexOf("."), label = name.slice(0, dot).replace(/[-_]+/g, " ").replace(/\b(VariableFont.*|Regular|webfont)\b/gi, "").replace(/\[.*?\]/g, "").trim() || name.slice(0, dot);
      try { const face = new FontFace("x", `url("${new URL(easytp.url(file), document.baseURI).href}")`); await face.load(); } catch { notice(L("Não consegui abrir {name}. Usa WOFF2, WOFF, TTF ou OTF.", "I couldn't open {name}. Use WOFF2, WOFF, TTF or OTF.", { name })); continue; }
      const id = Model.slug(label, [...Object.keys(Core.FONTS), ...(site.fonts ?? []).map(f => f.id)]), path = `fonts/own-${id}${name.slice(dot).toLowerCase()}`;
      (site.fonts ??= []).push({ id, name: label, file: path }); App.files[path] = file; added.push(id);
    }
    return added;
  }
  const fontHint = () => el("p", { className: "hint" }, L("Podes juntar uma letra tua, ou uma tirada de fonts.google.com. Vai dentro do site, por isso confirma que a licença deixa.", "You can add your own font, or one downloaded from fonts.google.com. It ships inside the site, so check its license allows it."));
  /** Tira do site as letras que já ninguém usa. */
  const used = site => { const s = Core.styleOf(site); site.fonts = (site.fonts ?? []).filter(f => f.id === s.heading || f.id === s.body); if (!site.fonts.length) delete site.fonts; return site; };

  function apply(theme) {
    const site = Site(), fonts = structuredClone(theme.fonts ?? []);
    Object.assign(App.files, theme.files ?? {});
    site.look = theme.look; site.style = structuredClone(theme.style);
    site.fonts = [...(site.fonts ?? []).filter(f => !fonts.some(x => x.id === f.id)), ...fonts]; if (!site.fonts.length) delete site.fonts;
    touch(); refreshPanel();
  }
  /** A janela onde se escolhe tudo e só depois se aplica. */
  function edit(theme) {
    const from = Site(), draft = { name: "x", languages: ["pt"], look: theme?.look ?? from.look, style: structuredClone(theme?.style ?? from.style ?? {}), fonts: structuredClone(theme?.fonts ?? from.fonts ?? []), pages: [] }, mine = new Set(), frame = el("iframe", { title: L("Exemplo", "Sample"), className: "sample" });
    Object.assign(App.files, theme?.files ?? {});
    const name = el("input", { type: "text", maxLength: 40, value: theme?.name ?? "", placeholder: L("O meu tema", "My theme") }), box = el("div", { className: "stack" });
    const sample = { type: "hero", art: from.pages[0].blocks[0]?.art || "shapes", layout: "side", title: L("Um título grande", "A big title"), text: L("E um texto mais pequeno, para veres como se lê.", "And a smaller text, to see how it reads."), buttons: [{ text: L("Um botão", "A button"), url: "#a" }, { text: L("Outro", "Another"), url: "#b" }] }, cards = tone => ({ type: "cards", tone, items: ["heart", "star", "bolt"].map(icon => ({ icon, title: L("Um cartão", "A card"), text: L("Com um texto.", "With a text.") })) });
    let night = false, waiting = 0;
    const show = () => { waiting = 0; const site = { ...draft, name: L("O teu site", "Your site"), pages: [{ id: "a", title: "a", blocks: [sample, cards("tint"), cards("strong")] }] }, s = Core.styleOf(site); if (s.mode !== "auto") night = s.mode === "dark"; frame.srcdoc = `<!DOCTYPE html><html data-look="${site.look}" data-theme="${night ? "dark" : "light"}"><head><meta charset="utf-8"><style>${Core.theme(site, new URL("fonts/", document.baseURI).href, urlOf)}\n${Preview.styles}\nbody{zoom:.62;pointer-events:none}</style></head><body>${Html.body(Core.view(site, "a", "pt"))}</body></html>`; };
    const draw = () => {
      const s = Core.styleOf(draft), y = box.scrollTop;
      box.replaceChildren(el("div", { className: "bar" }, button(L("Baralhar cores", "Shuffle colors"), () => { setColors(draft.style, shuffle(kept(draft, mine))); draw(); }, "main"), button(L("Tirar de uma imagem", "Take from a picture"), () => fromPicture(colors => { delete draft.style.dark; Object.assign(draft.style, colors); draw(); })), s.mode === "auto" && [[false, L("Claro", "Light")], [true, L("Escuro", "Dark")]].map(([v, t]) => button(t, () => { night = v; draw(); }, "", { "aria-pressed": String(night === v) }))),
        colorFields(draft.style, draft, s.mode === "dark" || (s.mode === "auto" && night), mine, all => { waiting ||= requestAnimationFrame(show); if (all) draw(); }),
        Field.select(L("Forma", "Shape"), draft.look, Object.entries(LOOKS()), v => { const colors = Core.styleOf(draft); draft.style = { ...Object.fromEntries(KEYS.filter(k => colors[k]).map(k => [k, colors[k]])), dark: Object.fromEntries(KEYS.filter(k => colors.dark[k]).map(k => [k, colors.dark[k]])), mode: colors.mode }; draft.look = v; draw(); }),
        Field.chips(L("Claro ou escuro", "Light or dark"), s.mode, MODES(), v => { draft.style.mode = v; draw(); }),
        el("div", { className: "two" }, Field.select(L("Títulos", "Titles"), s.heading, fontOptions(draft), v => { draft.style.heading = v; draw(); }), Field.select(L("Texto", "Text"), s.body, fontOptions(draft), v => { draft.style.body = v; draw(); })),
        button(L("Juntar uma letra", "Add a font"), async () => { const [id] = await addFonts(draft); if (id) { draft.style.heading = id; draw(); } }, "small"),
        (() => { const input = el("input", { type: "range", min: 0, max: 32, value: s.radius }); input.addEventListener("input", () => { draft.style.radius = input.valueAsNumber; waiting ||= requestAnimationFrame(show); }); return el("label", { className: "field" }, el("span", {}, L("Cantos redondos", "Round corners")), input); })());
      box.scrollTop = y; show();
    };
    const dialog = el("dialog", { className: "wide theme-dialog" }, el("form", { method: "dialog" }, el("h2", {}, theme ? L("Mudar o tema", "Change the theme") : L("Criar um tema", "Create a theme")), el("p", { className: "hint" }, L("Experimenta à vontade: o site só muda quando aplicares.", "Try things freely: the site only changes when you apply it.")), el("div", { className: "theme-work" }, el("div", { className: "stack" }, el("label", { className: "field" }, el("span", {}, L("Nome do tema", "Theme name")), name), box), frame),
      el("div", { className: "bar" }, el("button", { value: "ok", className: "main" }, L("Guardar e aplicar", "Save and apply")), el("button", { value: "", formNoValidate: true }, L("Cancelar", "Cancel")))));
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (dialog.returnValue !== "ok") return;
      used(draft);
      const done = { id: theme?.id ?? Model.slug(name.value || "tema", App.themes.map(t => t.id)), name: name.value.trim() || L("O meu tema", "My theme"), look: draft.look, style: draft.style, ...(draft.fonts && { fonts: draft.fonts, files: Object.fromEntries(draft.fonts.map(f => [f.file, App.files[f.file]])) }) }, at = App.themes.findIndex(t => t.id === done.id);
      if (at >= 0) App.themes[at] = done; else App.themes.push(done);
      apply(done); save();
    });
    document.body.append(dialog); draw(); dialog.showModal();
  }
  const MODES = () => [["auto", L("Cada pessoa escolhe", "Each person chooses")], ["light", L("Claro", "Light")], ["dark", L("Escuro", "Dark")]];

  /** As duas partes do painel Estilo que são sobre cores. */
  function panel() {
    const site = Site(), style = Core.styleOf(site), own = site.style, night = style.mode === "dark" || (style.mode === "auto" && panel.night);
    const put = colors => { setColors(own, colors); touch(); refreshPanel(); };
    return [el("section", { className: "stack", id: "colors" }, el("h2", {}, L("Cores", "Colors")),
      button(L("Baralhar cores", "Shuffle colors"), () => put(shuffle(kept(site, locked))), "main", { id: "shuffle" }), button(L("Tirar de uma imagem", "Take from a picture"), () => fromPicture(colors => { delete own.dark; Object.assign(own, colors); touch(); refreshPanel(); }), "", { id: "picture-colors" }),
      el("div", { className: "palettes" }, PALETTES.map((p, i) => button(swatches(pack(p)), () => put(pack(p)), "", { "aria-label": `${L("Paleta", "Palette")} ${i + 1}`, "aria-pressed": String(KEYS.every(k => own[k] === pack(p)[k])) }))),
      style.mode === "auto" && el("div", { className: "bar" }, [[false, L("Modo claro", "Light mode")], [true, L("Modo escuro", "Dark mode")]].map(([v, text]) => button(text, () => { panel.night = v; Preview.theme(v); refreshPanel(); }, "small", { "aria-pressed": String(Boolean(panel.night) === v) }))),
      colorFields(own, site, night, locked, all => { touch(); if (all) refreshPanel(); }),
      el("p", { className: "hint" }, L("Prende as cores de que gostas e baralha o resto. Acertam-se sozinhas para o texto se ler sempre.", "Lock the colors you like and shuffle the rest. They adjust themselves so text is always readable.")),
      Field.chips(L("Claro ou escuro", "Light or dark"), style.mode, MODES(), v => { own.mode = v; touch(); refreshPanel(); })),
    el("section", { className: "stack", id: "themes" }, el("h2", {}, L("Os teus temas", "Your themes")), App.themes.map(t => el("div", { className: "theme-row" }, button([swatches({ ...Core.colors(Core.styleOf(t)), ...Core.styleOf(t) }), el("span", {}, t.name)], () => apply(t), "", { title: L("Aplicar", "Apply") }), button("✎", () => edit(t), "plain small", { "aria-label": `${L("Mudar o tema", "Change the theme")}: ${t.name}` }), danger("×", () => { App.themes = App.themes.filter(x => x !== t); save(); refreshPanel(); }, { "aria-label": `${L("Apagar", "Delete")}: ${t.name}` }))),
      button(L("Criar um tema", "Create a theme"), () => edit(), "", { id: "new-theme" }), !App.themes.length && el("p", { className: "hint" }, L("Escolhes tudo de uma vez e ficas com ele guardado, para usares noutros sites.", "Choose everything at once and keep it, to use in other sites.")))];
  }
  return { PALETTES, KEYS, pack, shuffle, panel, edit, apply, fontOptions, addFonts, fontHint, locked };
})();
