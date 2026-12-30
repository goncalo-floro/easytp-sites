# The short file that describes a website

Write only the content. The look, phones, dark mode, languages, visit counter and publishing already exist.

## Example

```json
{
  "name": "Village Bread",
  "description": { "en": "Slow-fermented bread, every day.", "pt": "Pão de fermentação lenta, todos os dias." },
  "languages": ["en", "pt"],
  "look": "jardim",
  "pages": [
    { "title": { "en": "Home", "pt": "Início" }, "blocks": [
      { "type": "hero", "title": { "en": "Freshly baked bread", "pt": "Pão acabado de fazer" }, "text": { "en": "We open at 7am.", "pt": "Abrimos às 7h." }, "buttons": [{ "text": { "en": "Find us", "pt": "Onde estamos" }, "url": "page:contact" }] },
      { "type": "numbers", "tone": "tint", "items": [{ "value": "24h", "label": { "en": "of fermentation", "pt": "de fermentação" } }] }
    ] },
    { "id": "contact", "title": { "en": "Contact", "pt": "Contacto" }, "blocks": [{ "type": "contact", "title": { "en": "Talk to us", "pt": "Fala connosco" }, "email": "hello@example.com" }] }
  ]
}
```

## Rules

- **Texts:** a plain text serves every language, or write `{ "en": "...", "pt": "..." }`. What is missing shows in the first language of `languages`. There are `pt`, `en`, `es`, `fr`, `de`, `it`, `nl` and `pl`.
- **In the `text` and `answer` fields:** `**bold**`, `[link](address)`, lines that start with `- ` make a list, and an empty line starts a paragraph.
- **Addresses:** `https://...`, an email, `page:id` for another page, `page:id#block` or `#block` for a block, or a folder you put next to the pages, such as `play/index.html`.
- **Only one page?** Put `blocks` at the top, without `pages`.

## The site

| Field | What it is |
|---|---|
| `name`, `description`, `footer` | The name, one sentence for search engines and for people who share it, and the footer |
| `look` | `estudio` (light and calm), `cartaz` (huge letters), `jornal` (serif), `arcada` (game, dark), `jardim` (round), `festa` (bright yellow) |
| `style` | Only what changes in the look: `accent`, `spark` (the second color), `bg`, `tint` (the soft background) and `ink` (colors such as `"#22aa88"`), `heading` and `body` (`figtree`, `archivo`, `newsreader`, `bricolage`, `pixelify`, `system`), `radius` (0 to 40), `dark` (the same five colors for dark mode: without it they are worked out), `mode` (`auto`, `light`, `dark`) |
| `motion` | How blocks come in: `none`, `fade`, `rise`, `slide`, `zoom` or `pop`. A block can have its own |
| `address` | The final address, with `https://`. It helps search engines join the languages |
| `counter` | A name only this site uses, such as `"village-bread-7k2"`, turns on the visit counter. Leave it out for none |
| `pages` | Each has `id` (the file name), `title`, `description` and `blocks`. The first one is the entrance |

## Blocks

All of them accept `tone` (`plain`, `tint`, `strong`), `id` and, on sites with one page, `menu`: the name they have in the menu.

| `type` | Fields |
|---|---|
| `hero` | `title`, `text`, `buttons` [`text`, `url`], `image`, `alt`, `art`, `layout` (`side`, `center`, `cover`) |
| `text` | `title`, `text` |
| `split` | `title`, `text`, `buttons` [`text`, `url`], `image`, `alt`, `art`, `layout` (`right`, `left`: the side of the picture) |
| `cards` | `title`, `text`, `items` [`title`, `text`, `image`, `alt`, `icon`, `tags` separated by commas, `url`, `link`: the text of the link] |
| `gallery` | `title`, `items` [`image`, `alt`, `caption`] |
| `video` | `title`, `url` (YouTube, Vimeo or `videos/file.mp4`), `text` |
| `timeline` | `title`, `items` [`when`, `title`, `text`] |
| `numbers` | `title`, `items` [`value`, `label`]. Also good for day, time and place |
| `quote` | `text`, `author` |
| `faq` | `title`, `items` [`question`, `answer`] |
| `contact` | `title`, `text`, `email`, `links` [`text`, `url`] |

**Loose shapes** behind any block: `"shapes": ["star", "ring"]` places them by itself, or `{ "kind": "star", "x": 90, "y": 20, "size": 12, "color": "spark", "motion": "float", "grab": true }`. `x`, `y` and `size` are percentages of the block. `kind`: `circle`, `ring`, `square`, `triangle`, `half`, `blob`, `star`, `spark`, `flower`, `heart`, `cross`, `dots`, `wave`, `zigzag`, `rainbow`. `color`: `accent`, `spark`, `soft`, `ink`. `motion`: `none`, `float`, `sway`, `spin`, `pulse`, `bounce`, `drift`, `follow` (the mouse), `scroll`. With `grab`, visitors can pick it up and throw it. Three or four in a block are enough.

**Drawings**, in the colors of the site, for blocks without a picture. `art` is one of `cafe`, `food`, `shop`, `tech`, `music`, `party`, `nature`, `home`, `travel`, `photo`, `book`, `sport`, `tools`, `shapes`, `game`. `icon` is one of `coffee`, `bread`, `food`, `cake`, `drink`, `leaf`, `sun`, `umbrella`, `clock`, `calendar`, `place`, `home`, `shop`, `bag`, `truck`, `money`, `gift`, `heart`, `star`, `spark`, `check`, `shield`, `bolt`, `people`, `chat`, `mail`, `phone`, `globe`, `code`, `chart`, `tools`, `design`, `camera`, `music`, `game`, `book`, `school`, `health`, `sport`, `car`, `paw`, `wifi`. If you leave them all out, the editor chooses from the words in the site. An empty text means none.

Colors adjust themselves so that text is always readable, so any color works.

## Pictures

Leave them out unless the person already has the files: the editor has a place for each one, and the person adds them there. If the person does have them, write `"image": "images/photo.jpg"`, with `alt` saying what it shows. The editor then asks for those files.
