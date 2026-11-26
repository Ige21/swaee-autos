import { useRef } from 'react';
import { SERVICES } from '../data/home';
import { useTilt } from '../hooks/useTilt';
import './Services.css';

export default function Services() {
  const root = useRef(null);
  useTilt(root);

  return (
    <section className="services wrap" id="services" ref={root}>
      <div className="services-head" data-reveal>
        <span className="eyebrow">What we do</span>
        <h2 className="h2">
          Three ways to <span className="grad">pull up.</span>
        </h2>
      </div>
      <div className="service-cards">
        {SERVICES.map((s) => (
          <article className="service-card tilt" key={s.title} data-reveal>
            <img src={s.photo} alt="" loading="lazy" />
            <div className="service-body">
              <span className="num">{s.num}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
