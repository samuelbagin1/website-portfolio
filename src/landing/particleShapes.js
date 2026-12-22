// Point clouds for the homepage particle world. Every shape is a Float32Array of
// [x, y, z, brightness] per particle, so any shape can morph into any other.
import painting from './assets/creation.jpg';

export const fingertipGap = 394;
const tau = Math.PI * 2;
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Hand outlines traced in the painting's 840-by-300 crop.
const outlines = [
  'M0 262 Q57 237 110 211 Q136 201 163 215 L212 223 Q239 223 260 234 L294 256 Q318 266 332 274 L351 290 L382 329 Q397 349 384 351 Q374 356 358 338 L338 316 L350 349 L359 380 Q360 393 348 390 L332 377 Q329 395 317 386 L301 363 L288 331 L266 307 L244 295 Q238 314 251 327 L283 355 Q306 371 295 381 Q285 393 269 377 L240 360 Q210 346 186 333 Q161 320 146 297 L139 279 Q103 285 69 315 L0 397 Z',
  'M840 215 Q789 244 746 247 Q705 249 661 262 Q629 272 593 289 L555 302 Q532 303 507 302 Q478 297 465 302 Q444 306 428 313 Q414 315 405 322 Q399 326 404 333 Q411 342 426 339 Q447 338 466 332 L486 330 L504 345 L516 351 Q501 364 489 380 Q478 397 492 402 L505 399 L510 407 L497 454 Q494 470 509 470 Q519 469 525 453 Q524 472 537 467 Q551 457 558 432 L571 408 Q594 410 611 400 Q631 392 655 378 L678 357 Q711 361 746 365 Q791 374 840 371 Z',
];

export function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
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
      if (tone >= threshold) points.push({ x, y, light });
    }
  }
  return points;
}

export async function loadHands() {
  const image = new Image();
  image.src = painting;
  await image.decode();
  const source = document.createElement('canvas');
  source.width = 840;
  source.height = 300;
  const context = source.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Cannot sample the hands.');
  context.translate(0, -192);
  const mask = new Path2D();
  outlines.forEach(outline => mask.addPath(new Path2D(outline)));
  context.clip(mask);
  context.drawImage(image, 0, 0, 840, 672);
  return sampleMask(context, 840, 300, 2, true);
}

function sampleTitle(heading, stage, width, cell) {
  const style = getComputedStyle(heading);
  const fontSize = parseFloat(style.fontSize);
  const bounds = heading.getBoundingClientRect();
  const top = Math.floor(bounds.top - stage.top) - 3;
  const source = document.createElement('canvas');
  source.width = width;
  source.height = Math.ceil(bounds.height) + 6;
  const context = source.getContext('2d', { willReadFrequently: true });
  context.fillStyle = '#fff';
  context.font = style.font;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  for (const word of heading.children) {
    const line = word.getBoundingClientRect();
    const metrics = context.measureText(word.textContent);
    const ascent = metrics.fontBoundingBoxAscent ?? fontSize * 0.82;
    const descent = metrics.fontBoundingBoxDescent ?? fontSize * 0.18;
    const baseline = line.top - stage.top - top + (line.height + ascent - descent) / 2;
    context.fillText(word.textContent, line.left + line.width / 2 - stage.left, baseline);
  }
  return sampleMask(context, width, source.height, cell).map(point => ({ ...point, y: point.y + top }));
}

/** Title and hands in viewport pixels, centred on the origin. */
export function sampleOpening(heading, handsFrame, handSamples, stage) {
  const width = Math.round(stage.width);
  const height = Math.round(stage.height);
  const cell = width > 900 ? 2.4 : 1.7;
  const frame = handsFrame.getBoundingClientRect();
  const scale = frame.width / 840;
  const title = sampleTitle(heading, stage, width, cell * 1.19).map(({ x, y, light }) => ({
    x: x - width / 2, y: height / 2 - y, z: 0, light, pixel: cell * 0.84, part: 2,
  }));
  // Highlights sit nearer the camera, which gives the flat painting relief in the fly-through.
  const hands = handSamples.map(({ x, y, light }) => ({
    x: frame.left - stage.left + x * scale - width / 2,
    y: height / 2 - (frame.top - stage.top + y * frame.height / 300),
    z: (light - 0.45) * 150 * scale,
    light: 0.58 + light * 0.36,
    pixel: Math.max(0.92, scale * 1.38),
    // Which hand a particle belongs to: -1 left, 1 right. The title is 2, loose dust 0.
    part: x < fingertipGap ? -1 : 1,
  }));
  return [...title, ...hands];
}

