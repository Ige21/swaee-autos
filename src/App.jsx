import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import Loader from './components/Loader.jsx';
import Nav from './components/Nav.jsx';
import Cursor from './components/Cursor.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppFab from './components/WhatsAppFab.jsx';
import Home from './pages/Home.jsx';
import Showroom from './pages/Showroom.jsx';
import { isIgnited } from './lib/events';

gsap.registerPlugin(ScrollTrigger);
if (import.meta.env.DEV) window.ScrollTrigger = ScrollTrigger; // handy for debugging in the console

export default function App() {
  const [ready, setReady] = useState(isIgnited());
  const { pathname } = useLocation();

  // smooth scrolling, synced with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);

  // lock scrolling while the loader is up
  useEffect(() => {
    document.body.classList.toggle('locked', !ready);
    if (ready) window.__lenis?.start();
    else window.__lenis?.stop();
  }, [ready]);

  // new page → back to top
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <>
      {!ready && <Loader onDone={() => setReady(true)} />}
      <Cursor />
      <div className="grain" />
      <Nav />
      <Routes>
        <Route path="/" element={<Home ready={ready} />} />
        <Route path="/showroom" element={<Showroom />} />
        <Route path="*" element={<Home ready={ready} />} />
      </Routes>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
