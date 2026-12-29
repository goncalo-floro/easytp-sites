// Põe em bases/ e em extras/ o que se calcula a partir de ui/. Uso: node making/build.mjs
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
for (const name of ['core', 'model', 'html', 'export']) await import(`../ui/${name}.js`);

const root = fileURLToPath(new URL('..', import.meta.url)), ui = name => path.join(root, 'ui', name), text = name => readFileSync(ui(name), 'utf8');
const write = (file, data) => { const at = path.join(root, file); mkdirSync(path.dirname(at), { recursive: true }); writeFileSync(at, data); };
const inside = text('core.js').split('//<<<\n')[1].split('//>>>')[0], names = /return \{ (.*?) \};/.exec(text('core.js').split('//>>>')[1])[1];
const lib = `// O que os blocos precisam para se desenhar: textos na língua certa, ligações, cores e o <head>. Não costuma ser preciso mexer aqui.\n${inside}\nexport { ${names} };\n`;
for (const base of ['react', 'vue', 'astro']) { write(`bases/${base}/src/lib.js`, lib); write(`bases/${base}/src/styles.css`, text('parts/styles.css')); }
write('bases/html/site.js', text('parts/site.js')); write('bases/astro/public/site.js', text('parts/site.js'));
for (const base of ['react', 'vue']) write(`bases/${base}/src/site.js`, text('parts/site.js'));

const example = kind => { const site = Model.create(kind, '{{nome}}'); if (kind === 'blank') site.style = { heading: 'system', body: 'system' }; return site; }; // sem letras, para não sobrarem quando a interface escolhe outras
for (const base of Export.BASES) for (const [file, data] of Object.entries(Export.docs(base, '{{nome}}', pt => pt, true))) write(`bases/${base}/${file}`, data);
// Os exemplos, para quem cria sem abrir a interface.
for (const base of Export.BASES) {
    rmSync(path.join(root, `extras/kind@${base}`), { recursive: true, force: true });
    for (const kind of Model.KINDS) for (const [file, value] of Object.entries(Export.build(example(kind), base, text('parts/styles.css')))) {
        if (file === 'site.js') continue; // já está em bases/html
        const to = `extras/kind@${base}/${kind}/${file}`;
        if (typeof value === 'string') write(to, value); else { mkdirSync(path.dirname(path.join(root, to)), { recursive: true }); cpSync(ui(value.part), path.join(root, to)); }
    }
}