function build(count, seed, point) {
  const random = randomSequence(seed);
  const data = new Float32Array(count * 4);
  for (let index = 0; index < count; index++) data.set(point(random, index), index * 4);
  return data;
}

export function openingShape(points, count, width, height) {
  return build(count, 311, (random, index) => {
    const point = points[index];
    if (point) return [point.x, point.y, point.z, point.light];
    return [
      (random() - 0.5) * width * 1.7, (random() - 0.5) * height * 1.6,
      (random() - 0.75) * height * 1.8, random() ** 3 * 0.34,
    ];
  });
}

export function orbShape(count) {
  return build(count, 12821, random => {
    const band = Math.floor(random() * 7);
    const along = random() * tau;
    const curl = Math.sin(along * 2 + band) * 0.37 + Math.sin(along * 3 - band) * 0.17;
    const filament = random() < 0.67;
    const latitude = filament
      ? (band - 3) * 0.34 + curl + (random() - 0.5) * (0.11 + 0.22 * Math.abs(curl))
      : Math.asin(2 * random() - 1);
    const spark = random() < 0.04;
    const shell = (0.95 + 0.045 * Math.sin(along * 3 + latitude * 5)) * (spark ? 1.1 + random() * 0.35 : 1);
    const x = shell * Math.cos(latitude) * Math.cos(along);
    const y = shell * Math.sin(latitude);
    const z = shell * Math.cos(latitude) * Math.sin(along);
    const fold = 1 + 0.11 * Math.sin(x * 5 + y * 6) + 0.07 * Math.sin(z * 6 - y * 4);
    return [x * fold, y * fold, z * fold, spark ? 0.9 : filament ? 0.55 : 0.2];
  });
}

/** Saturn-like ring. One unit is the portrait's radius. */
export function ringShape(count) {
  return build(count, 733, random => {
    const kind = random();
    const angle = random() * tau;
    if (kind < 0.34) {
      const lane = Math.floor(random() * 4);
      const radius = 1.2 + lane * 0.17 + (random() - 0.5) * 0.11;
      return [Math.cos(angle) * radius, (random() - 0.5) * 0.035, Math.sin(angle) * radius, 0.62 - lane * 0.1];
    }
    const radius = 3 + random() * 9;
    return [Math.cos(angle) * radius, (random() - 0.5) * 3, Math.sin(angle) * radius * 0.6, kind > 0.9 ? 0.3 : 0];
  });
}

/** Hubs with satellites and the edges that join them. */
export function graphShape(count) {
  const random = randomSequence(4099);
  const hubs = Array.from({ length: 15 }, (_, index) => {
    // The golden angle spreads hubs evenly around the card in the middle.
    const angle = index * 2.39996;
    const reach = 0.62 + 0.38 * ((index * 0.618) % 1);
    return [Math.cos(angle) * 1.5 * reach, Math.sin(angle) * 0.86 * reach, (random() - 0.5) * 1.1];
  });
  const nodes = hubs.map(position => ({ position, radius: 0.034 }));
  const edges = [];
  hubs.forEach((hub, index) => {
    const near = hubs
      .map((other, target) => ({ target, distance: Math.hypot(...hub.map((value, axis) => value - other[axis])) }))
      .sort((a, b) => a.distance - b.distance);
    near.slice(1, 4).forEach(({ target }) => { if (target > index) edges.push([hub, hubs[target], 0.34]); });
    for (let child = 0; child < 13; child++) {
      const angle = random() * tau;
      const pitch = Math.asin(2 * random() - 1);
      const length = 0.13 + random() * 0.2;
      const position = [
        hub[0] + Math.cos(angle) * Math.cos(pitch) * length,
        hub[1] + Math.sin(pitch) * length,
        hub[2] + Math.sin(angle) * Math.cos(pitch) * length,
      ];
      nodes.push({ position, radius: 0.009 + random() * 0.007 });
      edges.push([hub, position, 0.42]);
    }
  });
  return build(count, 91, (next, index) => {
    if (index % 5 < 2) {
      // Hubs come first in the list and take a third of the node particles.
      const node = next() < 0.36 ? nodes[Math.floor(next() * hubs.length)] : nodes[Math.floor(next() * nodes.length)];
      const angle = next() * tau;
      const pitch = Math.asin(2 * next() - 1);
      const [x, y, z] = node.position;
      return [
        x + Math.cos(angle) * Math.cos(pitch) * node.radius,
        y + Math.sin(pitch) * node.radius,
        z + Math.sin(angle) * Math.cos(pitch) * node.radius, 0.85,
      ];
    }
    const [from, to, light] = edges[Math.floor(next() * edges.length)];
    const along = next();
    return [0, 1, 2].map(axis => from[axis] + (to[axis] - from[axis]) * along).concat(light);
  });
}

