import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import painting from './assets/creation.jpg';
import './hero.css';

gsap.registerPlugin(ScrollTrigger);

const title = 'Novus Ordo Seclorum';
const fontFamily = 'Home Instrument Serif';
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const tau = Math.PI * 2;
const panelThreshold = 0.3;
const orbLeft = 0.265;
const fingertipGap = 394;

const outlines = [
  'M0 262 Q57 237 110 211 Q136 201 163 215 L212 223 Q239 223 260 234 L294 256 Q318 266 332 274 L351 290 L382 329 Q397 349 384 351 Q374 356 358 338 L338 316 L350 349 L359 380 Q360 393 348 390 L332 377 Q329 395 317 386 L301 363 L288 331 L266 307 L244 295 Q238 314 251 327 L283 355 Q306 371 295 381 Q285 393 269 377 L240 360 Q210 346 186 333 Q161 320 146 297 L139 279 Q103 285 69 315 L0 397 Z',
  'M840 215 Q789 244 746 247 Q705 249 661 262 Q629 272 593 289 L555 302 Q532 303 507 302 Q478 297 465 302 Q444 306 428 313 Q414 315 405 322 Q399 326 404 333 Q411 342 426 339 Q447 338 466 332 L486 330 L504 345 L516 351 Q501 364 489 380 Q478 397 492 402 L505 399 L510 407 L497 454 Q494 470 509 470 Q519 469 525 453 Q524 472 537 467 Q551 457 558 432 L571 408 Q594 410 611 400 Q631 392 655 378 L678 357 Q711 361 746 365 Q791 374 840 371 Z'
];

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function smooth(start, end, value) {
  const ratio = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return ratio * ratio * (3 - 2 * ratio);
}

function mix(start, end, progress) {
  return start + (end - start) * progress;
}

function sampleMask(context, width, height, cell, hands = false) {
  const pixels = context.getImageData(0, 0, width, height).data;
  const points = [];
  for (let y = cell / 2, row = 0; y < height; y += cell, row++) {
    for (let x = cell / 2, column = 0; x < width; x += cell, column++) {
      const i = 4 * (Math.floor(y) * width + Math.floor(x));
      if (pixels[i + 3] === 0) continue;
      const coverage = pixels[i + 3] / 255;
      const light = hands
        ? (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) / 255
        : 0.87 + Math.sin(x / 20 + y / 32) * 0.035;
      const isFingertip = hands && x >= 400 && x < 451 && y >= 116 && y < 151;
      // Keep the shaded base of the extended index finger connected in the dither.
      const tone = coverage * Math.max(isFingertip ? 0.45 : 0, Math.pow(light, hands ? 1.42 : 1));
      const threshold = (bayer[(row % 4) * 4 + column % 4] + 0.5) / 16;
      if (tone >= threshold) points.push({ x, y, light: hands ? 0.58 + light * 0.36 : 1 });
    }
  }
  return points;
}

function sampleHands(image) {
  const source = document.createElement('canvas');
  source.width = 840;
  source.height = 300;
  const context = source.getContext('2d', { willReadFrequently: true });
  if (!context) return [];

  context.translate(0, -192);
  const mask = new Path2D();
  outlines.forEach(outline => mask.addPath(new Path2D(outline)));
  context.clip(mask);
  context.drawImage(image, 0, 0, 840, 672);

  return sampleMask(context, 840, 300, 2, true);
}

function sampleTitle(heading, stageBounds, width, cell) {
  const style = getComputedStyle(heading);
  const fontSize = parseFloat(style.fontSize);
  const bounds = heading.getBoundingClientRect();
  const top = Math.floor(bounds.top - stageBounds.top) - 3;
  const height = Math.ceil(bounds.height) + 6;
  const source = document.createElement('canvas');
  source.width = width;
  source.height = height;
  const context = source.getContext('2d', { willReadFrequently: true });
  if (!context) return [];
  context.fillStyle = '#fff';
  context.font = style.font;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';

  for (const word of heading.children) {
    const line = word.getBoundingClientRect();
    const text = word.textContent;
    const metrics = context.measureText(text);
    const ascent = metrics.fontBoundingBoxAscent ?? fontSize * 0.82;
    const descent = metrics.fontBoundingBoxDescent ?? fontSize * 0.18;
    const baseline = line.top - stageBounds.top - top + (line.height + ascent - descent) / 2;
    context.fillText(text, line.left + line.width / 2 - stageBounds.left, baseline);
  }

  return sampleMask(context, width, height, cell).map(point => ({ ...point, y: point.y + top }));
}

