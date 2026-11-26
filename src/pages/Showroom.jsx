import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { BRANDS, ALL_MODELS, BODY_TYPES, findModel } from '../data/showroom';
import ModelCard from '../components/ModelCard.jsx';
import ModelModal from '../components/ModelModal.jsx';
import { useReveal } from '../hooks/useReveal';
import { sound } from '../audio/engine';
import './Showroom.css';

export default function Showroom() {
  const root = useRef(null);
  const [params, setParams] = useSearchParams();
  const brand = params.get('brand') || 'all';
  const modelId = params.get('model');
  const [query, setQuery] = useState('');
  const [body, setBody] = useState('All');

  useReveal(root);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'brand' });
  };

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BRANDS.filter((b) => brand === 'all' || b.id === brand)
      .map((b) => ({
        ...b,
        models: b.models.filter(
          (m) =>
            (body === 'All' || m.body === body) &&
            (!q || `${b.name} ${m.name} ${m.badge} ${m.variants.join(' ')}`.toLowerCase().includes(q)),
        ),
      }))
      .filter((b) => b.models.length);
  }, [brand, body, query]);

  const total = groups.reduce((n, g) => n + g.models.length, 0);
  const active = modelId ? findModel(modelId) : null;

  // animate cards in whenever the filters change
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.model-card', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.04, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, [brand, body, query]);

  // header intro
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.sr-title .line > span', { yPercent: 110, duration: 1.1, stagger: 0.08, ease: 'expo.out', delay: 0.1 });
      gsap.to('.sr-banner img', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.sr-header', start: 'top top', end: 'bottom top', scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  const openModel = (id) => {
    sound.rev(0.6);
    setParam('model', id);
  };

  return (
    <main className="showroom" ref={root}>
      <header className="sr-header wrap">
        <div className="sr-banner">
          <img src="/images/g-row.jpg" alt="" />
        </div>
        <span className="eyebrow">The showroom</span>
        <h1 className="sr-title">
          <span className="line">
            <span>Every brand.</span>
          </span>
          <span className="line">
            <span className="grad">Every year.</span>
          </span>
          <span className="line">
            <span className="outline">One plug.</span>
          </span>
        </h1>
        <p className="lead">
          The models we bring in most — tap any car for years, engines, trims and full specs. Don&apos;t see yours? We&apos;ll source it.
        </p>
      </header>

      <div className="sr-controls wrap">
        <div className="brand-tabs" role="tablist">
          <button className={brand === 'all' ? 'on' : ''} onClick={() => setParam('brand', null)}>
            All brands <sup>{ALL_MODELS.length}</sup>
          </button>
          {BRANDS.map((b) => (
            <button key={b.id} className={brand === b.id ? 'on' : ''} onClick={() => setParam('brand', b.id)}>
              {b.name} <sup>{b.models.length}</sup>
            </button>
          ))}
        </div>
        <div className="sr-filters">
          <div className="sr-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search G 63, LX 600, Camry…" />
          </div>
          <div className="body-chips">
            {BODY_TYPES.map((t) => (
              <button key={t} className={t === body ? 'on' : ''} onClick={() => setBody(t)}>
                {t}
              </button>
            ))}
          </div>
          <span className="sr-count">
            {total} model{total === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      <div className="sr-groups wrap">
        {groups.map((g) => (
          <section className="brand-group" key={g.id}>
            <div className="brand-head">
              <h2>{g.name}</h2>
              <p>{g.tagline}</p>
              <span>
                {g.models.length} model{g.models.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="model-grid">
              {g.models.map((m) => (
                <ModelCard key={m.id} model={{ ...m, brand: g.name }} onOpen={() => openModel(m.id)} />
              ))}
            </div>
          </section>
        ))}

        {!groups.length && (
          <div className="sr-empty">
            <h3>No match… yet.</h3>
            <p>We source cars that aren&apos;t on this list all the time. Tell us what you want.</p>
            <Link to="/#finder" className="pill">
              Request this car →
            </Link>
          </div>
        )}
      </div>

      <div className="sr-cta wrap" data-reveal>
        <div>
          <h3>
            Can&apos;t find your ride? <span className="grad">We go find am.</span>
          </h3>
          <p>Global sourcing from the US, Canada, Dubai & Europe — any make, any year.</p>
        </div>
        <Link to="/#finder" className="pill white">
          Use the car finder →
        </Link>
      </div>

      <p className="sr-note wrap">
        Specs shown are typical for each model range and vary by year, trim and market. Confirm exact details with us before buying. Photos are illustrative.
      </p>

      {active && <ModelModal key={active.id} model={active} onClose={() => setParam('model', null)} />}
    </main>
  );
}