const filmFrame = 0.56;
const filmHole = filmFrame / 5;

// Bends a flat strip (u along it, v from -1 to 1 across it) through space.
function filmPoint(u, v, far) {
  const twist = 0.55 * Math.sin(u * 1.25 + (far ? 2.2 : 0.4));
  const across = v * 0.19;
  const y = far ? -0.34 * Math.sin(u * 1.5 + 0.6) - 0.1 * u : 0.3 * Math.sin(u * 1.35) + 0.1 * u;
  const z = (far ? -0.85 : 0) + 0.38 * Math.cos(u * 1.1);
  return [u, y + across * Math.cos(twist), z + across * Math.sin(twist)];
}

/** Two strips of film, one behind the other, long enough to run past the screen edges. */
export function filmShape(count) {
  return build(count, 57, random => {
    const far = random() < 0.32;
    const kind = random();
    const side = random() < 0.5 ? -1 : 1;
    const thin = (random() - 0.5) * 0.018;
    let u = (random() - 0.5) * 5.6;
    let v;
    let light;
    if (kind < 0.24) {
      v = side * (1 + thin);
      light = 0.85;
    } else if (kind < 0.54) {
      // Walk the outline of one sprocket hole.
      const centre = (Math.floor(u / filmHole) + 0.5) * filmHole;
      const angle = random() * tau;
      const corner = Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))) ** 0.8;
      u = centre + Math.cos(angle) / corner * filmHole * 0.27;
      v = side * (0.81 + Math.sin(angle) / corner * 0.095);
      light = 0.8;
    } else if (kind < 0.63) {
      v = side * (0.62 + thin);
      light = 0.7;
    } else if (kind < 0.73) {
      u = Math.round(u / filmFrame) * filmFrame + (random() < 0.5 ? -1 : 1) * 0.014;
      v = (random() * 2 - 1) * 0.62;
      light = 0.7;
    } else {
      // Exposed frames alternate between dense and thin grain.
      v = (random() * 2 - 1) * 0.6;
      light = Math.abs(Math.floor(u / filmFrame)) % 2 ? 0.6 : 0.22;
    }
    return [...filmPoint(u, v, far), light * (far ? 0.5 : 1)];
  });
}

/** Sun on the horizon of a rolling sea. One unit is the sun's radius. */
export function sunShape(count) {
  return build(count, 2203, random => {
    const kind = random();
    const angle = random() * tau;
    if (kind < 0.34) {
      const radius = Math.sqrt(random());
      return [Math.cos(angle) * radius, Math.sin(angle) * radius, -0.6, 0.45 + 0.4 * radius];
    }
    if (kind < 0.46) {
      const ray = Math.floor(random() * 48) / 48 * tau;
      const radius = 1.12 + random() ** 1.7 * 0.8;
      return [Math.cos(ray) * radius, Math.sin(ray) * radius, -0.7, 0.5 * (1.95 - radius)];
    }
    const x = (random() - 0.5) * 15;
    const row = Math.floor(random() ** 0.8 * 34) / 34;
    const z = 1 - row * 6;
    const wave = Math.sin(x * 1.5 + row * 11) * 0.09 + Math.sin(x * 0.7 - row * 17) * 0.11;
    return [x, wave - 0.12 + row * 2.1, z, 0.62 - row * 0.32];
  });
}
