#!/usr/bin/env node
// Faz um site a partir de um site.json, sem abrir a interface. Uso: node site.mjs help
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { pixels } from './cli/pixels.mjs';
import { sizeOf } from './cli/media.mjs';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import './ui/core.js';
import './ui/model.js';
import './ui/html.js';
import './ui/export.js';
import './ui/explain.js';
import './ui/palette.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url)), TOOL = JSON.parse(readFileSync(path.join(ROOT, 'tool.json'), 'utf8'));
const portuguese = /^pt/i.test(process.env.LC_ALL || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale), say = (pt, en) => portuguese ? pt : en;
const stop = text => { console.error(text); process.exit(1); };
const styles = () => readFileSync(path.join(ROOT, 'ui', 'parts', 'styles.css'), 'utf8');

/** Lê e confirma um site.json. folders são os sítios onde podem estar as imagens. */
function load(file, folders) {
    if (!file || !existsSync(file)) stop(say(`Não encontro ${file ?? 'o site.json'}`, `Can't find ${file ?? 'site.json'}`));
    let site;
    try { site = Model.fill(JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))); } catch (e) { stop(`${file}: ${e.message}`); }
    const problems = Model.problems(site).map(p => Explain(p, say)), media = {};
    if (!problems.length) {
        site.sizes = {};
        for (const name of Model.files(site)) {
            const found = folders.map(f => path.join(f, name)).find(f => existsSync(f));
            if (found) { media[name] = found; const size = /\.(mp4|webm|woff2?|ttf|otf)$/i.test(name) ? null : sizeOf(readFileSync(found)); if (size) site.sizes[name] = size; }
            else if (Object.hasOwn(Model.SIZES, name)) { site.sizes[name] = Model.SIZES[name]; media[name] = path.join(ROOT, 'ui', name); }
            else problems.push(say(`Não encontro ${/^images/.test(name) ? "a imagem " : ""}${name}, ao lado de ${file}`, `Can't find ${name}, next to ${file}`));
        }
    }
    if (problems.length) stop(problems.map(p => `${say('erro', 'error')}  ${p}`).join('\n'));
    const missing = Model.missing(site);
    for (const lang of new Set(missing.map(m => m.lang))) { const some = missing.filter(m => m.lang === lang); console.error(`${say('aviso', 'warning')}  ${say(`falta traduzir para ${lang}`, `not translated to ${lang}`)} (${some.length}): ${some.slice(0, 12).map(m => m.where).join(', ')}${some.length > 12 ? '...' : ''}`); }
    return { site, media };
}
function write(target, files) {
    for (const [name, value] of Object.entries(files)) {
        const at = path.join(target, name);
        mkdirSync(path.dirname(at), { recursive: true });
        if (typeof value !== 'string') { if (path.resolve(value.from) !== path.resolve(at)) cpSync(value.from, at); } else writeFileSync(at, value);
    }
}
/** Os ficheiros que vêm do site.json, já com o sítio de onde se copia cada um. */
const made = (site, media, base) => Object.fromEntries(Object.entries(Export.build(site, base, styles())).map(([k, v]) => [k, typeof v === 'string' ? v : { from: v.media ? media[v.media] : media[v.part] ?? path.join(ROOT, 'ui', v.part) }]));

