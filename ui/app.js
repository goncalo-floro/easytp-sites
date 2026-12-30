"use strict";
// Junta tudo: abas, barra do site, começar, abrir e exportar.
const refreshPanel = () => { const panel = $("panel"), y = panel.scrollTop, focus = document.activeElement?.closest?.("#panel") ? [...panel.querySelectorAll("button, input, select, summary")].indexOf(document.activeElement) : -1; panel.replaceChildren(...PANELS[App.tab]().flat(3).filter(Boolean)); panel.scrollTop = y; if (focus >= 0) panel.querySelectorAll("button, input, select, summary")[focus]?.focus({ preventScroll: true }); };
function refresh() {
  settle(); // o que se faz com um botão conta como uma mudança só sua
  for (const tab of document.querySelectorAll("[role=tab]")) { const on = tab.id === `tab-${App.tab}`; tab.setAttribute("aria-selected", String(on)); tab.tabIndex = on ? 0 : -1; }
  $("panel").setAttribute("aria-labelledby", `tab-${App.tab}`);
  refreshPanel(); drawBar(); buttons(); Preview.draw();
}
function go(tab) { settle(); if (App.tab !== tab) { App.tab = tab; App.shape = null; $("panel").scrollTop = 0; $("panel").classList.remove("arrive"); void $("panel").offsetWidth; $("panel").classList.add("arrive"); } refresh(); if (go.ready) Tutorial.visit(); }

// ---------- a barra por cima do site ----------
function drawBar() {
  const missing = Model.missing(Site()), here = missing.filter(m => m.lang === App.lang), other = missing.find(m => m.lang !== App.lang), some = here.length ? here : other ? missing.filter(m => m.lang === other.lang) : [];
  const text = some.length > 0 && (some.length === 1 ? L("Falta 1 texto em {language}", "1 text missing in {language}", { language: languageName(some[0].lang) }) : L("Faltam {n} textos em {language}", "{n} texts missing in {language}", { n: some.length, language: languageName(some[0].lang) }));
  const state = JSON.stringify([Site().languages, App.lang, App.phone, text]);
  if (drawBar.last === state && $("look-bar").childElementCount) return;
  drawBar.last = state;
  $("look-bar").replaceChildren(...[el("div", { className: "bar", role: "group", "aria-label": L("Língua do site", "Site language") }, Site().languages.length > 1 && Site().languages.map(code => button(languageName(code), () => setLanguage(code), "", { "aria-pressed": String(code === App.lang) }))),
    text && button(text, () => { const m = Model.missing(Site()).find(x => x.lang === some[0].lang); if (!m) return; App.lang = m.lang; if (m.page === undefined) { App.tab = "site"; refresh(); } else { App.page = m.page; m.block === undefined ? openPage(m.page) : openBlock(m.block, true); } $("panel").querySelector(".missing input, .missing textarea")?.focus(); }, "todo"),
    el("span", { className: "space" }), el("div", { className: "bar", role: "group", "aria-label": L("Tamanho", "Size") }, [[false, L("Computador", "Computer")], [true, L("Telemóvel", "Phone")]].map(([phone, name]) => button(name, () => { App.phone = phone; $("look-box").classList.toggle("phone", phone); drawBar(); }, "", { "aria-pressed": String(phone === App.phone) }))),
    button(L("Ecrã inteiro", "Full screen"), Full.open, "", { id: "full-screen", title: L("Usa o teu site como se já estivesse publicado", "Use your site as if it were already online") })].filter(Boolean));
}

