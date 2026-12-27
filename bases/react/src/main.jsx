import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import Page from './Page.jsx';
import { view } from './lib.js';
import site from './site.json';
import './theme.css';
import './styles.css';
import './site.js';

const root = document.documentElement, v = view(site, root.dataset.page, root.lang);

function App() {
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []); // a página só existe agora
  return <Page v={v} />;
}
createRoot(document.getElementById('root')).render(<App />);
