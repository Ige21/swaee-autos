import { useEffect, useRef } from 'react';
import { Globe } from '../three/Globe';
import './Sourcing.css';

const STEPS = [
  ['Tell us the car', 'Make, model, year, colour, budget. Drop it in the form or our DMs.'],
  ['We source it', 'We hunt the best options globally and send you real pictures & videos.'],
  ['Shipping & clearing', 'We handle the logistics while you track every step.'],
  ['Keys in hand', 'Pull up, take the picture, post it. Tag us 📸'],
];

export default function Sourcing() {
  const canvas = useRef(null);

  useEffect(() => {
    try {
      const g = new Globe(canvas.current);
      return () => g.dispose();
    } catch {
      /* no WebGL — globe simply doesn't render */
    }
  }, []);

  return (
    <section className="sourcing wrap" id="source">
      <div data-reveal>
        <span className="eyebrow">Global sourcing</span>
        <h2 className="h2">
          We go find am. <span className="grad">Anywhere.</span>
        </h2>
        <p className="lead">From the US to Canada to Dubai — if your dream ride exists, we&apos;ll locate it, check it and bring it home.</p>
        <ol className="steps">
          {STEPS.map(([title, text], i) => (
            <li key={title}>
              <span>0{i + 1}</span>
              <div>
                <b>{title}</b>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="globe-wrap" data-reveal>
        <div className="globe" ref={canvas} />
        <div className="globe-legend">Drag to spin the globe</div>
      </div>
    </section>
  );
}
