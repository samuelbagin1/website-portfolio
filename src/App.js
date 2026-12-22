import { Link } from 'react-router-dom';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Seo, { getAbsoluteUrl } from './components/Seo';
import BeholdWidget from './components/BeholdWidget';
import Action from './components/Action';
import LandingHero from './landing/LandingHero';
import HomeFooter from './landing/HomeFooter';
import HomeReel from './landing/HomeReel';
import GalleryDither from './landing/GalleryDither';
import useBrowserColor from './hooks/useBrowserColor';
import signature from './assets/sign samuelbagin-white.png';
import './landing/home.css';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const homeUrl = getAbsoluteUrl("/");
const personId = `${homeUrl}#samuel-bagin`;

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      url: homeUrl,
      name: "Samuel Bagin",
      description: "AI engineering, data engineering, web development, and creative portfolio by Samuel Bagin.",
      inLanguage: "en",
      author: { "@id": personId },
    },
    {
      "@type": "Person",
      "@id": personId,
      name: "Samuel Bagin",
      url: homeUrl,
      image: "https://res.cloudinary.com/dqktedlja/image/upload/v1750360702/yuyrtyff_Large_k2cr1a.jpg",
      jobTitle: "AI and data engineer; web developer",
      homeLocation: {
        "@type": "Country",
        name: "Slovakia",
      },
      knowsAbout: [
        "Artificial intelligence",
        "Data engineering",
        "Web development",
        "React",
        "Python",
        "Databases",
        "Software development",
        "Photography",
        "Videography",
        "Video editing",
      ],
      sameAs: [
        "https://github.com/samuelbagin1",
        "https://www.linkedin.com/in/samuel-bag%C3%ADn/",
        "https://www.instagram.com/samuelbagin/",
        "https://x.com/samuelbagin",
      ],
    },
  ],
};

