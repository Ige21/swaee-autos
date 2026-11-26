import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PhotoStage } from '../three/PhotoStage';
import { HERO_FRAMES } from '../data/home';
import { onIgnite } from '../lib/events';
import { scrollToId } from '../lib/scroll';
import './Hero.css';

// Splits text into per-letter spans (for the rise animation), grouped by word so lines only break between words.
const Split = ({ text, className = '' }) =>
  text.split(/(\s+)/).map((word, w) =>
    /^\s+$/.test(word) ? (
      ' '
    ) : (
      <span key={w} className="word">
        {[...word].map((c, i) => (
          <span key={i} className={`ch ${className}`}>
            {c}
          </span>
        ))}
      </span>
    ),
  );

// Pinned hero: scroll moves through 3 real photos (G-Wagon → interior → night),
// with WebGL transitions, zoom, parallax and headlights that flare on ignition.
export default function Hero({ ready }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const stage = useRef(null);
  const counter = useRef(null);

  useLayoutEffect(() => {
    let s = null;
    try {
      s = new PhotoStage(canvas.current, { images: HERO_FRAMES });
      s.load();
    } catch {
      canvas.current.classList.add('no-webgl'); // CSS shows the plain photo instead
    }
    stage.current = s;

    const n = HERO_FRAMES.length;
    const frames = gsap.utils.toArray('.hero-frame', root.current);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: '+=240%',
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          // hold on each photo, then transition: plateau-shaped progress
          const seg = self.progress * (n - 1);
          const i = Math.min(Math.floor(seg), n - 2);
          const local = gsap.utils.clamp(0, 1, (seg - i - 0.25) / 0.5);
          const f = i + local;
          if (s) {
            s.setScroll(f);
            s.zoom = 1.04 + 0.12 * Math.sin(local * Math.PI) + (i === 0 ? self.progress * 0.15 : 0);
            s.setShift(self.getVelocity() / 4000);
          }

          frames.forEach((el, k) => {
            const d = f - k;
            const a = 1 - gsap.utils.clamp(0, 1, Math.abs(d) * 2.2);
            gsap.set(el, { autoAlpha: a, y: d * -70 });
          });
          if (counter.current) counter.current.textContent = `0${Math.round(f) + 1}`;
        },
      });
    }, root);

    return () => {
      ctx.revert();
      s?.dispose();
    };
  }, []);

  // intro: letters rise + headlights flicker on when the engine starts
  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.3 })
        .from('.hero-title .ch', { yPercent: 115, rotate: 6, duration: 1.1, stagger: 0.025, ease: 'expo.out' })
        .from('.hero-reveal', { opacity: 0, y: 24, duration: 0.8, stagger: 0.1 }, '-=0.7');
    }, root);
    return () => ctx.revert();
  }, [ready]);

  useEffect(() => onIgnite(() => stage.current?.ignite(0.75)), []);

  return (
    <section className="hero" ref={root} id="hero">
      <div className="hero-canvas" ref={canvas} style={{ '--fallback': `url(${HERO_FRAMES[0].src})` }} />
      <div className="hero-shade" />

      <div className="hero-top hero-reveal">
        <div className="hero-chips">
          <span className="chip live">Now sourcing</span>
          <span className="chip">Brand new</span>
          <span className="chip">Foreign used</span>
        </div>
      </div>

      <div className="hero-progress hero-reveal">
        <span ref={counter}>01</span>
        <i />
        <span>0{HERO_FRAMES.length}</span>
      </div>

      {/* frame 1 */}
      <div className="hero-frame">
        <h1 className="hero-title" aria-label="Source your dream ride">
          <span className="line">
            <Split text="Source your" />
          </span>
          <span className="line">
            <Split text="Dream" className="grad" />
            <Split text=" ride." />
          </span>
        </h1>
        <div className="hero-bottom hero-reveal">
          <p>
            Brand new & foreign used whips. <b>Buy • Trade-in • Import.</b> You tell us the car — we go find am, anywhere in the world. 🌍
          </p>
          <div className="hero-cta">
            <button className="pill" onClick={() => scrollToId('finder')}>
              Find my car →
            </button>
            <Link to="/showroom" className="pill ghost">
              Enter the showroom
            </Link>
          </div>
        </div>
        <div className="scroll-hint hero-reveal">
          <i />
          Scroll to ride
        </div>
      </div>

      {/* frame 2 */}
      <div className="hero-frame side">
        <span className="eyebrow">Inside</span>
        <h2 className="h2">
          Soft life,
          <br />
          <span className="grad">fully loaded.</span>
        </h2>
        <p className="lead">Leather, ambient lights, every option ticked. Tell us the spec — we source it exactly how you like am.</p>
      </div>

      {/* frame 3 */}
      <div className="hero-frame side">
        <span className="eyebrow">Day or night</span>
        <h2 className="h2">
          E dey shine.
          <br />
          <span className="outline">Every time.</span>
        </h2>
        <p className="lead">Benz, Lexus, Toyota, BMW, Range — browse the models we bring in, with years and full specs.</p>
        <Link to="/showroom" className="pill" style={{ marginTop: 28, alignSelf: 'flex-start' }}>
          See the showroom →
        </Link>
      </div>
    </section>
  );
}
