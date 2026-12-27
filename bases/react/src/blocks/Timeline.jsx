import { Title, Prose } from '../parts.jsx';

export default function Timeline({ v, b, i }) {
  return (
    <>
      <Title v={v} b={b} i={i} />
      <ol className="timeline-list">
        {(b.items ?? []).map((x, n) => <li key={n}><p className="when">{v.t(x.when)}</p><div><h3>{v.t(x.title)}</h3><Prose v={v} text={x.text} /></div></li>)}
      </ol>
    </>
  );
}