// ---------- começar, abrir e exportar ----------
const KINDS = () => ({ portfolio: [L("Portfólio ou CV", "Portfolio or CV"), L("Quem és, o que fizeste e como falar contigo", "Who you are, what you've done and how to reach you")], project: [L("Projeto ou app", "Project or app"), L("O que faz, perguntas e contacto", "What it does, questions and contact")], game: [L("Jogo", "Game"), L("Uma imagem grande, a história e os controlos", "A big picture, the story and the controls")], event: [L("Evento ou grupo", "Event or group"), L("Dia, sítio e programa", "Date, place and programme")], blank: [L("Página em branco", "Blank page"), L("Só um título, para fazeres tudo à tua maneira", "Just a title, to do it all your way")] });
function askKind() {
  return new Promise(resolve => {
    let kind = null;
    const box = pasteBox(), name = el("input", { type: "text", maxLength: 80, value: "", placeholder: L("O meu site", "My site") }), dialog = el("dialog", { className: "wide" }, el("form", { method: "dialog" }, el("h2", {}, L("O que vais fazer?", "What are you making?")), el("label", { className: "field" }, el("span", {}, L("Como se chama", "What it's called")), name),
      el("div", { className: "kinds" }, Object.entries(KINDS()).map(([id, [title, text]]) => button([kindPicture(id), el("b", {}, title), el("small", {}, text)], () => { kind = id; dialog.close(); }))), button([el("i", { className: "sketch-icon", "aria-hidden": "true" }), el("b", {}, L("A partir de um desenho", "From a drawing")), el("small", {}, L("Uma fotografia de um papel, ou uma imagem", "A photo of a sheet of paper, or a picture"))], () => { kind = "drawing"; dialog.close(); }, "from-drawing"), el("details", { className: "from-ai" }, el("summary", {}, L("Já tenho um ficheiro ou um texto", "I already have a file or a text")), pasteField(box)), App.site && el("div", { className: "bar" }, el("button", { value: "" }, L("Cancelar", "Cancel")))));
    dialog.addEventListener("cancel", event => { if (!App.site) event.preventDefault(); });
    dialog.addEventListener("close", async () => {
      dialog.remove();
      if (["open", "paste"].includes(dialog.returnValue)) return resolve(await (dialog.returnValue === "open" ? pickSite() : openText(box.value)) || (App.site ? null : askKind())); // com erros, volta a perguntar
      if (kind === "drawing") return resolve(await Sketch.open(name.value.trim()) || (App.site ? null : askKind()));
      if (!kind && !App.site) kind = "blank"; resolve(kind && Model.create(kind, name.value.trim() || L("O meu site", "My site"), lang === "pt" ? "pt" : "en")); });
    dialog.querySelector("form").addEventListener("submit", event => { if (!["", "open", "paste"].includes(event.submitter?.value)) event.preventDefault(); });
    document.body.append(dialog); dialog.showModal(); name.focus();
  });
}
const kindPicture = id => { const site = Model.create(id, "x"), look = Core.styleOf(site), c = look.mode === "dark" ? look.dark : look, hero = site.pages[0].blocks[0], box = el("i", {}, hero.image ? el("img", { src: hero.image, alt: "" }) : "Aa"); box.style.cssText = `background:${c.bg};color:${c.ink};border-color:${c.accent}`; return box; };
function open(site, files = {}) { Object.assign(App, { site, files, page: 0, block: null, shape: null, tab: "content", past: App.site ? [App.last] : [], future: [] }); // desfazer volta ao projeto anterior
  App.lang = site.languages.includes(App.lang) ? App.lang : site.languages[0]; App.last = snapshot(); refresh(); }

