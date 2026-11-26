import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './Cursor.css';

export default function Cursor() {
  const ring = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const xTo = gsap.quickTo(ring.current, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(ring.current, 'y', { duration: 0.35, ease: 'power3.out' });
    const move = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
      gsap.set(dot.current, { x: e.clientX, y: e.clientY });
    };
    const over = (e) => {
      const hit = e.target.closest('a, button, .tilt, .car-card, .model-card');
      ring.current.classList.toggle('hover', !!hit);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerover', over);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
    };
  }, []);

  return (
    <>
      <div className="cursor" ref={ring} />
      <div className="cursor-dot" ref={dot} />
    </>
  );
}
