# Sites

Uma ferramenta para o [Easy Templates](https://github.com/goncalo-floro/easy_templates) que faz o teu site: escreves os textos, vês logo como fica, e levas um projeto pronto para o GitHub Pages.

### [▶ Abrir o Sites](https://goncalo-floro.github.io/easytp-sites/) · [Instalar no Claude](https://claude.ai/customize/plugins/id/c4c1d2b2-914c-4527-be76-0c4a9a26fb6d%40anthropic-plugin-directory?via=directory)

![A interface, com o site ao lado](demo/interface.png)

## O que traz

- **A partir de um desenho:** desenhas as caixas num papel, escreves o que é cada uma, e a fotografia passa a um site. Quem a lê é o [Rabisco](https://github.com/goncalo-floro/easytp-scribble), que já vem dentro.
- **Exemplos para começar:** portfólio ou CV, projeto ou app, jogo, evento, ou uma página em branco.
- **Onze blocos:** abertura, texto, texto e imagem, cartões, galeria, vídeo, datas, números, citação, perguntas e contacto. Uma ou várias páginas.
- **Desenhos já prontos:** 15 ilustrações e 42 ícones, nas cores do teu site. Num site escrito por uma IA escolhem-se sozinhos, pelas palavras.
- **Várias línguas:** o site abre na de quem o visita, e a ferramenta diz o que falta traduzir.
- **As tuas cores:** baralha até gostares, prende as que queres manter, tira-as de uma imagem, ou cria os teus temas e guarda-os para outros sites.
- **Movimento:** os blocos podem aparecer a subir, dos lados ou a saltar, e há 15 formas para arrastar para onde quiseres. Flutuam, rodam, seguem o rato, e quem visita pode agarrá-las e atirá-las.
- **Ecrã inteiro:** usa o teu site como se já estivesse publicado, com os botões, o menu e as línguas a funcionar.
- **O que é teu:** letras, logótipo, imagens, GIFs e vídeos.
- **Claro e escuro, computador e telemóvel**, sem fazeres nada. As cores acertam-se para o texto se ler sempre.
- **Contador de visitas**, se quiseres, sem precisar de conta.

![Um desenho num papel, e o site que saiu dele](demo/desenho.png)
![Os seis estilos](demo/estilos.png)
![Baralhar as cores do site](demo/cores.png)

## Usar

```bash
easytp install sites
easytp sites                               # abre a interface
easytp sites new "O meu site" --base react  # cria logo o exemplo
easytp help sites                     # os comandos todos
```

Também dá na app, em **Ferramentas**, ou [no browser](https://goncalo-floro.github.io/easytp-sites/), sem instalar nada.

Com um desenho: `node site.mjs new esboco.jpg`.

## Exportar

A página é igual em todos. Muda só o que está por trás:

| | Para quem | Precisas de |
|---|---|---|
| **HTML simples** | Quem só quer o site feito. Abre com dois cliques | Nada |
| **React** | Quem quer continuar em React, com o Vite | [Node.js](https://nodejs.org) 24 e bases de React |
| **Vue** | O mesmo, em Vue | Node.js 24 e bases de Vue |
| **Astro** | Componentes, mas com a página já feita em HTML: abre mais depressa e o Google lê-a melhor | Node.js 24 e bases de HTML |

Em React, Vue e Astro, cada bloco é um componente e o conteúdo está todo em `src/site.json`. Cada projeto traz um `README.md` com os passos para publicar, e a publicação já preparada.

## Fazer um site com uma IA, ou só com texto

O site inteiro é um ficheiro curto:

```bash
npx -y github:goncalo-floro/easytp-sites help guide                      # o guia
npx -y github:goncalo-floro/easytp-sites example portfolio > site.json  # um ponto de partida
npx -y github:goncalo-floro/easytp-sites new site.json --base astro     # html, react, vue ou astro
```

Também dá para mudar só o aspeto: `style "O meu site" --font Letra.ttf --shuffle` copia a letra, escolhe cores e volta a escrever as páginas.

O formato está em [GUIDE.md](GUIDE.md). O comando diz onde está cada erro e o que falta traduzir.

Não tens onde correr comandos? Pede a uma IA que escreva esse ficheiro, com o guia [FORMAT.md](FORMAT.md), e no site escolhe **Abrir ou recomeçar**: abre-se o ficheiro ou cola-se o texto. Se tiver erros, o site diz quais são.

<details>
<summary><b>Para quem mexe nesta ferramenta</b></summary>

- `ui/core.js` calcula textos, ligações e cores, e vai igual para os projetos como `src/lib.js`. `ui/html.js` desenha as páginas, e `bases/` tem os mesmos blocos em React, Vue e Astro.
- Depois de mudares `ui/`, corre `node making/build.mjs`. `node making/lang.mjs` diz o que falta traduzir na interface.
- `python tests/bases.py` cria o mesmo site nos quatro e confirma que as páginas são iguais, elemento a elemento. Há também `tests/command.py` e `tests/ui.py`.
- **Versão nova:** muda-a em `tool.json` e `package.json`, e publica uma release com esse número. Se os testes passarem, vai sozinha para o site e para a lista do Easy Templates.

As letras têm a licença OFL (`ui/fonts/OFL.txt`).

</details>