/** As imagens que o site usa e que já não se encontram. */
async function lost() {
  await easytp.refresh();
  const out = [];
  for (const name of Model.files(Site())) if ( (App.files[name] || !Object.hasOwn(Model.SIZES, name))) {
    if (!App.files[name]) { out.push(name); continue; }
    if (!name.startsWith("images/")) { try { if (!(await fetch(urlOf(name))).ok) throw 0; } catch { out.push(name); } continue; }
    try { const size = await sizeOf(urlOf(name)); if (size[0]) Site().sizes[name] = size; } catch { out.push(name); }
  }
  return out;
}
async function findPictures() {
  let missing = await lost();
  if (!missing.length) return true;
  return new Promise(resolve => {
    const list = el("ul", {}), dialog = el("dialog", {}, el("form", { method: "dialog" }, el("h2", {}, L("Não encontro estes ficheiros", "I can't find these files")), list, el("p", {}, L("Escolhe-os outra vez. Podes escolher vários ao mesmo tempo.", "Choose them again. You can choose several at once.")), el("div", { className: "bar" }, button(L("Procurar", "Find"), async () => {
      const found = await easytp.pick([...PICTURES, ".mp4", ".webm", ".woff2", ".woff", ".ttf", ".otf"], true), last = name => name.split("/").pop();
      for (const name of missing) { const same = found.find(f => f.name === last(name)) ?? found.find(f => f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === last(name).replace(/[^a-z0-9]+/g, "-")) ?? (found.length === 1 && missing.length === 1 ? found[0] : null); if (same) App.files[name] = same.file; }
      missing = await lost(); settle(); refresh(); missing.length ? draw() : dialog.close("ok");
    }, "main"), el("button", { value: "" }, L("Agora não", "Not now")))));
    const draw = () => list.replaceChildren(...missing.map(name => el("li", {}, name.split("/").pop())));
    dialog.addEventListener("close", () => { dialog.remove(); resolve(!missing.length); });
    draw(); document.body.append(dialog); dialog.showModal();
  });
}
function askBase() {
  const all = Export.about(L), missing = Model.missing(Site()).length, lost = lostButtons().length;
  return new Promise(resolve => {
    const chosen = askBase.last ?? "html", dialog = el("dialog", { className: "wide" }, el("form", { method: "dialog" }, el("h2", {}, L("Como o queres levar?", "How do you want to take it?")),
      Export.BASES.map(id => el("label", { className: "target" }, el("input", { type: "radio", name: "base", value: id, checked: id === chosen }), el("b", {}, all[id][0]), el("span", {}, all[id][1]), el("span", { className: "needs" }, el("b", {}, L("Precisas de: ", "You need: ")), all[id][2]))),
      el("p", { className: "hint" }, L("A página é igual em todos, e todos vêm prontos para o GitHub Pages.", "The page is the same in all of them, and all come ready for GitHub Pages.")), lost > 0 && el("p", { className: "warn" }, lost === 1 ? L("Há 1 botão que ainda não vai para lado nenhum.", "1 button doesn't go anywhere yet.") : L("Há {n} botões que ainda não vão para lado nenhum.", "{n} buttons don't go anywhere yet.", { n: lost })), missing > 0 && el("p", { className: "warn" }, L("Ainda há textos por traduzir. Nessas línguas, aparecem na principal.", "Some texts aren't translated yet. In those languages they show in the main one.")),
      el("label", { className: "check" }, el("input", { type: "checkbox", name: "tests", checked: askBase.tests ?? true }), el("span", {}, L("Levar também os testes: no GitHub, cada mudança é confirmada sozinha", "Take the tests too: on GitHub, each change is checked by itself"))),
      el("div", { className: "bar" }, el("button", { value: "ok", className: "main" }, L("Exportar", "Export")), el("button", { value: "", formNoValidate: true }, L("Cancelar", "Cancel")))));
    dialog.addEventListener("close", () => { const base = dialog.querySelector("[name=base]:checked")?.value, tested = dialog.querySelector("[name=tests]").checked; dialog.remove(); if (dialog.returnValue) { askBase.last = base; askBase.tests = tested; } resolve(dialog.returnValue ? base : null); });
    document.body.append(dialog); dialog.showModal();
  });
}
const WHY = { url: () => L("O endereço final tem de começar por https://", "The final address must start with https://"), need: () => L("Falta o nome do site.", "The site needs a name."), page: () => L("Há um botão que vai para uma página que já não existe.", "A button goes to a page that no longer exists.") };
async function create() {
  settle();
  const site = Model.fill(Site()), [problem] = Model.problems(site);
  if (problem) return notice(WHY[problem.code]?.() ?? `${problem.where}: ${problem.code}`);
  if (!await findPictures()) return;
  const base = await askBase();
  if (!base) return;
  const files = {}, name = read(site.name, mainLang());
  site.sizes = Site().sizes;
  for (const [path, value] of Object.entries({ ...Export.build({ ...site, assets: App.files }, base, Preview.styles), ...Export.docs(base, name, (pt, en) => lang === "pt" ? pt : en, askBase.tests), ...(askBase.tests && { "web-tests/tests.json": Export.tests(site, (pt, en) => lang === "pt" ? pt : en) }) })) files[path] = typeof value === "string" ? value : value.media ? { file: App.files[value.media] } : await (await fetch(value.part)).blob();
  clearTimeout(saving); easytp.save(draftOf()); // a interface fecha-se a seguir
  await easytp.create({ base, options: { kind: "blank", tests: askBase.tests }, files, name });
}
const pasteBox = () => el("textarea", { rows: 4, spellcheck: false, placeholder: "{ … }", "aria-label": L("O texto do site", "The site's text") });
const pasteField = box => [el("p", {}, L("Uma IA escreveu-te o site? Abre o ficheiro que ela te deu, ou cola aqui o texto.", "Did an AI write your site? Open the file it gave you, or paste the text here."), globalThis.SITE && [" ", el("a", { href: "https://claude.ai/customize/plugins/id/c4c1d2b2-914c-4527-be76-0c4a9a26fb6d%40anthropic-plugin-directory?via=directory", target: "_blank", rel: "noopener" }, L("Fazer com o Claude", "Make it with Claude"))]), box, el("div", { className: "bar" }, el("button", { value: "paste" }, L("Abrir o texto colado", "Open the pasted text")), el("button", { value: "open" }, L("Abrir um ficheiro", "Open a file")))];
/** Escolhe um site.json e abre-o. Devolve se ficou aberto. */
async function pickSite() {
  const [file] = await easytp.pick([".json", ".html", ".htm"]); // uma página em HTML também se deixa escolher, para se poder explicar porque não dá
  if (!file) return false;
  if (!/\.json$/i.test(file.name)) return showProblems([L("{name} é uma página já feita. Abre antes o site.json que está na mesma pasta. O que se mudou à mão no HTML não vem.", "{name} is a finished page. Open the site.json in the same folder instead. Changes made by hand in the HTML don't come along.", { name: file.name })]);
  try { return await openText(await (await fetch(easytp.url(file.file))).text(), file.file); } catch (e) { return showProblems([e.message]); }
}
/** Abre um site.json, de um projeto ou escrito por uma IA (ver GUIDE.md). Só troca o que está aberto depois de ter a certeza de que funciona. */
async function openText(text, file = "", given = null) { // given: as imagens que já vieram com ele
  let site;
  try { site = JSON.parse(text.replace(/^[^{]*```\w*\s*|\s*```[^}]*$/g, "")); } catch (e) { return showProblems([`${L("Isto não é um JSON certo", "This isn't valid JSON")}: ${e.message}`]); }
  try {
    const fresh = site && typeof site === "object" && !("sizes" in site); // não foi exportado daqui
    if (!site || typeof site !== "object" || Array.isArray(site) || !("pages" in site || "name" in site)) return showProblems([L("Este ficheiro não é de um site feito aqui. Procura o site.json.", "This file isn't from a site made here. Look for site.json.")]);
    site = Model.fill(site);
    const problems = Model.problems(site);
    if (problems.length) return showProblems(problems.map(p => Explain(p, (pt, en) => lang === "pt" ? pt : en)));
    if (fresh) Model.decorate(site);
    site.footer ??= ""; site.description ??= ""; if (!site.sizes || typeof site.sizes !== "object") site.sizes = {};
    for (const { page, lang: code } of Core.allPages(site)) Html.page(site, page.id, code); // desenha-o todo, para ver se dá
    Core.theme(site, "", name => name); JSON.stringify(site);
  } catch (e) { return showProblems([e.message]); }
  const near = given ? given : file ? await easytp.near(file, Model.files(site)).catch(() => ({})) : {};
  open(site, near ?? {}); save(); await findPictures();
  return true;
}
/** Um ficheiro que não dá: diz porquê, e o projeto que estava aberto continua como estava. */
function showProblems(problems) {
  return new Promise(resolve => {
    const copy = button(L("Copiar para a IA corrigir", "Copy for the AI to fix"), () => { list.select(); navigator.clipboard?.writeText(list.value).catch(() => {}); document.execCommand("copy"); copy.textContent = L("Copiado", "Copied"); });
    const list = el("textarea", { readOnly: true, rows: Math.min(8, problems.reduce((n, p) => n + Math.ceil(p.length / 46), 0)), value: problems.join("\n"), "aria-label": L("O que está mal", "What is wrong") }), dialog = el("dialog", { className: "wrong-file" }, el("form", { method: "dialog" }, el("h2", {}, L("Este ficheiro não funciona aqui", "This file doesn't work here")),
      el("p", {}, L("Foi mudado, ou feito, de uma maneira que o Sites não consegue abrir.", "It was changed, or made, in a way Sites can't open."), App.site && [" ", el("b", {}, L("O teu projeto continua como estava.", "Your project is just as you left it."))]), list, el("div", { className: "bar" }, el("button", { value: "", className: "main", autofocus: true }, App.site ? L("Voltar ao meu projeto", "Back to my project") : L("Fechar", "Close")), copy)));
    dialog.addEventListener("close", () => { dialog.remove(); resolve(false); });
    document.body.append(dialog); dialog.showModal();
  });
}
function openFile() {
  const box = pasteBox(), dialog = el("dialog", {}, el("form", { method: "dialog" }, el("h2", {}, L("Abrir ou recomeçar", "Open or start over")), el("p", {}, L("O que tens agora é substituído. Se ainda o quiseres, exporta-o primeiro: vai lá um site.json que se pode voltar a abrir aqui.", "What you have now is replaced. If you still want it, export it first: it includes a site.json you can open here again.")),
    el("div", { className: "bar" }, el("button", { value: "new" }, L("Fazer um site novo", "Make a new site")), el("button", { value: "" }, L("Cancelar", "Cancel"))), pasteField(box)));
  dialog.addEventListener("close", async () => {
    dialog.remove();
    if (dialog.returnValue === "new") { const site = await askKind(); if (site && site !== true) { open(site); save(); } }
    if (dialog.returnValue === "open") pickSite();
    if (dialog.returnValue === "paste") openText(box.value);
  });
  document.body.append(dialog); dialog.showModal();
}

