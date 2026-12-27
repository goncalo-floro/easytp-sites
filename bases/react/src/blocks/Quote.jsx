import { Prose } from '../parts.jsx';

export default function Quote({ v, b }) {
  return <><blockquote><Prose v={v} text={b.text} /></blockquote>{v.t(b.author) && <p className="by">{v.t(b.author)}</p>}</>;
}
