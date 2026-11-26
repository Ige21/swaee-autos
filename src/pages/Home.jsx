import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Hero from '../sections/Hero.jsx';
import Drip from '../sections/Drip.jsx';
import Services from '../sections/Services.jsx';
import Lot from '../sections/Lot.jsx';
import Lifestyle from '../sections/Lifestyle.jsx';
import Sourcing from '../sections/Sourcing.jsx';
import Finder from '../sections/Finder.jsx';
import Marquee from '../components/Marquee.jsx';
import { MARQUEE_1, MARQUEE_2 } from '../data/home';
import { useReveal } from '../hooks/useReveal';
import { scrollToId } from '../lib/scroll';

export default function Home({ ready }) {
  const root = useRef(null);
  const { hash } = useLocation();
  useReveal(root);

  // pinned sections change the page height once images load — re-measure
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    const t = setTimeout(refresh, 400);
    window.addEventListener('load', refresh);
    return () => {
      clearTimeout(t);
      window.removeEventListener('load', refresh);
    };
  }, []);

  useEffect(() => {
    if (hash && ready) setTimeout(() => scrollToId(hash.slice(1)), 600);
  }, [hash, ready]);

  return (
    <main ref={root}>
      <Hero ready={ready} />
      <Marquee words={MARQUEE_1} variant="blue" />
      <Marquee words={MARQUEE_2} variant="white" />
      <Drip />
      <Services />
      <Lot />
      <Lifestyle />
      <Sourcing />
      <Finder />
    </main>
  );
}
