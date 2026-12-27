import { Title, Prose } from '../parts.jsx';

export default function Contact({ v, b, i }) {
  const links = v.links(b.links);
  return (
    <>
      <Title v={v} b={b} i={i} />
      <Prose v={v} text={b.text} />
      {b.email && <p className="email"><a href={v.href(b.email)}>{b.email}</a></p>}
      {links.length > 0 && <ul className="links">{links.map((l, n) => <li key={n}><a href={l.href}>{l.text}</a></li>)}</ul>}
    </>
  );
}
