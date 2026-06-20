import { useEffect, useRef, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useScrollExperience(scope: RefObject<HTMLElement>, locked = false) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (locked) lenis.stop();
    else lenis.start();
  }, [locked]);

  useGSAP(() => {
    if (typeof window === 'undefined') return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = gsap.utils.toArray<HTMLElement>('[data-reveal]');

    if (reduceMotion) {
      gsap.set(revealTargets, { clearProps: 'all' });
      return;
    }

    const lenis = new Lenis({
      anchors: true,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;
    const updateScrollTrigger = () => ScrollTrigger.update();
    const updateLenis = (time: number) => lenis.raf(time * 1000);

    lenis.on('scroll', updateScrollTrigger);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    gsap.utils.toArray<HTMLElement>('[data-reveal-section]').forEach((section) => {
      const items = gsap.utils.toArray<HTMLElement>(section.querySelectorAll('[data-reveal]'));
      if (!items.length) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 92%',
          end: 'bottom 8%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .fromTo(
          items,
          { autoAlpha: 0, y: 26 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.24,
            ease: 'none',
            stagger: { each: 0.028, from: 'start' },
            overwrite: 'auto',
          },
        )
        .to(items, { autoAlpha: 1, y: 0, duration: 0.42, ease: 'none' })
        .to(items, {
          autoAlpha: 0,
          y: -18,
          duration: 0.24,
          ease: 'none',
          stagger: { each: 0.028, from: 'start' },
        });
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh, { once: true });

    return () => {
      window.removeEventListener('load', refresh);
      gsap.ticker.remove(updateLenis);
      lenis.off('scroll', updateScrollTrigger);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, { scope });
}
