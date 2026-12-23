import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { finishBoot } from '../lib/boot';
import painting from './assets/creation.jpg';
import './hero.css';

gsap.registerPlugin(ScrollTrigger);

const title = 'Novus Ordo Seclorum';
const fontFamily = 'Home Instrument Serif';

// Until the WebGL world is ready, and whenever it is unavailable, the hero is the
// plain heading and painting. The `particle-world` class on the page switches over.
export default function LandingHero({ canvas }) {
  const stage = useRef(null);
  const heading = useRef(null);
  const handsFrame = useRef(null);
  const copy = useRef(null);

  useEffect(() => {
    const hero = stage.current;
    const cue = copy.current;
    const root = hero.closest('.samuel-home');
    const targets = [...root.querySelectorAll('[data-particle-stage]')]
      .map(element => ({ element, name: element.dataset.particleStage }));
    const motion = gsap.matchMedia();

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const playhead = { progress: 0 };
      let world = null;
      let disposed = false;
      let frame = 0;

      const pin = gsap.to(playhead, {
        progress: 1,
        ease: 'none',
        onUpdate: () => {
          gsap.set(cue, { autoAlpha: 1 - Math.min(1, playhead.progress / 0.14) });
        },
        scrollTrigger: {
          id: 'landing-particle-hero',
          trigger: hero,
          pin: true,
          start: 'top top',
          end: () => '+=' + Math.round(hero.clientHeight * 2.4),
          scrub: true,
          refreshPriority: 1,
        },
      });

      const tick = time => {
        if (!document.hidden) world?.render(time);
      };
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => world?.resize());
      });

      function stop() {
        disposed = true;
        cancelAnimationFrame(frame);
        observer.disconnect();
        gsap.ticker.remove(tick);
        root.classList.remove('particle-world');
        world?.dispose();
        world = null;
      }

      function fallBack() {
        if (disposed) return;
        stop();
        // Without particles the pinned distance would be an empty scroll.
        pin.scrollTrigger?.kill(true);
        pin.kill();
        gsap.set(cue, { clearProps: 'opacity,visibility' });
        ScrollTrigger.refresh();
        finishBoot();
      }

      async function start() {
        const [{ mountParticleWorld }, { loadHands }] = await Promise.all([
          import('./particleWorld'),
          import('./particleShapes'),
          document.fonts?.load(`400 72px "${fontFamily}"`, title).catch(() => {}),
        ]);
        const handSamples = await loadHands();
        if (disposed) return;
        world = mountParticleWorld({
          canvas: canvas.current,
          root,
          hero,
          heading: heading.current,
          handsFrame: handsFrame.current,
          handSamples,
          targets,
          quietZones: [...root.querySelectorAll('[data-particle-quiet]')],
          readProgress: () => playhead.progress,
          onLost: fallBack,
        });
        root.classList.add('particle-world');
        observer.observe(hero);
        observer.observe(canvas.current);
        gsap.ticker.add(tick);
        finishBoot();
      }

      start().catch(fallBack);
      return stop;
    });

    motion.add('(prefers-reduced-motion: reduce)', finishBoot);

    return () => motion.revert();
  }, [canvas]);

  return (
    <section ref={stage} className="particle-hero h-svh" aria-labelledby="home-title">
      <h1 ref={heading} id="home-title" className="particle-hero__title">
        <span>Novus Ordo</span>{' '}<span>Seclorum</span>
      </h1>
      <div ref={handsFrame} className="particle-hero__hands" aria-hidden="true">
        <img src={painting} alt="" />
      </div>
      <p className="particle-hero__caption">I build AI systems and tell stories through film and photography.</p>
      <div ref={copy} className="particle-hero__copy">
        <a className="hero-cue" href="#selected-work">
          <span>Explore my work</span>
          <ArrowDown aria-hidden="true" size={16} />
        </a>
      </div>
    </section>
  );
}
