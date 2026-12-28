import { blockClass, motionOf } from './lib.js';
import blocks from './blocks/index.js';
import { Prose, Shapes } from './parts.jsx';

function Top({ v }) {
  return (
    <header className="top">
      <a className="brand" href={v.home}>{v.logo ? <img src={v.logo} alt={v.t(v.site.name)} /> : v.t(v.site.name)}</a>
      {v.menu.length > 0 && <nav className="menu">{v.menu.map((m, n) => <a key={n} href={m.href} aria-current={m.current ? 'page' : undefined}>{m.text}</a>)}</nav>}
      {(v.languages.length > 0 || v.toggle) && (
        <div className="tools">
          {v.languages.length > 0 && (
            <nav className="languages" aria-label={v.words.language}>
              {v.languages.map(l => <a key={l.code} href={l.href} lang={l.code} title={l.name} data-language={l.code} aria-current={l.current ? 'true' : undefined}>{l.code.toUpperCase()}</a>)}
            </nav>
          )}
          {v.toggle && <button type="button" className="theme" data-theme-button="" aria-label={v.words.theme} />}
        </div>
      )}
    </header>
  );
}

export default function Page({ v }) {
  return (
    <>
      <a className="skip" href="#content">{v.words.skip}</a>
      <Top v={v} />
      <main id="content">
        {v.page.blocks.map((b, i) => {
          const Block = blocks[b.type];
          return <section key={i} className={blockClass(b, i)} id={b.id} data-motion={motionOf(v.site, b)}><Shapes v={v} b={b} /><div className="in">{Block && <Block v={v} b={b} i={i} />}</div></section>;
        })}
      </main>
      <footer className="end">
        <Prose v={v} text={v.site.footer} />
        {v.site.counter && <p className="visits" data-visits={v.site.counter} data-one={v.words.visit} data-many={v.words.visits} hidden />}
      </footer>
    </>
  );
}
