import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { pages } from './pages.js';

// base "./" deixa o site funcionar em qualquer pasta, como utilizador.github.io/projeto/
export default defineConfig({ base: './', appType: 'mpa', plugins: [react(), pages()] });
