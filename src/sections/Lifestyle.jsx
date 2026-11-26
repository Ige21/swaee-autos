import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { LIFESTYLE } from '../data/home';
import { BIZ } from '../data/business';
import './Lifestyle.css';

// "Pull up. Pose. Post." — photo collage where each tile scrolls at its own speed.
export default function Lifestyle() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.life-tile').forEach((el) => {
        const speed = Number(el.dataset.speed);
        gsap.fromTo(
          el,
          { yPercent: speed * 12 },
          { yPercent: speed * -12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
      gsap.fromTo(
        '.life-word',
        { xPercent: 10 },
        { xPercent: -25, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="life" ref={root}>
      <div className="life-word" aria-hidden="true">
        Pull up · Pose · Post · Pull up · Pose · Post
      </div>
      <div className="life-head wrap" data-reveal>
        <span className="eyebrow">The lifestyle</span>
        <h2 className="h2">
          Pull up. Pose. <span className="grad">Post.</span>
        </h2>
        <p className="lead">
          Buying a car from us comes with a moment. Tag <b>{BIZ.handle}</b> when you collect your keys — you might just land on our page.
        </p>
      </div>
      <div className="life-grid wrap">
        {LIFESTYLE.map((t) => (
          <figure className={`life-tile ${t.size}`} data-speed={t.speed} key={t.src}>
            <img src={t.src} alt="" loading="lazy" />
            <figcaption>{t.tag}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
