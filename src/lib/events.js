// Tiny event bus for the "engine start" moment, so the loader, hero and sound stay in sync.
let ignited = false;

export const isIgnited = () => ignited;

export function ignite() {
  ignited = true;
  window.dispatchEvent(new Event('swaae:ignite'));
}

export function onIgnite(fn) {
  if (ignited) {
    fn();
    return () => {};
  }
  const handler = () => fn();
  window.addEventListener('swaae:ignite', handler, { once: true });
  return () => window.removeEventListener('swaae:ignite', handler);
}
