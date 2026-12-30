# Fazer um site a partir de um `site.json`

Escreves só o conteúdo. O aspeto, o telemóvel, o modo escuro, as línguas, o contador e a publicação já vêm feitos.

```bash
node site.mjs example portfolio > site.json     # um ponto de partida: portfolio, project, game, event ou blank
node site.mjs check site.json                   # o que está mal, e o que falta traduzir
node site.mjs new site.json --base react        # html, react, vue ou astro. Cria uma pasta com o nome do site
node site.mjs update "O meu site"               # só em html: volta a escrever as páginas
```

De fora do repositório é `npx -y github:goncalo-floro/easytp-sites` em vez de `node site.mjs`. Em React, Vue e Astro, o `site.json` vai para `src/`, e basta mudá-lo.

## A partir de um desenho

```bash
node site.mjs new esboco.jpg                                  # uma fotografia de um papel, ou um PNG: faz logo o site
node site.mjs new esboco.jpg --names "coisas=galeria"          # quando uma caixa saiu outra coisa
node site.mjs draw esboco.jpg site.json                       # só a descrição, para mudar antes
```

Cada caixa passa a um bloco. As palavras do costume (menu, título, imagem, botão, cartões, galeria, texto, vídeo, números, citação, programa, perguntas, contacto, rodapé) dizem o que lá vai, e qualquer outro texto fica escrito no site. **Não abras a imagem:** o comando diz em poucas linhas o que percebeu. Os textos que faltam ficam com um exemplo, para trocar no `site.json`.

## Confirmar

Cada site já leva os seus testes. Dentro da pasta do site, `node web-tests/run.mjs` abre as páginas todas e diz em poucas linhas o que está mal: ligações partidas, erros, menus que não abrem, textos que mal se leem, coisas que não cabem num telemóvel. Não escrevas testes para isso nem abras o site só para ver. No GitHub correm sozinhos a cada mudança. Para um site sem eles, `--no-tests`.

## Mudar o aspeto

Para dar uma letra, um logótipo ou cores ao site, não copies ficheiros nem mexas no JSON à mão. O `style` põe tudo no sítio, e num site em HTML volta a escrever as páginas. Serve para um `site.json` ou para a pasta de um projeto.

```bash
node site.mjs style "O meu site" --font "Letra.ttf" --logo logo.png    # copia e aplica
node site.mjs style "O meu site" --shuffle --keep accent               # cores novas, menos a principal
node site.mjs style "O meu site" --accent "#c2410c" --dark-bg "#1a1008" --save-theme tema.json
node site.mjs style "O meu site" --colors-from foto.jpg                 # as cores de uma imagem
node site.mjs colors foto.jpg                                          # só dizer quais são, para escolher
node site.mjs style "Outro site" --theme tema.json                     # o mesmo aspeto noutro site
```

| | |
|---|---|
| `--font`, `--heading`, `--body` | Um ficheiro WOFF2, WOFF, TTF ou OTF, ou uma das que já vêm. `--font` muda as duas |
| `--logo`, `--cover` | Uma imagem, ou um endereço `https://` |
| `--accent`, `--spark`, `--bg`, `--tint`, `--ink` | As cores. Com `--dark-` antes, as do modo escuro |
| `--palette 1` a `10`, `--shuffle`, `--keep` | Uma paleta pronta, ou cores ao acaso que ficam bem juntas |
| `--colors-from` | Tira as cores de um PNG ou JPG e põe cada uma onde fica melhor. **Não abras a imagem para isto:** `colors` diz os códigos, e gasta muito menos |
| `--look`, `--mode`, `--radius` | O estilo, claro ou escuro, e os cantos |
| `--theme`, `--save-theme` | Usar ou guardar um tema num ficheiro |

## Exemplo

```json
{
  "name": "Pão da Vila",
  "description": { "pt": "Pão de fermentação lenta, todos os dias.", "en": "Slow-fermented bread, every day." },
  "languages": ["pt", "en"],
  "look": "jardim",
  "pages": [
    { "title": { "pt": "Início", "en": "Home" }, "blocks": [
      { "type": "hero", "title": { "pt": "Pão acabado de fazer", "en": "Freshly baked bread" }, "text": { "pt": "Abrimos às 7h.", "en": "We open at 7am." }, "buttons": [{ "text": { "pt": "Onde estamos", "en": "Find us" }, "url": "page:contacto" }] },
      { "type": "numbers", "tone": "tint", "items": [{ "value": "24h", "label": { "pt": "de fermentação", "en": "of fermentation" } }] }
    ] },
    { "id": "contacto", "title": { "pt": "Contacto", "en": "Contact" }, "blocks": [{ "type": "contact", "title": { "pt": "Fala connosco", "en": "Talk to us" }, "email": "ola@exemplo.pt" }] }
  ]
}
```

## Regras

- **Textos:** um texto simples serve para todas as línguas, ou `{ "pt": "...", "en": "..." }`. O que faltar aparece na primeira língua de `languages`. Há `pt`, `en`, `es`, `fr`, `de`, `it`, `nl` e `pl`.
- **Nos campos `text` e `answer`:** `**negrito**`, `[ligação](endereço)`, linhas começadas por `- ` fazem uma lista, e uma linha vazia faz um parágrafo.
- **Endereços:** `https://...`, um email, `page:id` para outra página, `page:id#bloco` ou `#bloco` para um bloco, ou uma pasta que ponhas ao lado das páginas, como `jogar/index.html`.
- **Imagens:** ficam em `images/`, ao lado do `site.json`, e escreve-se `"image": "images/foto.jpg"`, com `alt` a dizer o que mostra.
- **Só uma página?** Podes pôr `blocks` logo no princípio, sem `pages`.

