import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { sound } from '../audio/engine';
import { ignite } from '../lib/events';
import { PRELOAD } from '../data/home';
import { PowerIcon } from './Icons.jsx';
import './Loader.css';

// Preloads the hero photos, then shows an ENGINE START button.
// The click unlocks audio (browsers need a tap first) and fires the ignition.
export default function Loader({ onDone }) {
  const root = useRef(null);
  const [pct, setPct] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let done = 0;
    const shown = { v: 0 };
    const bump = () => {
      done += 1;
      const target = (done / PRELOAD.length) * 100;
      gsap.to(shown, {
        v: target,
        duration: 0.5,
        onUpdate: () => !cancelled && setPct(Math.round(shown.v)),
        onComplete: () => !cancelled && target >= 100 && setLoaded(true),
      });
    };
    PRELOAD.forEach((src) => {
      const im = new Image();
      im.onload = im.onerror = bump;
      im.src = src;
    });
    const fallback = setTimeout(() => !cancelled && setLoaded(true), 15000);
    return () => {
      cancelled = true;
      clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    gsap.fromTo('.loader-start', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.8)' });
  }, [loaded]);

  const enter = (withSound) => {
    if (withSound) {
      sound.unlock();
      sound.setEnabled(true);
      sound.startEngine();
      // shake the page when the engine roars
      setTimeout(() => {
        document.getElementById('root')?.classList.add('shake');
        setTimeout(() => document.getElementById('root')?.classList.remove('shake'), 1000);
      }, 2700);
    } else {
      sound.setEnabled(false);
    }
    ignite();
    gsap
      .timeline({ onComplete: onDone })
      .to('.loader-start', { scale: 0.88, duration: 0.12, yoyo: true, repeat: 1 })
      .to('.loader-inner', { opacity: 0, y: -30, duration: 0.5 }, withSound ? 0.6 : 0.1)
      .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '<0.2');
  };

  return (
    <div className="loader" ref={root}>
      <div className="loader-inner">
        <div className="logo loader-logo">
          sw<b>aa</b>e autos
        </div>

        {!loaded ? (
          <>
            <div className="loader-count">{pct}%</div>
            <div className="loader-bar">
              <i style={{ width: `${pct}%` }} />
            </div>
            <p className="loader-note">Warming up the engine…</p>
          </>
        ) : (
          <>
            <button className="loader-start" onClick={() => enter(true)} aria-label="Start engine">
              <span className="ring" />
              <PowerIcon className="power" />
              <span className="label">
                Engine
                <br />
                start
              </span>
            </button>
            <p className="loader-note">🔊 Turn your sound up</p>
            <button className="loader-silent" onClick={() => enter(false)}>
              Enter without sound
            </button>
          </>
        )}
      </div>
    </div>
  );
}
