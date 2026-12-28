"use strict";
// Os problemas de um site.json, em palavras. É igual na interface e no comando.
globalThis.Explain = (p, say) => {
    const list = (p.known ?? []).join(', '), value = typeof p.value === 'string' ? `“${p.value}”` : JSON.stringify(p.value);
    const text = {
        object: say('tem de ser um objeto {...}', 'must be an object {...}'), list: say('tem de ser uma lista com pelo menos uma coisa', 'must be a list with at least one item'), need: say('faz falta', 'is missing'),
        text: say('tem de ser um texto, ou um por língua: {"pt": "...", "en": "..."}', 'must be a text, or one per language: {"pt": "...", "en": "..."}'), unknown: say(`não existe. Podes usar: ${list}`, `doesn't exist. You can use: ${list}`),
        one: say(`${value} não serve. Podes usar: ${list}`, `${value} isn't valid. You can use: ${list}`), color: say('tem de ser uma cor como #2446ff', 'must be a color like #2446ff'), number: say(`tem de ser um número de ${p.known?.[0]} a ${p.known?.[1]}`, `must be a number from ${p.known?.[0]} to ${p.known?.[1]}`), url: say('tem de começar por https://', 'must start with https://'),
        id: say('só pode ter letras minúsculas, números e -, e não pode ser index nem o código de uma língua', 'can only have lowercase letters, numbers and -, and can\'t be index or a language code'), twice: say(`${value} está repetido`, `${value} is used twice`), page: say(`não há a página ${value}. Há: ${list}`, `there is no page ${value}. There are: ${list}`),
        font: say(`${value}: põe a letra numa pasta fonts/ ao lado do site.json, e escreve fonts/nome.woff2 (ou woff, ttf, otf)`, `${value}: put the font in a fonts/ folder next to site.json, and write fonts/name.woff2 (or woff, ttf, otf)`),
        media: say(`${value}: põe as imagens numa pasta images/ ao lado do site.json, e escreve images/nome.png`, `${value}: put images in an images/ folder next to site.json, and write images/name.png`)
    }[p.code];
    return `${p.where || 'site'}: ${text}`;
};
