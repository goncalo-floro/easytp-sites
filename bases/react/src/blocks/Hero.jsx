import { Title, Prose, Buttons, Picture, Art } from '../parts.jsx';

export default function Hero({ v, b, i }) {
  return (
    <><div className="words"><Title v={v} b={b} i={i} /><Prose v={v} text={b.text} /><Buttons v={v} list={b.buttons} /></div><Picture v={v} file={b.image} alt={b.alt} eager={i === 0} /><Art b={b} /></>
  );
}