export default function App() {
  const homeRef = useRef(null);
  const particleCanvas = useRef(null);
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);
  const [docked, setDocked] = useState(() => window.scrollY > 24);
  const [desktopFeed, setDesktopFeed] = useState(() => window.matchMedia('(min-width: 1024px)').matches);

  useBrowserColor('#0f0f0f');

  useLayoutEffect(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const content = contentRef.current;
      ScrollSmoother.create({
        wrapper: wrapperRef.current,
        content,
        smooth: 0.95,
        onFocusIn: (_, event) => event.target.id !== 'selected-work',
      });

      content.querySelectorAll('[data-home-reveal]').forEach((element) => {
        const reveal = gsap.timeline({
          scrollTrigger: {
            trigger: element,
            start: 'clamp(top 94%)',
            end: element.closest('footer') ? 'clamp(top 68%)' : 'clamp(bottom 9%)',
            scrub: true,
          },
        })
          .fromTo(element, { y: 20, opacity: 0.40 }, { y: 0, opacity: 1, duration: 0.29, ease: 'power2.out' });
        if (!element.closest('footer')) {
          reveal.to(element, { y: -8, opacity: 0.72, duration: 0.16, ease: 'power2.in' }, 0.84);
        }
      });

      content.querySelectorAll('[data-home-type]').forEach((element) => {
        gsap.fromTo(element, { clipPath: 'inset(-12% 100% -18% 0)' }, {
          clipPath: 'inset(-12% 0% -18% 0)',
          duration: 0.72,
          ease: 'steps(' + element.textContent.length + ')',
          scrollTrigger: {
            trigger: element,
            start: 'clamp(top 88%)',
            toggleActions: 'play none none reverse',
          },
        });
      });

      const sunset = content.querySelector('.home-sunset');
      gsap.fromTo(sunset.querySelector('.home-sunset-media'), { yPercent: -8 }, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: sunset,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.75,
        },
      });

      const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => window.cancelAnimationFrame(frame);
    }, homeRef.current);
    return () => motion.revert();
  }, []);

  useEffect(() => {
    const scroll = () => setDocked(window.scrollY > 24);
    const query = window.matchMedia('(min-width: 1024px)');
    const resize = () => setDesktopFeed(query.matches);
    window.addEventListener('scroll', scroll, { passive: true });
    query.addEventListener('change', resize);
    return () => { window.removeEventListener('scroll', scroll); query.removeEventListener('change', resize); };
  }, []);

  const handleHomeAnchor = (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest('a[href="#selected-work"], a[href="#home-top"]');
    if (!anchor) return;

    const smoother = ScrollSmoother.get();
    if (!smoother) return;

    event.preventDefault();
    if (anchor.hash === '#home-top') {
      homeRef.current.querySelector('.home-brand').focus({ preventScroll: true });
      smoother.scrollTo(0, true);
      return;
    }

    const target = contentRef.current.querySelector('#selected-work');
    target.focus({ preventScroll: true });
    smoother.scrollTo(target, true, 'top 84px');
  };

  return (
    <div className="samuel-home" id="home-top" ref={homeRef} onClick={handleHomeAnchor}>
      <Seo
        title="Samuel Bagin | AI & Data Engineer, Web Developer"
        description="Portfolio of Samuel Bagin, a Slovakia-based AI and data engineer and web developer building intelligent systems, data solutions, and web applications."
        image="https://res.cloudinary.com/dqktedlja/image/upload/v1750360702/yuyrtyff_Large_k2cr1a.jpg"
        schema={homeSchema}
      />
      <header className={'home-nav' + (docked ? ' docked' : '')}>
        <Link to="/" className="home-brand" aria-label="Samuel Bagin home">
          <img src={signature} width="1976" height="339" alt="" />
        </Link>
        <nav aria-label="Main navigation">
          <Link to="/portfolio" data-label="Portfolio">Portfolio</Link>
          <Link to="/skills" data-label="Skills">Skills</Link>
          <Link className="home-pill" to="/contact" data-label="Contact">Contact</Link>
        </nav>
      </header>

      <div className="home-backdrop" aria-hidden="true" />
      <canvas className="home-particles" ref={particleCanvas} aria-hidden="true" />
      <div className="home-scroll-wrapper" ref={wrapperRef}>
        <div ref={contentRef}>
          <main>
            <LandingHero canvas={particleCanvas} />
            <div className="home-editorial">
              <section className="home-bio" aria-labelledby="home-bio-title" data-home-reveal>
                <div className="home-portrait" data-particle-stage="ring">
                  <img src={homeSchema['@graph'][1].image} alt="Samuel Bagin" loading="lazy" decoding="async" />
                </div>
                <div data-particle-quiet>
                  <h2 id="home-bio-title" data-home-type>Hi, I’m Sam.</h2>
                  <p>I build AI systems and web applications, shoot photographs and make films. I’m currently studying at Slovak Technical University.</p>
                </div>
              </section>

              <section id="selected-work" className="home-work" aria-labelledby="home-work-title" tabIndex={-1}>
                <h2 id="home-work-title" data-particle-quiet data-home-type>Selected work</h2>
                <Link className="project-feature" to="/portfolio/develop/ai-based-knowledge-graph-construction-6a53ab28" data-particle-stage="graph" data-home-reveal>
                  <div className="project-feature-art">
                    <img src="https://res.cloudinary.com/dqktedlja/image/upload/v1783868199/develop/073a925e6dee48ec8f1ed3600_gspkq8.webp" alt="AI knowledge graph visualization" loading="lazy" decoding="async" />
                  </div>
                  <div className="project-feature-details" data-particle-quiet>
                    <h3>AI-Based Knowledge Graph Construction</h3>
                    <div className="project-feature-description">
                      <p>An AI pipeline that turns Slovak legal and financial PDFs into explainable Neo4j knowledge graphs for GraphRAG-style querying.</p>
                      <p className="project-outcome">The graph links extracted obligations back to the paragraphs they came from.</p>
                    </div>
                    <Action className="project-feature-action">Read case study</Action>
                  </div>
                </Link>
                <HomeReel />
              </section>

              <section className="home-photo" aria-labelledby="home-photo-title">
                <h2 id="home-photo-title" data-particle-quiet data-home-type>Photography</h2>
                <Link to="/portfolio/photo" className="home-sunset" data-particle-stage="sun" aria-label="Explore the photography portfolio">
                  <div className="home-sunset-media">
                    <img src="https://res.cloudinary.com/dqktedlja/image/upload/v1751052585/test/f15eef31795b4e26bfb626803_tadpfx.webp" alt="" loading="lazy" decoding="async" />
                  </div>
                </Link>
                <div className="home-photo-feed">
                  <GalleryDither />
                  <div className="home-gallery-photos">
                    <BeholdWidget id={desktopFeed ? '7eJB3FwDt4Ahpq9N9X1v' : 'U8gObnFVUObaIvrZ9kdA'} />
                  </div>
                </div>
              </section>
            </div>
          </main>
          <HomeFooter />
        </div>
      </div>
    </div>
  );
}
