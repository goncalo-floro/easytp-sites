import { createApp } from 'vue';
import Page from './Page.vue';
import { view } from './lib.js';
import site from './site.json';
import './theme.css';
import './styles.css';
import './site.js';

const root = document.documentElement;
createApp(Page, { v: view(site, root.dataset.page, root.lang) }).mount('#root');
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); // a página só existe agora
