import { useEffect, useRef } from 'react';

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function ease(start, end, value) {
  const progress = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
}

function drawDot(context, x, y, size) {
  context.beginPath();
  context.arc(x + size / 2, y + size / 2, size * 0.56, 0, Math.PI * 2);
  context.fill();
}

function paintField(context, width, height, start, time, settle) {
  const step = width < 560 ? 5 : 7;
  const scaleX = 1 / width;
  const scaleY = 1 / (height - start);
  context.fillStyle = '#26211b';

  for (let y = start + step / 2, row = 0; y < height; y += step, row++) {
    const v = (y - start) * scaleY;
    const fold = Math.sin(v * 6.8 + time * 0.28);
    const cross = Math.cos(v * 11.6 - time * 0.19);
    const vertical = ease(0, 0.13, v) * (1 - ease(0.82, 1, v));
    const reveal = 0.25 + 0.75 * ease(v - 0.16, v + 0.22, settle);
    for (let x = step / 2, column = 0; x < width; x += step, column++) {
      const u = x * scaleX;
      const band = Math.sin(u * 14 - v * 8 + fold * 1.65 - time * 0.48);
      const grain = Math.sin(u * 30 + v * 14 + cross * 1.4 + time * 0.31);
      const density = 0.18 + 0.1 * band + 0.067 * grain + 0.045 * cross;
      const threshold = (bayer[(row % 4) * 4 + column % 4] + 0.5) / 16;
      if (density <= threshold) continue;

      const size = 1 + (density - threshold) * 3.3;
      const edge = 1 - ease(0.29, 0.5, Math.abs(u - 0.5));
      context.globalAlpha = (0.17 + density * 0.48) * reveal * vertical * edge;
      drawDot(context, x + cross * 2.1, y + band * 1.6, size);
    }
  }
  context.globalAlpha = 1;
}

function paintSand(context, width, length, time, strength) {
  if (!strength) return;
  context.fillStyle = '#c76a38';
  const count = width < 560 ? 420 : 760;
  for (let index = 0; index < count; index++) {
    const seed = (index * 0.61803398875) % 1;
    const family = (index * 0.41421356237) % 1;
    const drift = Math.sin(index * 16.91);
    const fall = (seed + time * (0.28 + family * 0.32)) % 1;
    const y = fall ** 1.65 * length;
    const lane = 0.21 + 0.58 * family;
    const fan = (family - 0.5) * width * fall * 0.36;
    const x = width * lane + fan + Math.sin(fall * 5 + lane * 26 + time * 0.85) * 12 + drift * (5 + 13 * fall);
    context.globalAlpha = strength * (0.18 + seed * 0.18) * ease(0.012, 0.13, fall) *
      (1 - ease(0.59, 1, fall));
    const size = 0.7 + family * 1.25;
    drawDot(context, x, y, size);
  }
  context.globalAlpha = 1;
}

export default function GalleryDither() {
  const canvas = useRef(null);

  useEffect(() => {
    const element = canvas.current;
    const gallery = element.parentElement;
    const context = element.getContext('2d');
    if (!context) return undefined;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;
    let time = 0;

    function draw(now) {
      if (!visible || !width || !height) return;
      if (motion.matches || now - previous >= 32) {
        time += previous ? Math.min((now - previous) / 1000, 0.06) : 0;
        previous = now;
        const bounds = element.getBoundingClientRect();
        const gap = Math.max(0, gallery.getBoundingClientRect().top - bounds.top);
        const view = window.innerHeight;
        const entry = (view - bounds.top) / view;
        const settle = motion.matches ? 1 : ease(0.20, 1.15, entry);
        context.clearRect(0, 0, width, height);
        paintField(context, width, height, gap, motion.matches ? 0 : time, settle);
        if (!motion.matches) {
          const strength = ease(0.03, 0.62, entry) * (1 - ease(1.02, 1.38, entry));
          paintSand(context, width, gap + Math.min(150, (height - gap) * 0.24), time, strength);
        }
      }
      if (!motion.matches) frame = requestAnimationFrame(draw);
    }

    function schedule() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible) frame = requestAnimationFrame(draw);
    }

    const resize = new ResizeObserver(() => {
      width = element.clientWidth;
      height = element.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      schedule();
    });
    const observe = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    resize.observe(element);
    observe.observe(element);
    motion.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observe.disconnect();
      motion.removeEventListener('change', schedule);
    };
  }, []);

  return <canvas className="home-gallery-dither" ref={canvas} aria-hidden="true" />;
}
