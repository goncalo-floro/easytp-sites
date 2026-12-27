import { defineConfig } from 'astro/config';

// Os endereços são todos relativos, por isso o site funciona em qualquer pasta, como utilizador.github.io/projeto/
export default defineConfig({ build: { format: 'preserve', inlineStylesheets: 'always' }, devToolbar: { enabled: false } });
