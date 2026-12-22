import { useEffect, useRef } from 'react';
import './loader.css';

const count = 420;
const cycle = 5.2;
const tau = Math.PI * 2;
const golden = Math.PI * (3 - Math.sqrt(5));

// The homepage's orb and ring in miniature. Each dot knows its place in both.
const dots = Array.from({ length: count }, (_, index) => {
  const y = 1 - (index + 0.5) / count * 2;
  const around = Math.sqrt(1 - y * y);
  const angle = index * golden;
  const grain = (index * 0.618034) % 1;
  const orbit = grain * tau;
  const radius = 0.86 + ((index * 0.754878) % 1) * 0.16;
  return {
    grain,
    orb: [Math.cos(angle) * around * 0.78, y * 0.78, Math.sin(angle) * around * 0.78],
    ring: [Math.cos(orbit) * radius, (((index * 0.569840) % 1) - 0.5) * 0.07, Math.sin(orbit) * radius],
  };
});

function smooth(value) {
  const ratio = Math.min(1, Math.max(0, value));
  return ratio * ratio * (3 - 2 * ratio);
}

function draw(context, size, time) {
  const phase = time % cycle / cycle;
  // Rest as an orb, open into the ring, rest, and gather again.
  const open = phase < 0.5 ? (phase - 0.14) / 0.32 : 1 - (phase - 0.64) / 0.32;
  const turn = time * 0.9;
  const tilt = 0.42;
  context.clearRect(0, 0, size, size);
  for (const { grain, orb, ring } of dots) {
    const blend = smooth((open - grain * 0.4) / 0.6);
    const swell = 1 + blend * (1 - blend) * 0.7;
    const x = (orb[0] + (ring[0] - orb[0]) * blend) * swell;
    const y = (orb[1] + (ring[1] - orb[1]) * blend) * swell;
    const z = (orb[2] + (ring[2] - orb[2]) * blend) * swell;
    const turnedX = x * Math.cos(turn) + z * Math.sin(turn);
    const turnedZ = z * Math.cos(turn) - x * Math.sin(turn);
    const depth = turnedZ * Math.cos(tilt) - y * Math.sin(tilt);
    const scale = size * 0.4 / (1 - depth * 0.18);
    context.globalAlpha = 0.16 + 0.74 * smooth((depth + 1) / 2);
    context.beginPath();
    context.arc(
      size / 2 + turnedX * scale,
      size / 2 + (y * Math.cos(tilt) + turnedZ * Math.sin(tilt)) * scale,
      size * (0.0042 + grain * 0.0036) * (1 + depth * 0.3),
      0,
      tau
    );
    context.fill();
  }
}

/** Decorative. The parent says in words what is loading. */
export default function Loader() {
  const canvas = useRef(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext('2d');
    if (!context || !window.IntersectionObserver) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let size = 0;
    let visible = false;

    function render(now) {
      draw(context, size, still.matches ? 0 : now / 1000);
      if (!still.matches) frame = requestAnimationFrame(render);
    }

    function update() {
      cancelAnimationFrame(frame);
      if (!visible) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      size = element.clientWidth;
      element.width = size * ratio;
      element.height = size * ratio;
      context.scale(ratio, ratio);
      context.fillStyle = getComputedStyle(element).color;
      frame = requestAnimationFrame(render);
    }

    // Long galleries mount many loaders. Only those on screen draw.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    still.addEventListener('change', update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      still.removeEventListener('change', update);
    };
  }, []);

  return <canvas className="loader" ref={canvas} aria-hidden="true" />;
}
