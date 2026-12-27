import { Title } from '../parts.jsx';

export default function Numbers({ v, b, i }) {
  return (
    <>
      <Title v={v} b={b} i={i} />
      <dl className="numbers-list">{(b.items ?? []).map((x, n) => <div key={n}><dt>{v.t(x.label)}</dt><dd>{v.t(x.value)}</dd></div>)}</dl>
    </>
  );
}
