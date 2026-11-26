import { useEffect } from 'react';
import gsap from 'gsap';

// 3D tilt + spotlight on every `.tilt` element inside `ref` (desktop only).
export function useTilt(ref, deps = []) {
  useEffect(() => {
    if (!ref.current || !window.matchMedia('(hover: hover)').matches) return;
    const els = [...ref.current.querySelectorAll('.tilt')];
    const cleanups = els.map((el) => {
      const move = (e) => {
        const b = el.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width;
        const y = (e.clientY - b.top) / b.height;
        el.style.setProperty('--mx', `${x * 100}%`);
        el.style.setProperty('--my', `${y * 100}%`);
        gsap.to(el, { rotateY: (x - 0.5) * 12, rotateX: (0.5 - y) * 12, transformPerspective: 900, duration: 0.4 });
      };
      const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)' });
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    });
    return () => cleanups.forEach((fn) => fn());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
