import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { LOT } from '../data/home';
import { findModel } from '../data/showroom';
import { waUrl } from '../lib/whatsapp';
import { sound } from '../audio/engine';
import './Lot.css';

// "Fresh drops" — horizontal scroll while the section is pinned.
export default function Lot() {
  const root = useRef(null);
  const track = useRef(null);
  const cars = LOT.map((l) => ({ ...findModel(l.id), cover: l.photo }));

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const distance = () => track.current.scrollWidth - window.innerWidth;
      gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="lot" id="lot" ref={root}>
      <div className="lot-pin">
        <div className="lot-head wrap">
          <div>
            <span className="eyebrow">The lot</span>
            <h2 className="h2">
              Fresh <span className="grad">drops.</span>
            </h2>
          </div>
          <p className="lead">The rides our people dey request most. Tap any one for full specs — prices? Slide into the DMs 👀</p>
        </div>

        <div className="lot-track" ref={track}>
          {cars.map((c, i) => (
            <article className="car-card" key={c.id} onMouseEnter={() => sound.rev(0.3)}>
              <img src={c.cover} alt={`${c.brand} ${c.name}`} loading="lazy" />
              <div className="car-top">
                <span className="tag">{c.body}</span>
                <span className="idx">
                  {String(i + 1).padStart(2, '0')}/{String(cars.length).padStart(2, '0')}
                </span>
              </div>
              <div className="car-info">
                <div className="make">{c.brand}</div>
                <h4>{c.name}</h4>
                <div className="vibe">{c.vibe}</div>
                <div className="car-meta">
                  <span>{c.years}</span>
                  <span>{c.power}</span>
                </div>
                <div className="car-actions">
                  <Link to={`/showroom?model=${c.id}`}>Full specs →</Link>
                  <a href={waUrl(`Hi Swaae Autos 👋 I'm interested in the ${c.brand} ${c.name}. What's the price?`)} target="_blank" rel="noreferrer">
                    Price on WhatsApp
                  </a>
                </div>
              </div>
            </article>
          ))}
          <article className="car-card end">
            <span className="eyebrow" style={{ color: '#fff' }}>
              Don&apos;t see yours?
            </span>
            <h4>We&apos;ll source it for you.</h4>
            <Link to="/showroom" className="pill white">
              Browse the showroom →
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
