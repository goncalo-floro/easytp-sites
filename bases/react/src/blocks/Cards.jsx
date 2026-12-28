import { Title, Prose, Picture, Icon } from '../parts.jsx';

function Card({ v, c }) {
  const [link] = c.url ? v.links([{ text: c.link, url: c.url }]) : [];
  const tags = v.t(c.tags).split(',').map(s => s.trim()).filter(Boolean);
  return (
    <li className="card">
      <Picture v={v} file={c.image} alt={c.alt} />
      {!c.image && <Icon name={c.icon} />}
      <h3>{v.t(c.title)}</h3>
      <Prose v={v} text={c.text} />
      {tags.length > 0 && <p className="tags">{tags.map((tag, n) => <span key={n}>{tag}</span>)}</p>}
      {link && <p className="more"><a href={link.href}>{link.text}</a></p>}
    </li>
  );
}

export default function Cards({ v, b, i }) {
  return <><Title v={v} b={b} i={i} /><Prose v={v} text={b.text} /><ul className="cards-list">{(b.items ?? []).map((c, n) => <Card key={n} v={v} c={c} />)}</ul></>;
}
