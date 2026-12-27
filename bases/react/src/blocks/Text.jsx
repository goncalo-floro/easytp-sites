import { Title, Prose } from '../parts.jsx';

export default function Text({ v, b, i }) {
  return (
    <><Title v={v} b={b} i={i} /><Prose v={v} text={b.text} /></>
  );
}