function assignOrbPoints(sourcePoints) {
  const random = randomSequence(12821);
  return sourcePoints.filter(() => random() >= 0.05).map(source => {
    const angle = random() * tau;
    const band = Math.floor(random() * 7);
    const along = random() * tau;
    const fold = Math.sin(along * 2 + band) * 0.37 + Math.sin(along * 3 - band) * 0.17;
    const filament = random() < 0.67;
    const latitude = filament
      ? (band - 3) * 0.34 + fold + (random() - 0.5) * (0.11 + 0.22 * Math.abs(fold))
      : Math.asin(2 * random() - 1);
    const shell = 0.95 + 0.045 * Math.sin(along * 3 + latitude * 5);
    const radius = shell * Math.cos(latitude);

    return {
      ...source,
      delay: random() * 0.17,
      phase: angle,
      orbX: radius * Math.cos(along),
      orbY: shell * Math.sin(latitude),
      orbZ: radius * Math.sin(along),
      filament,
      spark: random() < 0.042,
      size: 0.45 + random() * 0.7,
      stream: random() * 2 - 1,
    };
  });
}

function drawPoint(context, x, y, size, opacity) {
  context.globalAlpha = opacity;
  context.fillRect(x - size / 2, y - size / 2, size, size);
}

function followTargets(targets, viewHeight, viewWidth) {
  const focus = viewHeight * 0.52;
  const frames = targets.map(({ element, kind, radius }) => {
    const bounds = element.getBoundingClientRect();
    return { kind, radius, bounds, anchor: bounds.top + Math.min(bounds.height / 2, viewHeight * 0.35) };
  }).filter(frame => frame.bounds.height > 0);
  let next = frames.findIndex(frame => frame.anchor >= focus);
  if (next < 0) next = frames.length - 1;
  const from = Math.max(0, next - 1);
  const fraction = Math.max(0, Math.min(1, (focus - frames[from].anchor) /
    Math.max(1, frames[next].anchor - frames[from].anchor)));
  return {
    frames,
    position: from === next ? next : from + fraction,
    entry: smooth(viewHeight * 0.77, viewHeight * 1.4, frames[0].bounds.top),
    entryX: viewWidth * orbLeft,
    entryY: viewHeight * 0.91,
  };
}

function portraitPoint(particle, bounds, time) {
  const drift = Math.sin(particle.phase + time * 0.44);
  const angle = 4.55 + particle.stream * 2.2 + drift * 0.1;
  const radius = bounds.width * 0.5 + 12 + particle.size * 12 + drift * 4;
  const centerX = bounds.left + bounds.width / 2;
  return {
    x: centerX + Math.cos(angle) * Math.min(radius, centerX - 7),
    y: bounds.top + bounds.height / 2 + Math.sin(angle) * (radius + 7) + drift * 4,
  };
}

function sunsetPoint(particle, bounds, time) {
  const along = particle.stream;
  const drift = Math.sin(particle.phase + time * 0.29);
  return {
    x: bounds.left + bounds.width / 2 + along * bounds.width * 0.43 + drift * 24,
    y: bounds.top - 12 + Math.sin(along * 2.4 + time * 0.28) * 29 +
      Math.cos(particle.phase) * (particle.spark ? 54 : 26) + along * 22,
  };
}

function sandPassage(from, to) {
  return {
    top: from.bounds.bottom + 12,
    bottom: to.bounds.top - (to.kind === 'outline' ? 12 : 0),
    x: (from.bounds.left + from.bounds.right) / 2,
  };
}

