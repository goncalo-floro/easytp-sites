"use strict";
// Junta os ficheiros de um projeto. É igual na interface e no comando: só muda de onde se lê cada ficheiro.
globalThis.Export = (() => {
  const BASES = ["html", "react", "vue", "astro"];
  /** { caminho no projeto: texto, ou { part } para um ficheiro da ferramenta, ou { media } para um da pessoa }. */
  function build(site, base, styles) {
    const { assets = {}, ...own } = site, files = {}, web = base === "html" ? "" : "public/", src = base === "html" ? "" : "src/", clean = { ...own, sizes: Object.fromEntries(Object.entries(site.sizes ?? {}).filter(([f]) => Model.files(site).includes(f))) };
    files[`${src}site.json`] = JSON.stringify(clean, null, 2) + "\n";
    if (base === "html") {
      for (const { page, lang, file } of Core.allPages(site)) files[file] = Html.page(site, page, lang);
      files["site.js"] = { part: "parts/site.js" };
      files["styles.css"] = `${Core.theme(site)}\n${styles}`;
    }
    for (const font of Core.fontFiles(site)) files[`${web}fonts/${font}`] = { part: `fonts/${font}` };
    if (Core.fontFiles(site).length) files[`${web}fonts/OFL.txt`] = { part: "fonts/OFL.txt" };
    for (const file of Model.files(site)) files[web + file] = Object.hasOwn(Model.SIZES, file) && !assets[file] ? { part: file } : { media: file };
    return files;
  }
  /** O que cada um é e o que a pessoa precisa: [nome, para quem, o que instalar]. say(pt, en) escolhe a língua. */
  const about = say => ({
    html: [say("HTML simples", "Plain HTML"), say("Abre com dois cliques e serve em qualquer alojamento. É o mais fácil.", "Opens with a double click and works on any host. The easiest."), say("Nada. Só um browser.", "Nothing. Just a browser.")],
    react: ["React", say("Para quem quer continuar a programar em React. Usa o Vite.", "For carrying on in React. Uses Vite."), say("Node.js 24, um editor de código e bases de JavaScript e React.", "Node.js 24, a code editor and some JavaScript and React.")],
    vue: ["Vue", say("O mesmo, em Vue. Usa o Vite.", "The same, in Vue. Uses Vite."), say("Node.js 24, um editor de código e bases de JavaScript e Vue.", "Node.js 24, a code editor and some JavaScript and Vue.")],
    astro: ["Astro", say("Componentes como no React, mas a página sai em HTML já feito: abre mais depressa e o Google lê-a melhor.", "Components like in React, but the page comes out as finished HTML: it opens faster and Google reads it better."), say("Node.js 24, um editor de código e bases de HTML e JavaScript.", "Node.js 24, a code editor and some HTML and JavaScript.")]
  });
  /** O README e o guia para uma IA, em português ou em inglês. */
  /** A lista de testes de um site: as páginas todas já se veem sozinhas, falta só trocar de língua. Não fala dos textos, para não falhar quando a pessoa os muda. */
  function tests(site, say) {
    const [main, ...others] = site.languages, first = Core.allPages(site).filter(p => p.page === site.pages[0]), at = lang => `/${first.find(p => p.lang === lang).file.replace(/index\.html$/, "")}`;
    return JSON.stringify({ speak: say("pt", "en"), tests: others.length ? [{ name: say("Mudar para {l} e voltar", "Switch to {l} and back"), each: others.map(l => ({ l: l.toUpperCase(), p: at(l) })), do: ["open /", "click [data-language=\"{l}\" i]", "address {p}", `click [data-language="${main}"]`, "gone html[lang=\"{l}\" i]"] }] : [] }, null, 2) + "\n";
  }
  function docs(base, name, say, tested = false) {
    const html = base === "html", site = html ? "site.json" : "src/site.json", kind = about(say)[base], ext = { react: "jsx", vue: "vue", astro: "astro" }[base], page = { react: "Page.jsx", vue: "Page.vue", astro: "Page.astro" }[base], pub = html ? "" : "public/";
    const see = html ? say("Abre o `index.html` com dois cliques.", "Double-click `index.html`.") : say("Precisas do [Node.js](https://nodejs.org) 24. Na pasta do projeto:\n\n```bash\nnpm install     # só da primeira vez\nnpm run dev     # abre o endereço que aparecer, e as mudanças veem-se logo\nnpm run build   # faz a versão final, em dist/\n```", "You need [Node.js](https://nodejs.org) 24. In the project folder:\n\n```bash\nnpm install     # first time only\nnpm run dev     # open the address it shows; changes appear right away\nnpm run build   # makes the final version, in dist/\n```");
    const change = html ? say("Volta a abrir o `site.json` na ferramenta **Sites**, em **Abrir ou recomeçar**, muda o que quiseres e exporta outra vez. Também podes mexer nos `.html` e no `styles.css` à mão, mas exportar de novo faz ficheiros novos.", "Open `site.json` again in the **Sites** tool, under **Open or start over**, change what you like and export again. You can also edit the `.html` files and `styles.css` by hand, but exporting again makes new files.")
      : say(`Os textos, as páginas, as cores e as línguas estão todos em \`${site}\`. Cada bloco é um componente em \`src/blocks/\`, e a forma deles está em \`src/styles.css\`.`, `Texts, pages, colors and languages are all in \`${site}\`. Each block is a component in \`src/blocks/\`, and how they look is in \`src/styles.css\`.`);
    const readme = `# ${name}\n\n${say("Um site feito com a ferramenta", "A website made with the")} [Sites](https://github.com/goncalo-floro/easytp-sites)${say(`, em ${kind[0]}.`, ` tool, in ${kind[0]}.`)}\n\n## ${say("Ver", "See it")}\n\n${see}\n\n## ${say("Mudar", "Change it")}\n\n${change}\n\n## ${say("Publicar no GitHub Pages", "Publish on GitHub Pages")}\n\n${say("1. Cria um repositório no GitHub e envia para lá esta pasta, no ramo `main`.\n2. Nele, abre **Settings > Pages** e escolhe **GitHub Actions** em **Source**.\n3. Abre **Actions > Publicar** e carrega em **Run workflow**. A partir daí, publica-se sozinho sempre que envias uma mudança.", "1. Create a repository on GitHub and push this folder to it, on the `main` branch.\n2. There, open **Settings > Pages** and choose **GitHub Actions** as the **Source**.\n3. Open **Actions > Publicar** and press **Run workflow**. From then on it publishes itself whenever you push a change.")}\n\n${say("Se o repositório se chamar `o-teu-nome.github.io`, o endereço é esse mesmo. Senão, é `o-teu-nome.github.io/repositorio`.", "If the repository is called `your-name.github.io`, that is the address. Otherwise it is `your-name.github.io/repository`.")}\n`;
    const agents = say(`# Guia para quem mexe neste site com uma IA

O conteúdo está todo em \`${site}\`: páginas, blocos, textos em cada língua, cores e letras. **Quase tudo se faz só aí.** O formato está no \`GUIDE.md\` de https://github.com/goncalo-floro/easytp-sites.

\`\`\`bash
npx -y github:goncalo-floro/easytp-sites check ${site}   # diz o que está mal e o que falta traduzir
npx -y github:goncalo-floro/easytp-sites style . --font Letra.ttf --shuffle   # letra, logótipo, cores e temas: ver help style
${html ? "npx -y github:goncalo-floro/easytp-sites update .            # volta a escrever as páginas a partir do site.json" : "npm run build                                                 # tem de acabar sem erros"}
\`\`\`
`, `# Guide for working on this site with an AI

All the content is in \`${site}\`: pages, blocks, texts in each language, colors and fonts. **Almost everything is done there.** The format is in \`GUIDE.md\` at https://github.com/goncalo-floro/easytp-sites.

\`\`\`bash
npx -y github:goncalo-floro/easytp-sites check ${site}   # says what is wrong and what is not translated
npx -y github:goncalo-floro/easytp-sites style . --font Font.ttf --shuffle     # font, logo, colors and themes: see help
${html ? "npx -y github:goncalo-floro/easytp-sites update .            # writes the pages again from site.json" : "npm run build                                                 # must finish without errors"}
\`\`\`
`) + (html ? say("\nOs `.html` e o `styles.css` são escritos pelo `update`: não os mudes à mão. As imagens ficam em `images/`.\n", "\nThe `.html` files and `styles.css` are written by `update`: don't edit them by hand. Images go in `images/`.\n")
      : say(`
| Para mudar | Abre só |
|---|---|
| Textos, páginas, línguas, cores | \`src/site.json\` |
| Um bloco | \`src/blocks/Nome.${ext}\`. Um tipo novo junta-se em \`src/blocks/index.js\` |
| Cabeçalho e rodapé | \`src/${page}\` |
| Aspeto | \`src/styles.css\`, com as variáveis do tema: \`--bg\`, \`--ink\`, \`--soft\`, \`--line\`, \`--tint\`, \`--link\`, \`--strong\`, \`--on-strong\` |
| Imagens e letras | \`public/images/\` e \`public/fonts/\` |

Cada bloco recebe \`v\` (textos e ligações: \`v.t(texto)\`, \`v.rich(texto)\`, \`v.href(url)\`, \`v.src(imagem)\`), \`b\` (o bloco em \`site.json\`) e \`i\` (a posição). Não costuma ser preciso ler \`src/lib.js\`.${ext === "astro" ? "" : " As páginas `.html` da raiz e o `src/theme.css` são escritos pelo `pages.js`: não os mudes."}
`, `
| To change | Open only |
|---|---|
| Texts, pages, languages, colors | \`src/site.json\` |
| A block | \`src/blocks/Name.${ext}\`. Add a new type in \`src/blocks/index.js\` |
| Header and footer | \`src/${page}\` |
| Looks | \`src/styles.css\`, with the theme variables: \`--bg\`, \`--ink\`, \`--soft\`, \`--line\`, \`--tint\`, \`--link\`, \`--strong\`, \`--on-strong\` |
| Images and fonts | \`public/images/\` and \`public/fonts/\` |

Each block gets \`v\` (texts and links: \`v.t(text)\`, \`v.rich(text)\`, \`v.href(url)\`, \`v.src(image)\`), \`b\` (the block in \`site.json\`) and \`i\` (its position). You rarely need to read \`src/lib.js\`.${ext === "astro" ? "" : " The root `.html` pages and `src/theme.css` are written by `pages.js`: don't edit them."}
`));
    const more = tested ? say(`\n## Testes\n\nA cada mudança que envias, o GitHub abre o site no Chrome, no Firefox e no motor do Safari, e diz em **Actions** se há ligações partidas, erros, textos que mal se leem ou coisas que não cabem num telemóvel. No computador é \`node web-tests/run.mjs\`. Se não os quiseres, apaga a pasta \`web-tests\` e o ficheiro \`.github/workflows/web-tests.yml\`.\n`, `\n## Tests\n\nOn each change you push, GitHub opens the site in Chrome, Firefox and Safari's engine, and says in **Actions** if there are broken links, errors, texts that are hard to read or things that don't fit on a phone. On your computer it is \`node web-tests/run.mjs\`. If you don't want them, delete the \`web-tests\` folder and the file \`.github/workflows/web-tests.yml\`.\n`) : "";
    const guide = tested ? say(`\nDepois de uma mudança, \`node web-tests/run.mjs\` diz em poucas linhas o que ficou mal em qualquer página: não é preciso abrir o site nem escrever testes para isso. Se o site tiver regras próprias, escrevem-se em \`web-tests/tests.json\`, como diz o \`web-tests/AGENTS.md\`.\n`, `\nAfter a change, \`node web-tests/run.mjs\` says in a few lines what went wrong on any page: no need to open the site or write tests for that. If the site has rules of its own, they go in \`web-tests/tests.json\`, as \`web-tests/AGENTS.md\` says.\n`) : "";
    return { "README.md": readme + more, "AGENTS.md": agents + guide, "CLAUDE.md": "@AGENTS.md\n" };
  }
  return { BASES, build, about, docs, tests };
})();
