import { useEffect, useRef } from 'react';
import { getPhotoRenderer } from './photoRenderer';
import './reveal-image.css';

/**
 * A photo that develops like a darkroom print. `scrub` ties the change to scroll
 * position. Otherwise it plays once when the image enters. When finished, the canvas
 * is empty and the reader sees the ordinary <img>. A moving mouse ripples it like water.
 */
export default function RevealImage({ src, alt = '', scrub = false, className = '', ...props }) {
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
    const ripple = { x: 0, y: 0, strength: 0 };
    let pointer = null;
    let stirred = 0;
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
      renderer = getPhotoRenderer();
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
      const develop = Math.max(0, Math.min(1, scrub ? (view * 0.92 - bounds.top) / (view * 0.76) : elapsed / 1.9));

      if (pointer) {
        const follow = ripple.strength < 0.03 ? 1 : 1 - Math.exp(-dt * 9);
        ripple.x += (pointer.x - bounds.left - ripple.x) * follow;
        ripple.y += (pointer.y - bounds.top - ripple.y) * follow;
      }
      // Movement stirs the surface, which then settles by itself.
      ripple.strength = Math.min(1, ripple.strength + stirred / 260) * Math.exp(-dt * 1.9);
      stirred = 0;
      if (ripple.strength < 0.015) ripple.strength = 0;
      if (develop === 1 && !ripple.strength) {
        if (painted) context.clearRect(0, 0, context.canvas.width, context.canvas.height);
        painted = false;
        return;
      }
      renderer.draw(context, texture, {
        width, height, fit, develop, ripple: [ripple.x, ripple.y, ripple.strength], time: (now / 1000) % 600,
      });
      painted = true;
    }

    function move(event) {
      if (event.pointerType !== 'mouse') return;
      if (pointer) stirred += Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
      pointer = { x: event.clientX, y: event.clientY };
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
    <span className={`reveal-image ${className}`.trim()} ref={frameRef}>
      <img {...(readable ? { crossOrigin: 'anonymous' } : {})} src={src} alt={alt} ref={imageRef} {...props} />
      <canvas ref={canvasRef} aria-hidden="true" />
    </span>
  );
}
