#!/usr/bin/env node
// Faz um site a partir de um site.json, sem abrir a interface. Uso: node site.mjs help
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { sizeOf } from './cli/media.mjs';
import './ui/core.js';
import './ui/model.js';
import './ui/html.js';
import './ui/export.js';
import './ui/explain.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url)), TOOL = JSON.parse(readFileSync(path.join(ROOT, 'tool.json'), 'utf8'));
const portuguese = /^pt/i.test(process.env.LC_ALL || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale), say = (pt, en) => portuguese ? pt : en;
const stop = text => { console.error(text); process.exit(1); };
const styles = () => readFileSync(path.join(ROOT, 'ui', 'parts', 'styles.css'), 'utf8');

/** Lê e confirma um site.json. folders são os sítios onde podem estar as imagens. */
function load(file, folders) {
    if (!file || !existsSync(file)) stop(say(`Não encontro ${file ?? 'o site.json'}`, `Can't find ${file ?? 'site.json'}`));
    let site;
    try { site = Model.fill(JSON.parse(readFileSync(file, 'utf8'))); } catch (e) { stop(`${file}: ${e.message}`); }
    const problems = Model.problems(site).map(p => Explain(p, say)), media = {};
    if (!problems.length) {
        site.sizes = {};
        for (const name of [...Model.media(site), ...(site.cover ? [site.cover] : [])]) {
            const found = folders.map(f => path.join(f, name)).find(f => existsSync(f));
            if (found) { media[name] = found; const size = /\.(mp4|webm)$/i.test(name) ? null : sizeOf(readFileSync(found)); if (size) site.sizes[name] = size; }
            else if (Object.hasOwn(Model.SIZES, name)) { site.sizes[name] = Model.SIZES[name]; media[name] = path.join(ROOT, 'ui', name); }
            else problems.push(say(`Não encontro a imagem ${name}, ao lado de ${file}`, `Can't find the image ${name}, next to ${file}`));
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

const { values, positionals: [command = 'help', file, where] } = parseArgs({ allowPositionals: true, options: { base: { type: 'string' }, name: { type: 'string' }, help: { type: 'boolean', short: 'h' } } });
if (values.help || command === 'help') console.log(readFileSync(path.join(ROOT, 'GUIDE.md'), 'utf8'));
else if (command === 'example') {
    const kind = file ?? 'portfolio';
    if (!Model.KINDS.includes(kind)) stop(say(`Há estes exemplos: ${Model.KINDS.join(', ')}`, `There are these examples: ${Model.KINDS.join(', ')}`));
    const { sizes, ...site } = Model.create(kind, values.name ?? say('O meu site', 'My site'), portuguese ? 'pt' : 'en');
    console.log(JSON.stringify(site, null, 2));
} else if (command === 'check') {
    const folder = path.dirname(path.resolve(file ?? '.')), { site } = load(file, [folder, path.join(folder, '..', 'public')]);
    console.log(`OK: ${site.pages.length} ${say('páginas', 'pages')}, ${site.languages.join(', ')}`);
} else if (command === 'new') {
    const folder = path.dirname(path.resolve(file ?? '.')), { site, media } = load(file, [folder, path.join(folder, '..', 'public')]), base = values.base ?? 'html';
    if (!("sizes" in JSON.parse(readFileSync(file, 'utf8')))) Model.decorate(site); // escrito à mão ou por uma IA
    if (!Export.BASES.includes(base)) stop(say(`--base tem de ser ${Export.BASES.join(', ')}`, `--base must be ${Export.BASES.join(', ')}`));
    const main = site.languages[0], name = values.name ?? (typeof site.name === 'object' ? site.name[main] ?? Object.values(site.name)[0] : site.name), target = path.resolve(where ?? '.', name);
    if (/[<>:"/\\|?*\u0000-\u001f]|^\.|[. ]$/.test(name) || !name) stop(say(`“${name}” não serve para nome de uma pasta. Usa --name`, `“${name}” can't be a folder name. Use --name`));
    if (existsSync(target)) stop(say(`Já existe ${target}`, `${target} already exists`));
    const from = path.join(ROOT, 'bases', base);
    for (const entry of readdirSync(from, { recursive: true })) {
        const full = path.join(from, entry);
        if (/(^|[\\/])(node_modules|dist)([\\/]|$)/.test(entry) || !statSync(full).isFile()) continue;
        const to = path.join(target, entry), text = readFileSync(full, 'utf8').replaceAll('{{nome}}', name).replaceAll('{{slug}}', Model.slug(name));
        mkdirSync(path.dirname(to), { recursive: true }); writeFileSync(to, text);
    }
    write(target, { ...Export.docs(base, name, say), ...made(site, media, base), '.easytp.json': JSON.stringify({ tool: TOOL.id, version: TOOL.version, base }, null, 2) + '\n' });
    console.log(target);
} else if (command === 'update') {
    const target = path.resolve(file ?? '.');
    if (!existsSync(path.join(target, 'site.json')) || !existsSync(path.join(target, 'styles.css'))) stop(say(`${target} não é um site em HTML desta ferramenta. Em React, Vue e Astro não é preciso: basta mudar o src/site.json`, `${target} isn't a plain HTML site from this tool. In React, Vue and Astro you don't need it: just change src/site.json`));
    const { site, media } = load(path.join(target, 'site.json'), [target]), files = made(site, media, 'html');
    let gone = 0;
    for (const folder of ['.', ...Model.LANGUAGES]) if (existsSync(path.join(target, folder))) for (const name of readdirSync(path.join(target, folder))) { // só as páginas que ele próprio escreveu
        const page = path.posix.join(folder, name);
        if (name.endsWith('.html') && !(page in files) && /^<!DOCTYPE html>\n<html lang="\w+" data-look=/.test(readFileSync(path.join(target, page), 'utf8'))) { rmSync(path.join(target, page)); gone++; }
    }
    write(target, files);
    console.log(`${target}: ${Core.allPages(site).length} ${say('páginas escritas', 'pages written')}, ${gone} ${say('apagadas', 'deleted')}`);
} else stop(say(`Não conheço “${command}”. Há new, update, check, example e help.`, `Unknown “${command}”. There are new, update, check, example and help.`));