function drawSand(context, passage, viewHeight, time, opacity) {
  const { top, bottom, x: center } = passage;
  const length = bottom - top;
  if (length < 24 || top >= viewHeight || bottom <= 0 || !opacity) return;
  const strength = opacity * smooth(0, 0.26, (viewHeight - top) / viewHeight) *
    smooth(0, 0.28, bottom / viewHeight);
  const count = Math.min(1300, Math.round(length * 3.1));
  const translucency = 0.20;

  context.fillStyle = '#434343';
  for (let index = 0; index < count; index++) {
    const seed = (index * 0.61803398875) % 1;
    const rate = (index * 0.41421356237) % 1;
    const variance = Math.sin(index * 17.31);
    const phase = ((seed + time * (0.32 + rate * 0.23)) % 1) ** 1.48;
    const y = top + length * phase;
    if (y < -4 || y > viewHeight + 4) continue;

    const edge = Math.sin(Math.PI * phase);
    const spread = 3.2 + edge * (rate < 0.12 ? 17 : 10);
    const x = center + variance * spread + edge * Math.sin(phase * 11 - time * 0.77) * 2.8;
    const alpha = translucency * strength * (0.15 + seed * 0.23) *
      (0.48 + 0.52 * smooth(0, 0.09, phase) * (1 - smooth(0.91, 1, phase)));
    drawPoint(context, x, y, 0.68 + rate * 1.12, alpha);
  }
}

function streamPoint(particle, destination, time) {
  const point = portraitPoint(particle, destination.frames[0].bounds, time);
  const along = particle.stream;
  const entryX = destination.entryX + along * 50;
  const entryY = destination.entryY + along * 29 + Math.sin(along * 4 + time * 0.4) * 12;
  return {
    x: mix(point.x, entryX, destination.entry),
    y: mix(point.y, entryY, destination.entry),
  };
}

function roundedPerimeter(bounds, radius) {
  const offset = 12;
  const left = bounds.left - offset;
  const right = bounds.right + offset;
  const top = bounds.top - offset;
  const bottom = bounds.bottom + offset;
  const corner = radius + offset;
  const horizontal = right - left - 2 * corner;
  const vertical = bottom - top - 2 * corner;
  const arc = corner * Math.PI / 2;
  const perimeter = 2 * (horizontal + vertical) + 4 * arc;
  const edges = [
    [left + corner, top, 1, 0, horizontal, right - corner, top + corner],
    [right, top + corner, 0, 1, vertical, right - corner, bottom - corner],
    [right - corner, bottom, -1, 0, horizontal, left + corner, bottom - corner],
    [left, bottom - corner, 0, -1, vertical, left + corner, top + corner],
  ];

  function pointAt(fraction, jitter) {
    let distance = (fraction % 1) * perimeter;
    for (let index = 0; index < edges.length; index++) {
      const [x, y, dx, dy, length, cx, cy] = edges[index];
      if (distance <= length) {
        return { x: x + dx * distance + dy * jitter, y: y + dy * distance - dx * jitter };
      }
      distance -= length;
      if (distance <= arc) {
        const angle = (index - 1) * Math.PI / 2 + distance / corner;
        return { x: cx + Math.cos(angle) * (corner + jitter), y: cy + Math.sin(angle) * (corner + jitter) };
      }
      distance -= arc;
    }
    return { x: left + corner, y: top };
  }
  return { pointAt, topCenter: horizontal / (2 * perimeter) };
}

function perimeterPoint(outline, particle, index, count, time, spread = 1) {
  const fraction = ((index + particle.stream * 0.39) / count + time / 128 + 1) % 1;
  const direction = (fraction - outline.topCenter + 1.5) % 1 - 0.5;
  const jitter = Math.sin(time * 0.15 + particle.phase) * (particle.spark ? 3.1 : 1.5);
  return outline.pointAt(outline.topCenter + direction * spread + 1, jitter * spread);
}

function frameVisibility(bounds, viewHeight) {
  return (1 - smooth(0.74, 0.99, bounds.top / viewHeight)) * smooth(0.025, 0.43, bounds.bottom / viewHeight);
}

