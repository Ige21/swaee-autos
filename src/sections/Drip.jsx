import { useEffect, useRef, useState } from 'react';
import { PhotoStage } from '../three/PhotoStage';
import { PAINTS } from '../data/home';
import { sound } from '../audio/engine';
import './Drip.css';

// Colour picker: each swatch swaps to a real photo of a G-Wagon in that colour.
export default function Drip() {
  const canvas = useRef(null);
  const stage = useRef(null);
  const [active, setActive] = useState(0);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    try {
      const s = new PhotoStage(canvas.current, { images: PAINTS, particles: false });
      stage.current = s;
      s.load();
      return () => s.dispose();
    } catch {
      setFallback(true); // no WebGL: plain <img> swap instead
    }
  }, []);

  const pick = (i) => {
    setActive(i);
    stage.current?.show(i);
    sound.rev(0.45);
  };

  return (
    <section className="drip" id="drip">
      <div className="drip-canvas" ref={canvas}>
        {fallback && <img src={PAINTS[active].src} alt={`G-Wagon in ${PAINTS[active].name}`} />}
      </div>
      <div className="drip-shade" />
      <div className="drip-panel" data-reveal>
        <span className="eyebrow">Pick your drip</span>
        <h2 className="h2">
          Your G.
          <br />
          <span className="grad">Your colour.</span>
        </h2>
        <p className="lead">Tap a colour and watch the G-Wagon change. Whatever spec you want — colour, trim, year — we source it exactly how you like it.</p>
        <div className="swatches">
          {PAINTS.map((p, i) => (
            <button
              key={p.name}
              className={`swatch ${i === active ? 'active' : ''}`}
              style={{ background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,.55), transparent 40%), ${p.hex}` }}
              onClick={() => pick(i)}
              aria-label={p.name}
            />
          ))}
        </div>
        <div className="swatch-name">
          Now showing: <b>{PAINTS[active].name}</b>
        </div>
      </div>
    </section>
  );
}