/** Volta a escrever as páginas de um site em HTML. */
function update(target) {
    const { site, media } = load(path.join(target, 'site.json'), [target]), files = made(site, media, 'html');
    let gone = 0;
    for (const folder of ['.', ...Model.LANGUAGES]) if (existsSync(path.join(target, folder))) for (const name of readdirSync(path.join(target, folder))) { // só as páginas que ele próprio escreveu
        const page = path.posix.join(folder, name);
        if (name.endsWith('.html') && !(page in files) && /^<!DOCTYPE html>\n<html lang="\w+" data-look=/.test(readFileSync(path.join(target, page), 'utf8'))) { rmSync(path.join(target, page)); gone++; }
    }
    write(target, files);
    console.log(`${target}: ${Core.allPages(site).length} ${say('páginas escritas', 'pages written')}, ${gone} ${say('apagadas', 'deleted')}`);
}
// "Fase 2: O Regresso?" continua a ser o nome, mas a pasta não pode ter esses sinais
const folderName = name => String(name).replace(/[<>:"/\\|?*\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '').replace(/^(con|prn|aux|nul|com\d|lpt\d)$/i, '$1 1').slice(0, 80).trim();
/** Passa um desenho a um site.json: uma fotografia de um papel, ou uma imagem feita no computador. Quem o lê é este programa, para uma IA não ter de abrir a imagem. */
async function sketch(from, to, o) {
    if (!from || !existsSync(from)) stop(say(`Não encontro ${from ?? 'o desenho'}`, `Can't find ${from ?? 'the drawing'}`));
    const { picture } = await import('./cli/image.mjs'); for (const part of ['weights-1', 'weights-2', 'letters', 'words', 'reader']) await import(`./ui/drawing/${part}.js`); await import('./ui/drawn.js');
    let image; try { image = picture(readFileSync(from)); } catch { stop(say(`Não consigo ler ${from}. Dá um PNG ou um JPG`, `Can't read ${from}. Give a PNG or a JPG`)); }
    const as = Object.fromEntries((o.names ?? []).map(n => { const [name, kind] = n.split('='); const key = Drawn.kindOf((kind ?? '').trim()); if (['say', 'box'].includes(key)) stop(say(`--names ${n}: depois do = tem de estar ${Object.keys(Words.SITE).join(', ')}`, `--names ${n}: after the = use one of ${Object.keys(Words.SITE).join(', ')}`)); return [name.trim(), key]; }));
    const made = Drawn.build(Reader.read(Reader.straighten(image), { words: Words.all }), { lang: portuguese ? 'pt' : 'en', as, name: o.name });
    if (!made) stop(say('Não encontrei nenhuma caixa neste desenho. Experimenta uma imagem com mais luz, ou com traços mais fortes.', 'I found no boxes in this drawing. Try a picture with more light, or stronger lines.'));
    writeFileSync(to, JSON.stringify(made.site, null, 2) + '\n');
    console.log(made.rows.map(([type, many, what]) => `${type}${many ? ` (${many})` : ''}: ${what}`).join('\n'));
    if (made.doubts.length) console.error(`${say('aviso', 'warning')}  ${say('li mal', 'hard to read')}: ${made.doubts.join(', ')}`);
}
/** As cores de uma imagem. Quem a lê é este programa: uma IA só precisa de ver os códigos. */
function colorsOf(file) {
    if (!file || !existsSync(file)) stop(say(`Não encontro ${file ?? 'a imagem'}`, `Can't find ${file ?? 'the picture'}`));
    let found;
    try { found = pixels(readFileSync(file)); } catch { found = null; }
    const colors = found && Palette.extract(found);
    return colors?.length ? colors : stop(say(`Não consigo ler ${file}. Dá um PNG ou um JPG`, `Can't read ${file}. Give a PNG or a JPG`));
}
/** Muda o aspeto: cores, letras, logótipo e temas. Copia os ficheiros para o sítio certo e, num site em HTML, volta a escrever as páginas. */
function restyle(where, o) {
    const at = path.resolve(where ?? '.'), file = !existsSync(at) || !statSync(at).isDirectory() ? at : [path.join(at, 'site.json'), path.join(at, 'src', 'site.json')].find(f => existsSync(f)) ?? path.join(at, 'site.json');
    if (!existsSync(file)) stop(say(`Não encontro ${file}`, `Can't find ${file}`));
    let site;
    try { site = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { stop(`${file}: ${e.message}`); }
    if (!site || typeof site !== 'object' || Array.isArray(site)) stop(say(`${file} não é um site`, `${file} isn't a site`));
    const beside = path.dirname(file), web = path.basename(beside) === 'src' && existsSync(path.join(beside, '..', 'public')) ? path.join(beside, '..', 'public') : beside, copies = [], json = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { stop(`${f}: ${e.message}`); } };
    const bring = (from, to) => { if (!existsSync(from)) stop(say(`Não encontro ${from}`, `Can't find ${from}`)); copies.push([path.resolve(from), path.join(web, to)]); return to; };
    const picture = from => /^https:\/\//.test(from) ? from : /\.(png|jpe?g|webp|gif|svg)$/i.test(from) ? bring(from, `images/${Model.slug(path.basename(from, path.extname(from)))}${path.extname(from).toLowerCase()}`) : stop(say(`${from} não é uma imagem: PNG, JPG, WebP, GIF ou SVG`, `${from} isn't a picture: PNG, JPG, WebP, GIF or SVG`));
    /** Uma das letras que já vêm, uma que o site já tem, ou um ficheiro. */
    const font = value => {
        if (Object.hasOwn(Core.FONTS, value) || site.fonts?.some(f => f.id === value)) return value;
        if (!/\.(woff2|woff|ttf|otf)$/i.test(value)) stop(say(`Não conheço a letra “${value}”. Dá um ficheiro WOFF2, WOFF, TTF ou OTF, ou uma destas: ${Object.keys(Core.FONTS).join(', ')}`, `Unknown font “${value}”. Give a WOFF2, WOFF, TTF or OTF file, or one of: ${Object.keys(Core.FONTS).join(', ')}`));
        const name = path.basename(value, path.extname(value)).replace(/[-_]+/g, ' ').replace(/\b(Regular|webfont)\b/gi, '').trim(), id = Model.slug(name, Object.keys(Core.FONTS)), to = bring(value, `fonts/own-${id}${path.extname(value).toLowerCase()}`);
        site.fonts = [...(site.fonts ?? []).filter(f => f.id !== id), { id, name, file: to }];
        return id;
    };
    if (o.theme) {
        const theme = json(o.theme), from = path.dirname(path.resolve(o.theme));
        if (theme.look) site.look = theme.look; site.style = theme.style ?? {};
        for (const f of theme.fonts ?? []) { bring(path.resolve(from, f.file), `fonts/${path.basename(f.file)}`); site.fonts = [...(site.fonts ?? []).filter(x => x.id !== f.id), { ...f, file: `fonts/${path.basename(f.file)}` }]; }
    }
    if (o.look) { site.look = o.look; if (!o.theme) site.style = {}; }
    const style = site.style ??= {}, paint = colors => { for (const k of [...Palette.KEYS, 'dark']) delete style[k]; Object.assign(style, colors); };
    if (o.palette) { const n = Number(o.palette); if (!Palette.PALETTES[n - 1]) stop(say(`--palette tem de ser de 1 a ${Palette.PALETTES.length}`, `--palette must be from 1 to ${Palette.PALETTES.length}`)); paint(Palette.pack(Palette.PALETTES[n - 1])); }
    if (o['colors-from']) paint(Palette.arrange(colorsOf(o['colors-from'])));
    if (o.shuffle) {
        const keep = (o.keep ?? '').split(',').map(k => k.trim()).filter(Boolean), wrong = keep.find(k => !Palette.KEYS.includes(k)), full = Core.styleOf(Model.fill(site)), now = Core.colors(full);
        if (wrong) stop(say(`--keep só conhece ${Palette.KEYS.join(', ')}`, `--keep only knows ${Palette.KEYS.join(', ')}`));
        paint(Palette.shuffle(Object.fromEntries(keep.map(k => [k, full[k] ?? now[k]]))));
    }
    for (const k of Palette.KEYS) { if (o[k]) style[k] = o[k].toLowerCase(); if (o[`dark-${k}`]) (style.dark ??= {})[k] = o[`dark-${k}`].toLowerCase(); }
    if (o.mode) style.mode = o.mode; if (o.radius) style.radius = Number(o.radius);
    if (o.font) style.heading = style.body = font(o.font); if (o.heading) style.heading = font(o.heading); if (o.body) style.body = font(o.body);
    if (o.logo) site.logo = picture(o.logo); if (o.cover) site.cover = picture(o.cover);
    const used = Core.styleOf(Model.fill(site)); if (site.fonts) { site.fonts = site.fonts.filter(f => f.id === used.heading || f.id === used.body); if (!site.fonts.length) delete site.fonts; } // só ficam as que se usam
    const problems = Model.problems(Model.fill(site)); // antes de mexer em seja o que for
    if (problems.length) stop(problems.map(p => `${say('erro', 'error')}  ${Explain(p, say)}`).join('\n'));
    for (const [from, to] of copies) if (from !== path.resolve(to)) { mkdirSync(path.dirname(to), { recursive: true }); cpSync(from, to); }
    writeFileSync(file, JSON.stringify(site, null, 2) + '\n');
    if (o['save-theme']) { const to = path.resolve(o['save-theme']); mkdirSync(path.dirname(to), { recursive: true }); for (const f of site.fonts ?? []) { const there = path.join(path.dirname(to), f.file); if (path.resolve(web, f.file) !== there) { mkdirSync(path.dirname(there), { recursive: true }); cpSync(path.join(web, f.file), there); } } writeFileSync(to, JSON.stringify({ look: site.look ?? 'estudio', style: site.style, ...(site.fonts && { fonts: site.fonts }) }, null, 2) + '\n'); }
    const c = Core.styleOf(Model.fill(site)); console.log(`${file}: ${site.look ?? 'estudio'}, ${Palette.KEYS.map(k => `${k} ${c[k] ?? 'auto'}`).join(', ')}, ${c.heading}/${c.body}`);
    if (web === beside && existsSync(path.join(beside, 'styles.css'))) update(beside);
}

const LOOK_OPTIONS = ['look', 'theme', 'save-theme', 'palette', 'colors-from', 'keep', ...Palette.KEYS, ...Palette.KEYS.map(k => `dark-${k}`), 'mode', 'radius', 'font', 'heading', 'body', 'logo', 'cover'];
let { values, positionals: [command = 'help', file, where] } = parseArgs({ allowPositionals: true, options: { base: { type: 'string' }, name: { type: 'string' }, names: { type: 'string', multiple: true }, shuffle: { type: 'boolean' }, 'no-tests': { type: 'boolean' }, ...Object.fromEntries(LOOK_OPTIONS.map(k => [k, { type: 'string' }])), help: { type: 'boolean', short: 'h' } } });
let drawing = '';
if (command === 'new' && /\.(png|jpe?g)$/i.test(file ?? '')) { drawing = file; const to = path.join(mkdtempSync(path.join(tmpdir(), 'site-')), 'site.json'); await sketch(file, to, values); file = to; }
if (values.help || command === 'help') console.log(readFileSync(path.join(ROOT, 'GUIDE.md'), 'utf8'));
else if (command === 'example') {
    const kind = file ?? 'portfolio';
    if (!Model.KINDS.includes(kind)) stop(say(`Há estes exemplos: ${Model.KINDS.join(', ')}`, `There are these examples: ${Model.KINDS.join(', ')}`));
    const { sizes, ...site } = Model.create(kind, values.name ?? say('O meu site', 'My site'), portuguese ? 'pt' : 'en');
    console.log(JSON.stringify(site, null, 2));
} else if (command === 'draw') {
    await sketch(file, where ?? 'site.json', values); console.log(where ?? 'site.json');
} else if (command === 'check') {
    const folder = path.dirname(path.resolve(file ?? '.')), { site } = load(file, [folder, path.join(folder, '..', 'public')]);
    console.log(`OK: ${site.pages.length} ${say('páginas', 'pages')}, ${site.languages.join(', ')}`);
} else if (command === 'new') {
    const folder = path.dirname(path.resolve(file ?? '.')), { site, media } = load(file, [folder, path.join(folder, '..', 'public')]), base = values.base ?? 'html';
    if (!("sizes" in JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')))) Model.decorate(site); // escrito à mão ou por uma IA
    if (!Export.BASES.includes(base)) stop(say(`--base tem de ser ${Export.BASES.join(', ')}`, `--base must be ${Export.BASES.join(', ')}`));
    const main = site.languages[0], name = folderName(values.name ?? (typeof site.name === 'object' ? site.name[main] ?? Object.values(site.name)[0] : site.name)) || say('O meu site', 'My site'), target = path.resolve(where ?? '.', name);
    if (existsSync(target)) stop(say(`Já existe ${target}`, `${target} already exists`));
    const tested = !values['no-tests'];
    for (const from of [path.join(ROOT, 'bases', base), ...(tested ? [path.join(ROOT, 'extras', 'tests')] : [])]) for (const entry of readdirSync(from, { recursive: true })) {
        const full = path.join(from, entry);
        if (/(^|[\\/])(node_modules|dist)([\\/]|$)/.test(entry) || !statSync(full).isFile()) continue;
        const to = path.join(target, entry), text = readFileSync(full, 'utf8').replaceAll('{{nome}}', name).replaceAll('{{slug}}', Model.slug(name));
        mkdirSync(path.dirname(to), { recursive: true }); writeFileSync(to, text);
    }
    write(target, { ...Export.docs(base, name, say, tested), ...(tested && { 'web-tests/tests.json': Export.tests(site, say) }), ...made(site, media, base), '.easytp.json': JSON.stringify({ tool: TOOL.id, version: TOOL.version, base }, null, 2) + '\n' });
    console.log(target);
} else if (command === 'update') {
    const target = path.resolve(file ?? '.');
    if (!existsSync(path.join(target, 'site.json')) || !existsSync(path.join(target, 'styles.css'))) stop(say(`${target} não é um site em HTML desta ferramenta. Em React, Vue e Astro não é preciso: basta mudar o src/site.json`, `${target} isn't a plain HTML site from this tool. In React, Vue and Astro you don't need it: just change src/site.json`));
    update(target);
} else if (command === 'colors') {
    const colors = colorsOf(file);
    console.log(colors.map(c => `${c.color}  ${(c.share * 100).toFixed(0)}%`).join('\n'));
    console.log(`\n${say('Sugestão', 'Suggestion')}: ${Object.entries(Palette.arrange(colors)).map(([k, v]) => `--${k} "${v}"`).join(' ')}`);
} else if (command === 'style') {
    if (!values.shuffle && !LOOK_OPTIONS.some(k => values[k] !== undefined)) stop(say('Diz o que queres mudar. Está tudo no help, em “Mudar o aspeto”', 'Say what to change. It is all in help, under “Mudar o aspeto”'));
    restyle(file, values);
} else stop(say(`Não conheço “${command}”. Há new, draw, update, style, colors, check, example e help.`, `Unknown “${command}”. There are new, draw, update, style, colors, check, example and help.`));