## O site

| | |
|---|---|
| `name`, `description`, `footer` | O nome, uma frase para o Google e para quem partilha, e o rodapé |
| `look` | `estudio` (claro e calmo), `cartaz` (letras enormes), `jornal` (com serifa), `arcada` (jogo, escuro), `jardim` (redondo), `festa` (amarelo vivo) |
| `style` | Só o que mudar no estilo: `accent`, `spark` (a segunda cor), `bg`, `tint` (o fundo suave), `ink` (`"#rrggbb"`), `dark` (as mesmas cinco, para o modo escuro: sem ele, calculam-se), `heading` e `body` (`figtree`, `archivo`, `newsreader`, `bricolage`, `pixelify`, `system`, ou uma de `fonts`), `radius` (0 a 40), `mode` (`auto`, `light`, `dark`) |
| `motion` | Como os blocos aparecem: `none`, `fade`, `rise`, `slide`, `zoom` ou `pop`. Um bloco pode ter o seu |
| `address` | O endereço final, com `https://`. Serve para o Google juntar as línguas |
| `cover` | A imagem que aparece quando alguém partilha. Precisa de `address`, e tem de ser PNG ou JPG |
| `logo` | Uma imagem, como `images/logo.svg`, que aparece em vez do nome |
| `fonts` | Letras tuas: `[{ "id": "minha", "name": "Minha", "file": "fonts/minha.woff2" }]`, em WOFF2, WOFF, TTF ou OTF, ao lado do `site.json` |
| `counter` | Um nome só deste site, como `"pao-da-vila-7k2"`, liga o contador de visitas. Vazio, não há |
| `pages` | `id` (o nome do ficheiro), `title`, `description` e `blocks`. A primeira é a entrada |

## Blocos

Todos aceitam `tone` (`plain`, `tint`, `strong`), `id` e, nos sites de uma página só, `menu`: o nome com que aparecem no menu.

| `type` | Campos |
|---|---|
| `hero` | `title`, `text`, `buttons` [`text`, `url`], `image`, `alt`, `art`, `layout` (`side`, `center`, `cover`) |
| `text` | `title`, `text` |
| `split` | `title`, `text`, `buttons` [`text`, `url`], `image`, `alt`, `art`, `layout` (`right`, `left`: o lado da imagem) |
| `cards` | `title`, `text`, `items` [`title`, `text`, `image`, `alt`, `icon`, `tags` separadas por vírgulas, `url`, `link`: o texto da ligação] |
| `gallery` | `title`, `items` [`image`, `alt`, `caption`] |
| `video` | `title`, `url` (YouTube, Vimeo ou `videos/ficheiro.mp4`), `text` |
| `timeline` | `title`, `items` [`when`, `title`, `text`] |
| `numbers` | `title`, `items` [`value`, `label`]. Também serve para dia, hora e sítio |
| `quote` | `text`, `author` |
| `faq` | `title`, `items` [`question`, `answer`] |
| `contact` | `title`, `text`, `email`, `links` [`text`, `url`] |

**Formas soltas** por trás de qualquer bloco: `"shapes": ["star", "ring"]` espalha-as sozinhas, ou `{ "kind": "star", "x": 90, "y": 20, "size": 12, "color": "spark", "motion": "float", "grab": true }`. `x`, `y` e `size` são percentagens do bloco. `kind`: `circle`, `ring`, `square`, `triangle`, `half`, `blob`, `star`, `spark`, `flower`, `heart`, `cross`, `dots`, `wave`, `zigzag`, `rainbow`, ou `image` em vez dele. `color`: `accent`, `spark`, `soft`, `ink` ou `#rrggbb`. `motion`: `none`, `float`, `sway`, `spin`, `pulse`, `bounce`, `drift`, `follow` (o rato), `scroll`. Com `grab`, quem visita pode agarrá-la e atirá-la. `turn` inclina e `front` põe-na à frente do texto. Três ou quatro num bloco chegam.

**Desenhos**, nas cores do site, para o que não tem imagem. `art` é um destes: `cafe`, `food`, `shop`, `tech`, `music`, `party`, `nature`, `home`, `travel`, `photo`, `book`, `sport`, `tools`, `shapes`, `game`. `icon` é um destes: `coffee`, `bread`, `food`, `cake`, `drink`, `leaf`, `sun`, `umbrella`, `clock`, `calendar`, `place`, `home`, `shop`, `bag`, `truck`, `money`, `gift`, `heart`, `star`, `spark`, `check`, `shield`, `bolt`, `people`, `chat`, `mail`, `phone`, `globe`, `code`, `chart`, `tools`, `design`, `camera`, `music`, `game`, `book`, `school`, `health`, `sport`, `car`, `paw`, `wifi`. Se não puseres nenhum, a ferramenta escolhe-os pelas palavras do site. Um texto vazio quer dizer que não se quer.

As cores acertam-se sozinhas para o texto se ler sempre, por isso podes escolher qualquer uma. Não inventes testemunhos, números nem clientes: se não os tiveres, deixa o bloco de fora.
