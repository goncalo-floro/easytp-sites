// As peças que vários blocos usam.
import { drawArt, drawIcon, drawShapes } from './lib.js';
export const Title = ({ v, b, i }) => { const Tag = i === 0 ? 'h1' : 'h2'; return v.t(b.title) ? <Tag>{v.t(b.title)}</Tag> : null; };
/** Texto com negrito, listas e ligações. O lib.js já o devolve seguro. */
export const Prose = ({ v, text }) => v.t(text) ? <div className="prose" dangerouslySetInnerHTML={{ __html: v.rich(text) }} /> : null;
export const Picture = ({ v, file, alt, eager }) => file ? <img className="picture" src={v.src(file)} alt={v.t(alt)} {...v.size(file)} loading={eager ? undefined : 'lazy'} /> : null;
export const Icon = ({ name }) => drawIcon(name) ? <div className="icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawIcon(name) }} /> : null;
export const Art = ({ b }) => !b.image && drawArt(b.art) ? <div className="picture art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawArt(b.art) }} /> : null;
/** As formas soltas de um bloco. Escolhem-se em shapes, no site.json. */
export const Shapes = ({ v, b }) => { const all = drawShapes(v, b); return all.length ? <div className="shapes" aria-hidden="true">{all.map((s, n) => <span key={n} className={s.class} style={s.style} data-grab={s.grab} dangerouslySetInnerHTML={{ __html: s.html }} />)}</div> : null; };
export const Buttons = ({ v, list }) => { const all = v.links(list); return all.length ? <p className="buttons">{all.map((l, n) => <a key={n} className="button" href={l.href}>{l.text}</a>)}</p> : null; };
