import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { waUrl } from '../lib/whatsapp';
import { WhatsAppIcon } from './Icons.jsx';
import './ModelModal.css';

export default function ModelModal({ model: m, onClose }) {
  const root = useRef(null);
  const [photo, setPhoto] = useState(0);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  function close() {
    gsap.to(root.current, { opacity: 0, duration: 0.25, onComplete: () => onCloseRef.current() });
  }

  // lock page scroll, close on Escape
  useEffect(() => {
    window.__lenis?.stop();
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.__lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.mm-backdrop', { opacity: 0, duration: 0.4 });
      gsap.from('.mm-panel', { y: 60, opacity: 0, duration: 0.7, ease: 'expo.out' });
      gsap.from('.mm-specs > div', { opacity: 0, y: 12, stagger: 0.03, duration: 0.5, delay: 0.2 });
    }, root);
    return () => ctx.revert();
  }, []);

  const specs = [
    ['Body', m.body],
    ['Model years', m.years],
    ['Engine', m.engine],
    ['Power', m.power],
    ['0–100 km/h', m.zeroTo100],
    ['Transmission', m.transmission],
    ['Drive', m.drive],
    ['Fuel', m.fuel],
    ['Seats', m.seats],
    ['Condition', m.condition.join(' / ')],
  ];

  return (
    <div className="mm" ref={root} role="dialog" aria-modal="true" aria-label={`${m.brand} ${m.name}`} data-lenis-prevent>
      <div className="mm-backdrop" onClick={close} />
      <div className="mm-panel">
        <button className="mm-close" onClick={close} aria-label="Close">
          ✕
        </button>

        <div className="mm-gallery">
          <div className="mm-main">
            {m.photos.map((p, i) => (
              <img key={p} src={p} alt={`${m.brand} ${m.name}`} className={i === photo ? 'on' : ''} />
            ))}
          </div>
          {m.photos.length > 1 && (
            <div className="mm-thumbs">
              {m.photos.map((p, i) => (
                <button key={p} className={i === photo ? 'on' : ''} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`}>
                  <img src={p} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mm-info">
          <div className="mm-brand">{m.brand}</div>
          <h2>{m.name}</h2>
          <p className="mm-vibe">
            {m.badge} · {m.vibe}
          </p>

          <div className="mm-specs">
            {specs.map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>

          <div className="mm-lists">
            <div>
              <h4>Trims & versions</h4>
              <ul>
                {m.variants.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Why people love it</h4>
              <ul>
                {m.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mm-cta">
            <a className="pill wa" href={waUrl(`Hi Swaae Autos 👋 I'm interested in the ${m.brand} ${m.name} (${m.years}). What's the price and availability?`)} target="_blank" rel="noreferrer">
              <WhatsAppIcon /> Ask for price
            </a>
            <a className="pill ghost" href={waUrl(`Hi Swaae Autos 👋 I want to trade in my car for a ${m.brand} ${m.name}.`)} target="_blank" rel="noreferrer">
              Trade-in for this
            </a>
          </div>
          <p className="mm-note">Prices depend on year, mileage and spec — we&apos;ll send you current options with real photos.</p>
        </div>
      </div>
    </div>
  );
}
