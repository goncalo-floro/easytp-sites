This tool makes the whole website: the look, phones, dark mode, languages, visit counter, tests and publishing are already made, and tested on every release of the tool. Don't read the tool's code or the finished pages, and don't write tests for those things.

## From a drawing or a photo

Don't open the picture, and don't read the help. One command reads the handwriting, turns each box into a block and makes the site:

`TOOL new drawing.jpg FOLDER`

It prints what each row of the drawing became, such as `hero: title + image + button`, and the new folder. A word it knows (menu, title, image, button, cards, gallery, text, video, numbers, quote, timeline, questions, contact, footer) says what goes there, and any other text is used as it is. If a box became the wrong thing, run it again with `--names "name in the drawing=gallery"`. Other options: `--name "Site name"` and `--base react`, `vue` or `astro`. `TOOL draw drawing.jpg site.json` writes only the description.

The rest of the texts are placeholders. If the person already told you what to write, change them in the project's `site.json` and run `TOOL update FOLDER` (in React, Vue and Astro, changing `src/site.json` is enough). Otherwise say which ones are missing.

## From an idea

1. `TOOL help guide` prints the format of the file. Read it once.
2. Write a `site.json` with only what differs from the example. Use what the person told you. Never invent testimonials, clients, prices or numbers: leave that part out, or ask.
3. `TOOL check site.json` lists every mistake with where it is. Look at the warnings too.
4. `TOOL new site.json FOLDER --base html` makes the project. The other bases are `react`, `vue` and `astro`. If the person didn't choose, use `html` and say so.
5. In the new project, `node web-tests/run.mjs` opens every page and says in a few lines what is wrong. Run it once, when you finish.
6. Tell the person how to open it, in one or two sentences.

## Changing it later

Change the `site.json` inside the project, not the pages made from it, and run `TOOL update FOLDER`. To change colors, fonts or the logo, use `TOOL style`: `TOOL help style` lists its options. Write code only for what the file can't describe.

People who prefer the mouse have a visual editor: the README at https://github.com/goncalo-floro/easytp-sites links to it. It also starts from a drawing.

## To show it to people

For covers, a video, a GIF, or the texts for itch.io and GitHub, don't take pictures or write them yourself. If the Showcase plugin is installed, run its command with this project's folder, `make FOLDER`: it recognizes the project, opens its pages and makes everything.

A website about a game made with Platformer, Top-Down or Novel? The Showcase command `all FOLDER`, with the game's folder, makes the pictures, the video and this website, with the game inside it.
