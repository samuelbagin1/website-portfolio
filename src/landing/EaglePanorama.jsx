import { useEffect, useRef } from 'react';
import panorama from './assets/eagle-panorama.webp';

export default function EaglePanorama() {
  const scene = useRef(null);
  const poster = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const surface = scene.current;
    const image = poster.current;
    const display = canvas.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let renderer;
    let pending = false;
    let visible = false;
    let disposed = false;
    let unavailable = false;

    async function syncScene() {
      const enabled = visible && !motion.matches;
      if (renderer) {
        renderer.setVisible(enabled);
        return;
      }
      if (!enabled || pending || unavailable) return;
      pending = true;
      try {
        const [{ mountEagleDepth }] = await Promise.all([import('./eagleDepth'), image.decode()]);
        if (!disposed && visible && !motion.matches) {
          renderer = mountEagleDepth(surface, display, image);
          renderer.setVisible(true);
        }
      } catch {
        unavailable = true;
      } finally {
        pending = false;
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncScene();
    });
    observer.observe(surface);
    motion.addEventListener('change', syncScene);
    return () => {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener('change', syncScene);
      renderer?.dispose();
    };
  }, []);

  return (
    <div className="home-footer-panorama" ref={scene} aria-hidden="true">
      <img src={panorama} alt="" width="1774" height="887" loading="lazy" ref={poster} />
      <canvas ref={canvas} />
    </div>
  );
}
