import { videoOf } from '../lib.js';
import { Title, Prose } from '../parts.jsx';

export default function Video({ v, b, i }) {
  const { frame, file } = videoOf(b.url);
  return (
    <>
      <Title v={v} b={b} i={i} />
      {frame && <iframe className="player" src={frame} title={v.t(b.title) || 'Video'} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
      {file && <video className="player" src={v.src(file)} controls preload="metadata" />}
      <Prose v={v} text={b.text} />
    </>
  );
}
