// Escreve o que o Vite precisa a partir de src/site.json: uma página .html por cada página e língua, e o src/theme.css.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { WORDS, allPages, head, theme, view } from './src/lib.js';

const MARK = '<!-- Escrito por pages.js a partir de src/site.json: muda lá. -->';
const change = (file, text) => { if (!existsSync(file) || readFileSync(file, 'utf8') !== text) { mkdirSync(path.dirname(file), { recursive: true }); writeFileSync(file, text); } };

export function write() {
  const site = JSON.parse(readFileSync('src/site.json', 'utf8')), pages = allPages(site);
  for (const { page, lang, file } of pages) {
    const v = view(site, page, lang);
    change(file, `<!DOCTYPE html>\n${MARK}\n<html lang="${lang}" data-look="${v.look}" data-page="${page.id}">\n<head>\n  ${head(v).join('\n  ')}\n</head>\n<body>\n<div id="root"></div>\n<script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n`);
  }
  change('src/theme.css', theme(site, '/fonts/'));
  for (const folder of ['.', ...Object.keys(WORDS)]) if (existsSync(folder)) for (const name of readdirSync(folder)) { // as páginas que já não existem
    const file = path.posix.join(folder, name);
    if (name.endsWith('.html') && !pages.some(p => p.file === file) && readFileSync(file, 'utf8').includes(MARK)) rmSync(file);
  }
  return pages.map(p => p.file);
}

/** Volta a escrevê-las sempre que o site.json muda, com o npm run dev ligado. */
export const pages = () => ({
  name: 'site-pages',
  config: () => ({ build: { rollupOptions: { input: write() } } }),
  configureServer(server) { server.watcher.on('change', file => { if (path.basename(file) === 'site.json') { write(); server.ws.send({ type: 'full-reload' }); } }); }
});
