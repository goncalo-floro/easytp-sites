import { Title, Prose } from '../parts.jsx';

export default function Faq({ v, b, i }) {
  return (
    <>
      <Title v={v} b={b} i={i} />
      <div className="faq-list">{(b.items ?? []).map((x, n) => <details key={n}><summary>{v.t(x.question)}</summary><Prose v={v} text={x.answer} /></details>)}</div>
    </>
  );
}
