import { useEffect, useRef } from 'react';
import './ascii-image.css';

const ramp = ' .:-=+*#%@';
const lensRadius = 96;
const photo = 0;
const tinted = 1;
const mono = 2;

// Cloudinary can serve a thumbnail, so sampling never re-downloads the full photograph.
function thumbnail(src) {
  return src.replace(/(res\.cloudinary\.com\/[^/]+\/(?:image|video)\/upload\/)/, '$1w_240/');
}

function noise(column, row) {
  const value = Math.sin(column * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

// Reads one colour per cell using the same crop as the visible <img>.
function sampleCells(source, columns, rows, fit) {
  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const ratios = [columns / source.naturalWidth, rows / source.naturalHeight];
  const scale = fit === 'contain' ? Math.min(...ratios) : Math.max(...ratios);
  const width = source.naturalWidth * scale;
  const height = source.naturalHeight * scale;
  context.drawImage(source, (columns - width) / 2, (rows - height) / 2, width, height);
  return context.getImageData(0, 0, columns, rows).data;
}

function paintPlate(pixels, columns, rows, cell, ratio, colored) {
  const plate = document.createElement('canvas');
  plate.width = Math.round(columns * cell * ratio);
  plate.height = Math.round(rows * cell * ratio);
  const context = plate.getContext('2d');
  context.scale(ratio, ratio);
  context.fillStyle = '#0f0f0f';
  if (!colored) context.fillRect(0, 0, columns * cell, rows * cell);
  context.font = `600 ${cell * (colored ? 0.82 : 1.05)}px ui-monospace, Menlo, Consolas, monospace`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (let index = 0; index < columns * rows; index++) {
    const x = (index % columns + 0.5) * cell;
    const y = (Math.floor(index / columns) + 0.5) * cell;
    if (colored) {
      // Tinted cells are dots, so the photograph shows through between them.
      context.fillStyle = '#0f0f0f';
      context.beginPath();
      context.arc(x, y, cell * 0.48, 0, Math.PI * 2);
      context.fill();
    }
    const [red, green, blue] = [pixels[index * 4], pixels[index * 4 + 1], pixels[index * 4 + 2]];
    const light = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
    const glyph = ramp[Math.min(ramp.length - 1, Math.floor(Math.pow(light, 0.95) * (ramp.length - 1) + 0.4))];
    if (glyph === ' ') continue;
    const lift = channel => Math.min(255, Math.round(channel * 1.15 + 28));
    const grey = Math.round(90 + light * 150);
    context.fillStyle = colored ? `rgb(${lift(red)} ${lift(green)} ${lift(blue)})` : `rgb(${grey} ${grey} ${grey})`;
    context.fillText(glyph, x, y);
  }
  return plate;
}

/**
 * A photo that arrives as ASCII and resolves into the image. `scrub` ties the
 * change to scroll position. Otherwise it plays once when the image enters.
 */
export default function AsciiImage({ src, alt = '', scrub = false, className = '', ...props }) {
  const frameRef = useRef(null);
  const imageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return undefined;
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return undefined;
    const hitArea = frame.closest('a, button') || frame;
    const source = new Image();
    let plates = null;
    let states = null;
    let columns = 0;
    let rows = 0;
    let cell = 0;
    let request = 0;
    let previous = 0;
    let elapsed = 0;
    let visible = false;
    let pointer = null;
    let lens = 0;

    function build() {
      const width = frame.clientWidth;
      const height = frame.clientHeight;
      if (!source.naturalWidth || !width || !height) return;
      cell = Math.max(7, Math.min(14, width / 72));
      columns = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      const ratio = Math.min(window.devicePixelRatio || 1, width > 1000 ? 1.5 : 2);
      const pixels = sampleCells(source, columns, rows, getComputedStyle(imageRef.current).objectFit);
      plates = {
        [tinted]: paintPlate(pixels, columns, rows, cell, ratio, true),
        [mono]: paintPlate(pixels, columns, rows, cell, ratio, false),
      };
      canvas.width = plates[mono].width;
      canvas.height = plates[mono].height;
      canvas.style.width = `${columns * cell}px`;
      canvas.style.height = `${rows * cell}px`;
      states = new Uint8Array(columns * rows);
    }

    function render(now) {
      if (!visible) return;
      request = requestAnimationFrame(render);
      if (!plates) return;
      const dt = previous ? Math.min(0.06, (now - previous) / 1000) : 0;
      previous = now;
      const bounds = frame.getBoundingClientRect();
      const view = window.innerHeight;
      if (bounds.top < view * 0.92) elapsed += dt;
      const progress = scrub ? (view * 0.94 - bounds.top) / (view * 0.6) : elapsed / 1.2;
      lens += ((pointer ? 1 : 0) - lens) * (1 - Math.exp(-dt * 9));
      const radius = lens < 0.02 ? 0 : lens * Math.min(lensRadius, bounds.width * 0.3);
      const pointerX = pointer ? pointer.x - bounds.left : render.x;
      const pointerY = pointer ? pointer.y - bounds.top : render.y;
      render.x = pointerX;
      render.y = pointerY;

      const step = canvas.width / columns;
      for (let index = 0; index < states.length; index++) {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const grain = noise(column, row);
        const order = 0.76 * row / rows + 0.24 * grain;
        let state = progress >= order ? photo : progress >= order - 0.3 ? tinted : mono;
        if (state === photo && radius) {
          const distance = Math.hypot((column + 0.5) * cell - pointerX, (row + 0.5) * cell - pointerY);
          if (distance < radius * (0.65 + grain * 0.35)) state = tinted;
        }
        if (state === states[index]) continue;
        states[index] = state;
        // Whole pixels keep neighbouring cells from leaving hairline seams.
        const x = Math.round(column * step);
        const y = Math.round(row * step);
        const width = Math.round((column + 1) * step) - x;
        const height = Math.round((row + 1) * step) - y;
        context.clearRect(x, y, width, height);
        if (state !== photo) context.drawImage(plates[state], x, y, width, height, x, y, width, height);
      }
    }

    function move(event) {
      if (event.pointerType === 'mouse') pointer = { x: event.clientX, y: event.clientY };
    }
    function leave() {
      pointer = null;
    }

    const resize = new ResizeObserver(build);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(request);
      previous = 0;
      if (visible) {
        if (!source.src) source.src = thumbnail(src);
        request = requestAnimationFrame(render);
      }
    }, { rootMargin: '30% 0px' });

    source.crossOrigin = 'anonymous';
    // A failed or blocked sample leaves the ordinary photograph in place.
    source.onload = () => {
      build();
      resize.observe(frame);
    };
    observer.observe(frame);
    hitArea.addEventListener('pointermove', move, { passive: true });
    hitArea.addEventListener('pointerleave', leave);
    return () => {
      visible = false;
      cancelAnimationFrame(request);
      source.onload = null;
      resize.disconnect();
      observer.disconnect();
      hitArea.removeEventListener('pointermove', move);
      hitArea.removeEventListener('pointerleave', leave);
    };
  }, [src, scrub]);

  return (
    <span className={`ascii-image ${className}`.trim()} ref={frameRef}>
      <img src={src} alt={alt} ref={imageRef} {...props} />
      <canvas ref={canvasRef} aria-hidden="true" />
    </span>
  );
}
