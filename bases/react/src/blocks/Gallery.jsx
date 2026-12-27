import { Title, Picture } from '../parts.jsx';

export default function Gallery({ v, b, i }) {
  return (
    <>
      <Title v={v} b={b} i={i} />
      <ul className="gallery-list">
        {(b.items ?? []).filter(p => p.image).map((p, n) => (
          <li key={n}><figure><a href={v.src(p.image)}><Picture v={v} file={p.image} alt={p.alt} /></a>{v.t(p.caption) && <figcaption>{v.t(p.caption)}</figcaption>}</figure></li>
        ))}
      </ul>
    </>
  );
}