easytp.ready.then(async ({ lang: wanted, draft, gift }) => {
  lang = ["pt", ...LANGS].includes(wanted) ? wanted : "en"; document.documentElement.lang = lang === "pt" ? "pt-PT" : lang; App.lang = lang;
  const ids = Object.keys(TABS());
  $("tabs").replaceChildren(...ids.map(id => button(TABS()[id], () => go(id), "", { role: "tab", id: `tab-${id}`, "aria-controls": "panel", onkeydown: event => { const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (by) { const next = ids[(ids.indexOf(id) + by + ids.length) % ids.length]; go(next); $(`tab-${next}`).focus(); } } })));
  for (const [id, text] of Object.entries({ undo: L("Desfazer", "Undo"), redo: L("Refazer", "Redo"), file: L("Abrir ou recomeçar", "Open or start over"), help: L("Tutorial", "Tutorial"), create: L("Exportar", "Export") })) $(id).append(text);
  $("preview").title = L("O teu site", "Your site");
  $("undo").onclick = undo; $("redo").onclick = redo; $("file").onclick = openFile; $("create").onclick = create;
  addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && ["z", "y"].includes(event.key.toLowerCase())) { event.preventDefault(); event.key.toLowerCase() === "y" || event.shiftKey ? redo() : undo(); } });
  await Preview.start();
  let saved = null;
  try { const d = draft && JSON.parse(draft); if (d?.site && !Model.problems(d.site).length) saved = d; } catch { /* um rascunho estragado não impede de começar */ }
  let busy = true;
  document.body.classList.add("ready");
  Tutorial.setup({ button: $("help"), lang, key: "sites-tutorial", page: () => App.tab, steps: tutorialSteps, seen: saved?.seen, save: () => { if (App.site) save(); }, blocked: () => busy,
    changed: on => { if (!on) notice(L("Tutorial desligado. Liga-o outra vez quando quiseres.", "Tutorial off. Turn it on again whenever you like.")); } });
  App.themes = saved?.themes ?? [];
  if (saved) { open(saved.site, saved.files ?? {}); await findPictures(); }
  let came = false; // o que outra ferramenta mandou: um desenho já lido no Rabisco, ou o site de um projeto da Montra
  if (gift?.from === "scribble" && gift.work?.elements) came = await Sketch.open("", { url: new URL(easytp.url(gift.files["drawing.png"]), document.baseURI).href, result: gift.work });
  else if (gift?.from === "showcase") came = await openText(JSON.stringify(gift.work), "", Object.fromEntries(Object.entries(gift.files).map(([name, code]) => [`images/${name}`, code])));
  if (!saved && !came) { const site = await askKind(); if (site !== true) { open(site); save(); } }
  busy = false; go.ready = true; Tutorial.visit();
});