export function LandingHero({ overlay }) {
  const stage = useRef(null);
  const heading = useRef(null);
  const handsFrame = useRef(null);
  const canvas = useRef(null);
  const copy = useRef(null);

  useEffect(() => {
    const section = stage.current;
    const element = canvas.current;
    const overlayElement = overlay.current;
    const still = element.getContext('2d');
    const moving = overlayElement.getContext('2d');
    if (!still || !moving) return undefined;
    const home = section.closest('.samuel-home');
    const targets = [...home.querySelectorAll('[data-particle-focus]')].map(element => ({
      element,
      kind: element.hasAttribute('data-particle-outline') ? 'outline' : element.dataset.particleFocus,
      radius: parseFloat(getComputedStyle(element).borderTopLeftRadius),
    }));
    const workTitle = home.querySelector('#home-work-title');

    const motion = gsap.matchMedia();
    const image = new Image();
    const playhead = { progress: 0 };
    const panel = { closure: 0 };
    let handSamples = [];
    let particles = [];
    let stream = [];
    let previousProgress = -1;
    let previousScale = -1;
    let width = 0;
    let height = 0;
    let cell = 2;
    let frame = 0;
    let disposed = false;
    let animated = false;
    let previousTime = -1;
    let pixelRatio = 1;
    let editorialPosition = null;
    let editorialTime = 0;
    let flowingPassage = -1;
    let passageOpacity = 0;

    function drawStage(context, stage, weight, viewHeight, destination, time) {
      if (stage.kind === 'gallery' || weight < 0.003) return;
      const { bounds } = stage;
      const visible = frameVisibility(bounds, viewHeight);
      const strength = weight * Math.max(visible, stage.kind === 'portrait' ? destination.entry * 0.9 : 0);
      if (strength < 0.003) return;
      const outline = stage.kind === 'outline' ? roundedPerimeter(bounds, stage.radius) : null;
      const sunset = stage.kind === 'landscape';
      context.fillStyle = sunset ? '#d7743d' : '#161616';

      for (let index = 0; index < stream.length; index++) {
        const particle = stream[index];
        let point;
        let opacity;
        let size;
        if (outline) {
          point = perimeterPoint(outline, particle, index, stream.length, time);
          opacity = particle.spark ? 0.84 : 0.59;
          size = particle.size * 1.9;
        } else if (sunset) {
          if (index % 2 !== 0) continue;
          point = sunsetPoint(particle, bounds, time);
          const drift = 0.5 + 0.5 * Math.sin(particle.phase + time * 0.53);
          opacity = drift * (particle.spark ? 0.22 : 0.13);
          size = particle.size * 1.45;
        } else {
          point = streamPoint(particle, destination, time);
          opacity = particle.spark ? 0.48 : 0.24;
          size = particle.size * 1.4;
        }
        drawPoint(context, point.x, point.y, size, strength * opacity);
      }
    }

    function drawPortraitTransfer(context, destination, amount, viewHeight, time) {
      const portrait = destination.frames[0].bounds;
      const project = destination.frames[1];
      const title = workTitle.getBoundingClientRect();
      const contract = smooth(0.10, 0.35, amount);
      const travel = smooth(0.34, 0.80, amount);
      const arrive = smooth(0.80, 0.99, amount);
      const top = portrait.bottom + 20;
      const bottom = project.bounds.top - 12;
      const centerX = portrait.left + portrait.width / 2;
      const targetX = project.bounds.left + project.bounds.width / 2;
      const y = mix(top, bottom, travel);
      const x = mix(centerX, targetX, smooth(0, 0.83, travel));
      const aroundTitle = smooth(top, Math.max(top + 1, title.top - 22), y) *
        (1 - smooth(Math.min(bottom - 1, title.bottom + 22), bottom, y));
      const detour = title.right + 24 < context.canvas.clientWidth - 16 ? title.right + 24 : title.left - 19;
      const crossing = smooth(title.left - 30, title.left - 4, x) *
        (1 - smooth(title.right + 4, title.right + 30, x));
      const coreX = mix(x, Math.max(12, detour), aroundTitle * crossing);
      const visiblePortrait = Math.max(smooth(0.025, 0.43, portrait.bottom / viewHeight), destination.entry * 0.9);
      const visibleProject = frameVisibility(project.bounds, viewHeight);
      const outline = arrive > 0 ? roundedPerimeter(project.bounds, project.radius) : null;

      context.fillStyle = '#161616';
      for (let index = 0; index < stream.length; index++) {
        const particle = stream[index];
        const point = streamPoint(particle, destination, time);
        const angle = particle.phase + time * 0.85 + travel * tau;
        const radius = 2 + Math.sqrt((particle.stream + 1) / 2) * (particle.spark ? 16 : 9);
        const spread = smooth(particle.delay * 0.85, 1, arrive);
        const release = smooth(0, 0.24, spread);
        const core = {
          x: mix(point.x, coreX + Math.cos(angle) * radius, contract),
          y: mix(point.y, y + Math.sin(angle) * radius, contract),
        };
        const rim = outline ? perimeterPoint(outline, particle, index, stream.length, time, spread) : core;
        const strength = mix(mix(visiblePortrait, 1, contract), visibleProject, release);
        const opacity = mix(mix(particle.spark ? 0.48 : 0.24, 0.32, contract), particle.spark ? 0.84 : 0.59, release);
        drawPoint(
          context,
          mix(core.x, rim.x, release), mix(core.y, rim.y, release),
          particle.size * mix(mix(1.4, 1.1, contract), 1.9, release),
          strength * opacity,
        );
      }
    }

    function drawActiveSand(context, frames, viewHeight, time, dt) {
      const passages = [sandPassage(frames[1], frames[2]), sandPassage(frames[2], frames[3])];
      let next = -1;
      let distance = Infinity;
      passages.forEach(({ top, bottom }, index) => {
        if (top >= viewHeight || bottom <= 0) return;
        const toCenter = Math.abs((top + bottom) / 2 - viewHeight * 0.52);
        if (toCenter >= distance) return;
        next = index;
        distance = toCenter;
      });
      if (next !== flowingPassage) {
        passageOpacity = Math.max(0, passageOpacity - dt / 0.20);
        if (!passageOpacity) flowingPassage = next;
      }
      if (next === flowingPassage && next !== -1) {
        passageOpacity = Math.min(1, passageOpacity + dt / 0.30);
      }
      if (flowingPassage !== -1) {
        drawSand(context, passages[flowingPassage], viewHeight, time, smooth(0, 1, passageOpacity));
      }
    }

    function drawEditorial(context, destination, viewHeight, time) {
      const dt = Math.min(0.065, Math.max(0, time - editorialTime));
      editorialTime = time;
      editorialPosition = editorialPosition === null ? destination.position
        : mix(editorialPosition, destination.position, 1 - Math.exp(-dt / 0.12));
      const position = Math.min(editorialPosition, destination.frames.length - 1);
      const from = Math.floor(position);
      const to = Math.ceil(position);
      const fade = smooth(0.18, 0.82, position - from);
      drawActiveSand(context, destination.frames, viewHeight, time, dt);
      if (from === 0 && to === 1) {
        drawPortraitTransfer(context, destination, position, viewHeight, time);
        return;
      }
      drawStage(context, destination.frames[from], 1 - fade, viewHeight, destination, time);
      if (to !== from) drawStage(context, destination.frames[to], fade, viewHeight, destination, time);
    }

    function draw(time = 0) {
      if (disposed || !width || !height) return;
      const progress = playhead.progress;
      const context = animated ? moving : still;
      const viewportHeight = overlayElement.height / pixelRatio;
      const viewportWidth = overlayElement.width / pixelRatio;
      const handoff = animated ? smooth(0.94, 1, progress) : 0;
      const departure = smooth(0.55, 0.91, progress);
      const collapse = smooth(0.73, 0.94, progress);
      const orbFade = 1 - smooth(0.87, 0.94, progress);
      const daylight = smooth(0.58, 0.96, progress);
      const destination = handoff > 0 ? followTargets(targets, viewportHeight, viewportWidth) : null;
      if (progress !== previousProgress) {
        const copyOpacity = 1 - smooth(0.06, 0.32, progress);
        copy.current.style.opacity = copyOpacity;
        copy.current.style.visibility = copyOpacity > 0 ? '' : 'hidden';
        section.style.setProperty('--hero-darkness', 1 - daylight);
        section.style.setProperty('--orb-caption', smooth(0.72, 0.86, progress));
        previousProgress = progress;
      }
      const panelScale = (1 - 0.25 * Math.min(1, progress / panelThreshold)) * (1 - panel.closure);
      if (panelScale !== previousScale) {
        section.style.setProperty('--hero-panel-scale', panelScale);
        previousScale = panelScale;
      }
      context.clearRect(0, 0, animated ? viewportWidth : width, animated ? viewportHeight : height);

      if (handoff === 1) {
        drawEditorial(context, destination, viewportHeight, time);
        context.globalAlpha = 1;
        return;
      }
      editorialPosition = null;
      flowingPassage = -1;
      passageOpacity = 0;

      const offset = animated ? section.getBoundingClientRect().top : 0;
      const centerX = width * mix(0.5, orbLeft, departure);
      const centerY = height * mix(0.51, 0.61, departure) + offset + Math.sin(time * 0.57) * 8;
      const radius = Math.min(width * 0.36, height * 0.34, 300) *
        mix(1, 0.44, departure) * mix(1, 0.065, collapse);
      const angle = time * 0.12 + progress * 0.48 + collapse * 0.85;
      const sine = Math.sin(angle);
      const cosine = Math.cos(angle);
      const tilt = 0.27 + Math.sin(time * 0.21) * 0.1;
      const grain = time * 1.2;
      const handMotion = time * 0.52;
      const leftHandFlex = Math.sin(handMotion);
      const rightHandFlex = Math.sin(handMotion + 1.4);
      const ink = Math.round(mix(245, 22, smooth(0.32, 0.65, daylight)));
      const particleColor = `rgb(${ink} ${ink} ${ink})`;

      context.fillStyle = particleColor;
      for (let index = 0; index < particles.length; index++) {
        const flows = index % 19 === 0;
        if (!flows && orbFade === 0) continue;
        const particle = particles[index];
        const start = 0.087 + particle.delay;
        const pull = smooth(start, start + 0.32, progress);
        const drift = Math.sin(particle.phase + (particle.letter ? grain : handMotion));
        const spunX = particle.orbX * cosine + particle.orbZ * sine;
        const depth = particle.orbZ * cosine - particle.orbX * sine;
        const fold = 1 + 0.11 * Math.sin(spunX * 5 + particle.orbY * 6 + time * 0.42);
        const perspective = 1 / (1 + depth * 0.19);
        const mist = particle.spark ? 1.15 + 0.22 * drift : 1;
        const projectedX = (spunX + particle.orbY * tilt) * radius * perspective * fold * mist;
        const projectedY = (particle.orbY - spunX * tilt * 0.43 + depth * tilt * 0.27) *
          radius * perspective * fold * mist;
        // A shallow curve keeps the cloud attached to the artwork as it gathers.
        const arc = 4 * pull * (1 - pull);
        const wave = particle.x / width;
        const reach = 1 - Math.abs(wave - 0.5) * 2;
        const shimmer = Math.sin(wave * 13 - grain * 0.76 + particle.y * 0.011);
        const handFlex = (particle.leftHand ? leftHandFlex : rightHandFlex) * reach;
        const sourceX = particle.x + (animated ? particle.letter
          ? drift * 1.45 + shimmer
          : drift * 1.15 + handFlex * 8 : 0);
        const sourceY = particle.y + offset + (animated ? particle.letter
          ? shimmer * 2.8 + drift * 1.25
          : handFlex * 10 + Math.sin(wave * 13 - handMotion + particle.y * 0.011) * 1.9 : 0);
        let x = mix(sourceX, centerX + projectedX, pull) - projectedY * arc * 0.23;
        let y = mix(sourceY, centerY + projectedY, pull) + projectedX * arc * 0.21;
        const light = particle.spark ? 0.92 : (particle.filament ? 0.51 : 0.16) * (0.68 - depth * 0.3);
        const shimmerLight = animated && particle.letter ? 0.79 + 0.21 * shimmer : 1;
        const alpha = mix(particle.light * shimmerLight, light, pull);
        const size = mix(particle.pixel, particle.size * (particle.spark ? 2.1 : 1.48), pull);

        if (destination && flows) {
          const point = streamPoint(particle, destination, time);
          x = mix(x, point.x, handoff);
          y = mix(y, point.y, handoff);
          const switchInk = smooth(0.63, 0.94, handoff);
          drawPoint(context, x, y, size, alpha * (1 - switchInk));
          context.fillStyle = '#161616';
          drawPoint(context, x, y, size, 0.19 * switchInk);
          context.fillStyle = particleColor;
        } else {
          drawPoint(context, x, y, size, alpha * (flows ? 1 : orbFade));
        }
      }
      context.globalAlpha = 1;
    }

    function tick(time) {
      if (document.hidden || time - previousTime < 0.015) return;
      previousTime = time;
      draw(time);
    }

    function rebuild() {
      const stageBounds = section.getBoundingClientRect();
      width = Math.round(stageBounds.width);
      height = Math.round(stageBounds.height);
      if (!width || !height) return;

      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
      element.width = Math.round(width * pixelRatio);
      element.height = Math.round(height * pixelRatio);
      still.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      overlayElement.width = Math.round(document.documentElement.clientWidth * pixelRatio);
      overlayElement.height = Math.round(overlayElement.clientHeight * pixelRatio);
      moving.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      cell = width > 900 ? 2.4 : 1.7;
      const textPoints = sampleTitle(heading.current, stageBounds, width, cell * 1.19).map(point => ({
        ...point,
        letter: true,
        pixel: cell * 0.84,
      }));
      const handBounds = handsFrame.current.getBoundingClientRect();
      const scale = handBounds.width / 840;
      const hands = handSamples.map(point => ({
        x: handBounds.left - stageBounds.left + point.x * scale,
        y: handBounds.top - stageBounds.top + point.y * handBounds.height / 300,
        light: point.light,
        leftHand: point.x < fingertipGap,
        pixel: Math.max(0.92, scale * 1.38),
      }));

      particles = assignOrbPoints([...textPoints, ...hands]);
      stream = particles.filter((_, index) => index % 19 === 0);
      section.classList.toggle('particle-hero--title-ready', textPoints.length > 0);
      section.classList.toggle('particle-hero--hands-ready', hands.length > 0);
      draw(animated ? Math.max(0, previousTime) : 0);
    }

    function scheduleRebuild() {
      if (disposed) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(rebuild);
    }

    image.onload = () => {
      handSamples = sampleHands(image);
      scheduleRebuild();
    };
    image.src = painting;

    const observer = new ResizeObserver(scheduleRebuild);
    observer.observe(section);
    observer.observe(overlayElement);
    document.fonts?.load('400 72px "' + fontFamily + '"', title).then(
      () => { if (!disposed) scheduleRebuild(); },
      () => { if (!disposed) scheduleRebuild(); }
    );
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      animated = true;
      const finishPanel = gsap.to(panel, { closure: 1, duration: 0.52, ease: 'power2.inOut', paused: true });
      gsap.ticker.add(tick);
      scheduleRebuild();
      gsap.to(playhead, {
        progress: 1,
        ease: 'none',
        onUpdate: () => {
          if (playhead.progress >= panelThreshold) finishPanel.play();
          else finishPanel.reverse();
        },
        scrollTrigger: {
          id: 'landing-particle-hero',
          trigger: section,
          pin: true,
          start: 'top top',
          end: () => '+=' + Math.round(section.clientHeight * 1.65),
          scrub: true,
          refreshPriority: 1,
        },
      });
      return () => {
        gsap.ticker.remove(tick);
        if (disposed) return;
        animated = false;
        playhead.progress = 0;
        panel.closure = 0;
        moving.clearRect(0, 0, overlayElement.width / pixelRatio, overlayElement.height / pixelRatio);
        draw();
      };
    });

    return () => {
      disposed = true;
      observer.disconnect();
      image.onload = null;
      cancelAnimationFrame(frame);
      motion.revert();
    };
  }, [overlay]);

  return (
    <section ref={stage} className="particle-hero h-svh" aria-labelledby="home-title">
      <h1 ref={heading} id="home-title" className="particle-hero__title">
        <span>Novus Ordo</span>{' '}<span>Seclorum</span>
      </h1>
      <div ref={handsFrame} className="particle-hero__hands" aria-hidden="true">
        <img src={painting} alt="" />
      </div>
      <canvas ref={canvas} className="particle-hero__canvas" aria-hidden="true" />
      <p className="particle-hero__caption">I build AI systems and tell stories through film and photography.</p>
      <div ref={copy} className="particle-hero__copy">
        <a className="particle-hero__link" href="#selected-work">
          Explore my work <ArrowDown size={15} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
