import { useEffect, useRef } from 'react';
import { getGlassRenderer } from './glassRenderer';
import './glass-image.css';

const lensRadius = 150;

/**
 * A photo that arrives behind ribbed glass and clears. `scrub` ties the change to
 * scroll position. Otherwise it plays once when the image enters. Once clear, the
 * canvas is empty and the ordinary <img> is what the reader sees.
 */
export default function GlassImage({ src, alt = '', scrub = false, className = '', ...props }) {
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const canvasRef = useRef(null);
  // WebGL can only read images from hosts that allow it. Others stay plain photos.
  const readable = src.startsWith('https://res.cloudinary.com/');

  useEffect(() => {
    if (!readable || !window.IntersectionObserver
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const frame = frameRef.current;
    const image = imageRef.current;
    const context = canvasRef.current.getContext('2d');
    if (!context) return undefined;
    const hitArea = frame.closest('a, button') || frame;
    const lens = { x: 0, y: 0, size: 0 };
    let pointer = null;
    let renderer = null;
    let texture = null;
    let width = 0;
    let height = 0;
    let fit = [1, 1];
    let request = 0;
    let previous = 0;
    let elapsed = 0;
    let visible = false;
    let painted = false;

    function measure() {
      width = frame.clientWidth;
      height = frame.clientHeight;
      if (!width || !height || !image.naturalWidth) return;
      const ratio = Math.min(window.devicePixelRatio || 1, width > 1000 ? 1.25 : 1.75);
      context.canvas.width = Math.round(width * ratio);
      context.canvas.height = Math.round(height * ratio);
      const ratios = [width / image.naturalWidth, height / image.naturalHeight];
      const scale = getComputedStyle(image).objectFit === 'contain' ? Math.min(...ratios) : Math.max(...ratios);
      fit = [image.naturalWidth * scale / width, image.naturalHeight * scale / height];
      painted = false;
    }

    function prepare() {
      if (texture || !image.complete || !image.naturalWidth) return Boolean(texture);
      renderer = getGlassRenderer();
      if (!renderer) return false;
      try {
        texture = renderer.upload(image);
      } catch {
        // A blocked read leaves the photograph as it is.
        visible = false;
        return false;
      }
      measure();
      return true;
    }

    function render(now) {
      if (!visible) return;
      request = requestAnimationFrame(render);
      if (!prepare() || renderer.lost()) {
        if (texture && painted) context.clearRect(0, 0, context.canvas.width, context.canvas.height);
        painted = false;
        return;
      }
      const dt = previous ? Math.min(0.06, (now - previous) / 1000) : 0;
      previous = now;
      const bounds = frame.getBoundingClientRect();
      const view = window.innerHeight;
      if (bounds.top > view || bounds.bottom < 0) return;
      if (bounds.top < view * 0.92) elapsed += dt;
      const clear = Math.max(0, Math.min(1, scrub ? (view * 0.96 - bounds.top) / (view * 0.62) : elapsed / 1.5));

      if (pointer) {
        const follow = lens.size < 0.03 ? 1 : 1 - Math.exp(-dt * 10);
        lens.x += (pointer.x - bounds.left - lens.x) * follow;
        lens.y += (pointer.y - bounds.top - lens.y) * follow;
      }
      lens.size += ((pointer ? 1 : 0) - lens.size) * (1 - Math.exp(-dt * 7));
      const radius = lens.size < 0.01 ? 0 : lens.size * Math.min(lensRadius, width * 0.36);
      if (clear === 1 && !radius) {
        if (painted) context.clearRect(0, 0, context.canvas.width, context.canvas.height);
        painted = false;
        return;
      }
      renderer.draw(context, texture, { width, height, fit, clear, lens: [lens.x, lens.y, radius], time: now / 1000 });
      painted = true;
    }

    function move(event) {
      if (event.pointerType === 'mouse') pointer = { x: event.clientX, y: event.clientY };
    }
    function leave() {
      pointer = null;
    }

    const resize = new ResizeObserver(measure);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(request);
      previous = 0;
      if (visible) request = requestAnimationFrame(render);
    }, { rootMargin: '20% 0px' });
    resize.observe(frame);
    observer.observe(frame);
    hitArea.addEventListener('pointermove', move, { passive: true });
    hitArea.addEventListener('pointerleave', leave);
    return () => {
      visible = false;
      cancelAnimationFrame(request);
      resize.disconnect();
      observer.disconnect();
      hitArea.removeEventListener('pointermove', move);
      hitArea.removeEventListener('pointerleave', leave);
      if (texture) renderer.release(texture);
    };
  }, [src, scrub, readable]);

  return (
    <span className={`glass-image ${className}`.trim()} ref={frameRef}>
      <img {...(readable ? { crossOrigin: 'anonymous' } : {})} src={src} alt={alt} ref={imageRef} {...props} />
      <canvas ref={canvasRef} aria-hidden="true" />
    </span>
  );
}
