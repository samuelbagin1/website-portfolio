import * as THREE from 'three';
import {
  fingertipGap, graphShape, openingShape, orbShape, randomSequence, ridgeShape, ridgeTilt, ringShape, sampleOpening, sunShape,
} from './particleShapes';

const { clamp, damp, lerp } = THREE.MathUtils;
const fieldOfView = 45;
// Fingertip gap in the 840-by-300 hands crop. The camera flies through this point.
const gap = { x: fingertipGap / 840, y: 143 / 300 };
const glyphs = '01+*#%<>/=@{}:x$';
const stages = { opening: 0, orb: 1, ring: 2, graph: 3, ridge: 4, sun: 5 };

const vertexShader = `
  attribute vec4 from;
  attribute vec4 to;
  attribute vec4 seed;
  attribute vec2 rest; // size and part of the opening picture
  uniform mat4 uFrom, uTo;
  uniform vec2 uFromStyle, uToStyle, uView, uPointer;
  uniform float uMix, uTime, uDepth, uRatio, uDrift, uVelocity, uPointerForce, uAlpha, uStage;
  uniform vec4 uQuiet[QUIET_COUNT];
  varying float vAlpha;
  varying float vSize;
  varying float vGlyph;
  varying float vIsGlyph;

  // Resting motion of the opening picture, in CSS pixels. The arms sway from the
  // screen edges toward the fingertips. The title shimmers as a wave passes through it.
  float shimmer(vec3 point) {
    float wave = point.x / uView.x + 0.5;
    return sin(wave * 13.0 - uTime * 0.912 + (uView.y * 0.5 - point.y) * 0.011);
  }

  vec3 idle(vec3 point) {
    if (rest.y > 1.5) {
      float drift = sin(seed.x + uTime * 1.2);
      float ripple = shimmer(point);
      point.x += drift * 1.45 + ripple;
      point.y -= ripple * 2.8 + drift * 1.25;
    } else if (abs(rest.y) > 0.5) {
      float hand = uTime * 0.52;
      float wave = point.x / uView.x + 0.5;
      float reach = 1.0 - abs(wave - 0.5) * 2.0;
      float flex = sin(hand + (rest.y > 0.0 ? 1.4 : 0.0)) * reach;
      float swell = sin(wave * 13.0 - hand + (uView.y * 0.5 - point.y) * 0.011);
      point.x += sin(seed.x + hand) * 1.15 + flex * 8.0;
      point.y -= flex * 10.0 + swell * 1.9;
    }
    return point;
  }

  // style is [size, variation]. Only the opening uses the sizes sampled from the picture.
  float dotSize(vec2 style, float grain) {
    return style.x * (style.y > 0.0 ? mix(1.1, grain, style.y) : rest.x);
  }

  void main() {
    float start = seed.y * 0.4;
    float blend = smoothstep(start, start + 0.6, uMix);
    float travel = 4.0 * blend * (1.0 - blend);
    vec3 a = (uFrom * vec4(uStage < 1.0 ? idle(from.xyz) : from.xyz, 1.0)).xyz;
    vec3 b = (uTo * vec4(to.xyz, 1.0)).xyz;
    vec3 point = mix(a, b, blend);
    vec2 path = b.xy - a.xy;
    point.xy += vec2(-path.y, path.x) * travel * 0.17;
    vec3 flow = vec3(
      sin(point.y * 0.007 + uTime * 0.5 + seed.x),
      sin(point.z * 0.008 + point.x * 0.006 + uTime * 0.42 + seed.x * 0.35),
      cos(point.x * 0.006 + uTime * 0.46 + seed.x));
    point += flow * (uDrift + travel * uView.y * 0.07 + uVelocity * uView.y * 0.05 * (0.25 + seed.z));

    vec4 eye = modelViewMatrix * vec4(point, 1.0);
    float distance = -eye.z;
    vec4 clip = projectionMatrix * eye;
    vec2 screen = clip.xy / max(clip.w, 1.0) * uView * 0.5;
    vec2 away = screen - uPointer;
    float push = exp(-dot(away, away) / 15000.0) * uPointerForce * 42.0;
    clip.xy += normalize(away + 0.001) * push / (uView * 0.5) * clip.w;
    gl_Position = clip;

    float grain = 0.55 + seed.z * 1.05 + seed.w * 1.3;
    float size = mix(dotSize(uFromStyle, grain), dotSize(uToStyle, grain), blend);
    // Dots cover less than their bounding square, so they are drawn slightly larger.
    vSize = size * 1.22 * uDepth / max(distance, 1.0);
    // Particles close to the lens turn into characters, drawn larger so they can be read.
    vIsGlyph = step(6.8, vSize) * step(0.02, uStage);
    vSize = min(vSize * mix(1.0, 2.2, vIsGlyph), 46.0);
    gl_PointSize = vSize * uRatio;
    vGlyph = floor(seed.x * 2.5);

    float nearFade = smoothstep(uDepth * 0.04, uDepth * 0.14, distance);
    float depthFade = clamp(1.25 - (distance - uDepth) / uDepth * 0.95, 0.18, 1.25);
    float clear = 1.0;
    for (int index = 0; index < QUIET_COUNT; index++) {
      vec2 outside = max(abs(screen - uQuiet[index].xy) - uQuiet[index].zw, 0.0);
      clear = min(clear, mix(0.05, 1.0, smoothstep(6.0, 120.0, length(outside))));
    }
    float glow = uStage < 1.0 && rest.y > 1.5 ? 0.79 + 0.21 * shimmer(from.xyz) : 1.0;
    vAlpha = mix(from.w * glow, to.w, blend) * uAlpha * nearFade * depthFade * clear;
    vAlpha = min(vAlpha, 1.0) / (1.0 + max(0.0, vSize - 18.0) * 0.05);
  }
`;

const fragmentShader = `
  uniform sampler2D uGlyphs;
  uniform vec3 uColor;
  uniform float uRatio;
  varying float vAlpha;
  varying float vSize;
  varying float vGlyph;
  varying float vIsGlyph;

  void main() {
    // A one-pixel soft edge keeps even the smallest dots round.
    float radius = length(gl_PointCoord - 0.5);
    float mask = 1.0 - smoothstep(0.5 - 1.0 / max(vSize * uRatio, 2.0), 0.5, radius);
    if (vIsGlyph > 0.5) {
      vec2 cell = vec2(mod(vGlyph, 4.0), floor(vGlyph / 4.0));
      mask = texture2D(uGlyphs, (cell + gl_PointCoord) / 4.0).a;
    }
    float alpha = vAlpha * mask;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function smooth(start, end, value) {
  const ratio = clamp((value - start) / (end - start), 0, 1);
  return ratio * ratio * (3 - 2 * ratio);
}

function glyphTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.font = '700 58px ui-monospace, Menlo, Consolas, monospace';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  [...glyphs].forEach((glyph, index) => context.fillText(glyph, index % 4 * 64 + 32, Math.floor(index / 4) * 64 + 34));
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  return texture;
}

/**
 * One persistent particle cloud behind the page. One world unit at z = 0 is one
 * CSS pixel, so shapes can be anchored to live DOM rectangles.
 */
export function mountParticleWorld({ canvas, root, hero, heading, handsFrame, handSamples, targets, quietZones, readProgress, onLost }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fieldOfView, 1, 1, 10000);
  const geometry = new THREE.BufferGeometry();
  const texture = glyphTexture();
  const value = initial => ({ value: initial });
  const uniforms = {
    uFrom: value(new THREE.Matrix4()), uTo: value(new THREE.Matrix4()),
    uFromStyle: value(new THREE.Vector2()), uToStyle: value(new THREE.Vector2()),
    uView: value(new THREE.Vector2()), uPointer: value(new THREE.Vector2(9999, 9999)),
    uColor: value(new THREE.Vector3()), uGlyphs: value(texture),
    uMix: value(0), uTime: value(0), uDepth: value(1), uRatio: value(1), uDrift: value(0), uVelocity: value(0),
    uPointerForce: value(0), uQuiet: value((quietZones.length ? quietZones : [null]).map(() => new THREE.Vector4(0, 0, -1e5, -1e5))), uAlpha: value(1), uStage: value(0),
  };
  const material = new THREE.ShaderMaterial({
    defines: { QUIET_COUNT: uniforms.uQuiet.value.length },
    uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false,
  });
  const cloud = new THREE.Points(geometry, material);
  cloud.frustumCulled = false;
  scene.add(cloud);

  // A range hugs the text itself, even when its block spans the whole column.
  const quietRanges = quietZones.map(element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range;
  });
  const position = new THREE.Vector3();
  const rotation = new THREE.Euler();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const nudge = new THREE.Vector2();
  const pointer = { x: 0, y: 0, active: false };
  // Written on the element that reads them. On the root they would restyle the whole page.
  const backdrop = root.querySelector('.home-backdrop').style;
  const caption = root.querySelector('.particle-hero__caption').style;
  let shapes = [];
  let count = 0;
  let segment = -1;
  let width = 0;
  let height = 0;
  let depth = 1;
  let previousTime = 0;
  let previousScroll = window.scrollY;
  let velocity = 0;
  let cleared = false;

  function resize() {
    const stage = hero.getBoundingClientRect();
    width = document.documentElement.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height || !stage.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, width > 2000 ? 1.5 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    depth = height / 2 / Math.tan(THREE.MathUtils.degToRad(fieldOfView / 2));
    camera.aspect = width / height;
    camera.far = depth * 8;
    camera.updateProjectionMatrix();
    uniforms.uView.value.set(width, height);
    uniforms.uDepth.value = depth;
    uniforms.uRatio.value = ratio;

    const points = sampleOpening(heading, handsFrame, handSamples, stage);
    const nextCount = Math.max(points.length + 2500, width > 900 ? 34000 : 15000);
    if (nextCount > count || !shapes.length) {
      // Leave headroom so an ordinary resize only rebuilds the opening shape.
      count = Math.ceil(nextCount * 1.08);
      shapes = [null, orbShape(count), ringShape(count), graphShape(count), ridgeShape(count), sunShape(count)]
        .map(data => data && new THREE.BufferAttribute(data, 4));
      const random = randomSequence(77);
      const seeds = new Float32Array(count * 4);
      for (let index = 0; index < count; index++) {
        seeds.set([random() * Math.PI * 2, random(), random(), random() < 0.04 ? 1 : 0], index * 4);
      }
      geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 4));
    }
    shapes[stages.opening] = new THREE.BufferAttribute(openingShape(points, count, width, height), 4);
    const rest = new Float32Array(count * 2);
    for (let index = 0; index < count; index++) {
      const { pixel = 1.4, part = 0 } = points[index] ?? {};
      rest.set([pixel, part], index * 2);
    }
    geometry.setAttribute('rest', new THREE.BufferAttribute(rest, 2));
    geometry.setAttribute('position', shapes[stages.opening]);
    segment = -1;
  }

  // 0 to 1 covers the pinned hero. Later stages follow the elements they belong to.
  function readStage(progress, frames) {
    if (progress < 1) return smooth(0.08, 0.5, progress);
    const focus = height * 0.52;
    const anchors = [
      hero.getBoundingClientRect().bottom - height * 0.48,
      ...frames.map(({ bounds, name }) => name === 'sun'
        ? bounds.top - height * 0.06
        : bounds.top + Math.min(bounds.height / 2, height * 0.4)),
    ];
    let next = anchors.findIndex(anchor => anchor > focus);
    if (next < 0) return stages.sun;
    if (next === 0) return stages.orb;
    const fraction = (focus - anchors[next - 1]) / Math.max(1, anchors[next] - anchors[next - 1]);
    // The mountains form early and leave late, so they stay whole around the videos.
    const stage = stages.orb + next - 1;
    const [start, end] = stage === stages.graph ? [0.2, 0.74] : stage === stages.ridge ? [0.42, 1] : [0.14, 0.88];
    return stage + smooth(start, end, fraction);
  }

  function place(matrix, stage, progress, frames, time) {
    const bounds = stage >= stages.ring ? frames[stage - stages.ring].bounds : null;
    const x = bounds ? bounds.left + bounds.width / 2 - width / 2 : 0;
    const y = bounds ? height / 2 - bounds.top - bounds.height / 2 : 0;
    if (stage === stages.opening) {
      // Pull the fingertip gap onto the camera axis, then push the hands past the lens.
      const flight = smooth(0.02, 0.44, progress);
      const frame = handsFrame.getBoundingClientRect();
      const heroTop = hero.getBoundingClientRect().top;
      const gapX = frame.left + frame.width * gap.x - width / 2;
      const gapY = height / 2 - (frame.top - heroTop + frame.height * gap.y);
      position.set(-gapX * flight, -gapY * flight - heroTop, depth * 1.05 * flight ** 1.6);
      rotation.set(0, 0, flight * 0.12);
      // Flat at rest so the dither stays crisp, deeper as the camera closes in.
      scale.set(1, 1, lerp(0.08, 1.2, flight));
    } else if (stage === stages.orb) {
      const enter = smooth(0.34, 0.6, progress) * (1 - smooth(0.62, 0.85, progress));
      const settle = smooth(0.6, 0.86, progress);
      const compact = width < 700;
      const leave = Math.min(0, hero.getBoundingClientRect().bottom - height);
      const radius = Math.min(width * 0.38, height * 0.33);
      position.set(-width * (compact ? 0.02 : 0.23) * settle, height * (compact ? 0.17 : 0) * settle - leave, 0);
      rotation.set(0.27 + Math.sin(time * 0.21) * 0.1, time * 0.13 + progress * 2.4, 0.12);
      scale.setScalar(lerp(radius, radius * (compact ? 0.78 : 0.94), settle) + enter * depth * 0.62);
    } else if (stage === stages.ring) {
      position.set(x, y, 0);
      rotation.set(0.34 + Math.sin(time * 0.3) * 0.05, time * 0.22, -0.3, 'ZXY');
      scale.setScalar(bounds.width / 2);
    } else if (stage === stages.graph) {
      const centre = clamp(bounds.top + bounds.height / 2, height * 0.1, height * 0.9);
      position.set(x, (height / 2 - centre) * 0.65, -depth * 0.12);
      rotation.set(Math.sin(time * 0.17) * 0.08 + (height / 2 - centre) / height * 0.35, Math.sin(time * 0.11) * 0.28 + (centre / height - 0.5) * 0.7, 0);
      scale.setScalar(Math.max(width * 0.33, height * 0.42));
    } else if (stage === stages.ridge) {
      const travel = clamp((height / 2 - bounds.top - bounds.height / 2) / height, -1.2, 1.2);
      position.set(x, y * 0.85 - height * 0.12, 0);
      rotation.set(ridgeTilt + travel * 0.1, Math.sin(time * 0.12) * 0.05 + travel * 0.06, 0);
      scale.set(Math.max(width * 0.27, height * 0.24), height * 0.4, height * 0.4);
    } else {
      position.set(width * 0.03, height / 2 - bounds.top, 0);
      rotation.set(0, 0, 0);
      scale.setScalar(clamp(width * 0.13, 80, 250));
    }
    matrix.compose(position, quaternion.setFromEuler(rotation), scale);
    rotation.order = 'XYZ';
  }

  const styles = [[1, 0], [1.75, 1], [1.35, 1], [1.7, 1], [1.95, 0.25], [1.7, 1]];

  function render(time) {
    if (!count) return;
    const dt = clamp(time - previousTime, 0, 0.06);
    if (dt < 0.007) return;
    previousTime = time;
    const progress = readProgress();
    const frames = targets.map(({ element, name }) => ({ name, bounds: element.getBoundingClientRect() }));
    const stage = readStage(progress, frames);
    const sunset = frames[frames.length - 1].bounds;
    const alpha = progress < 1 ? 1 : smooth(0, 0.42, sunset.top / height);

    // Smoothing keeps a single wheel notch from reading as a jolt.
    const scroll = window.scrollY;
    const speed = dt ? clamp((scroll - previousScroll) / dt / (height * 4), -1, 1) : 0;
    previousScroll = scroll;
    velocity = damp(velocity, speed, Math.abs(speed) > Math.abs(velocity) ? 7 : 2.6, dt);

    if (!alpha) {
      if (!cleared) renderer.clear();
      cleared = true;
      return;
    }
    cleared = false;

    const nextSegment = Math.min(Math.floor(stage), stages.sun - 1);
    if (nextSegment !== segment) {
      segment = nextSegment;
      geometry.setAttribute('from', shapes[segment]);
      geometry.setAttribute('to', shapes[segment + 1]);
      uniforms.uFromStyle.value.fromArray(styles[segment]);
      uniforms.uToStyle.value.fromArray(styles[segment + 1]);
    }
    const blend = stage - segment;
    place(uniforms.uFrom.value, segment, progress, frames, time);
    place(uniforms.uTo.value, segment + 1, progress, frames, time);

    const daylight = smooth(0.52, 0.78, progress);
    const ink = lerp(0.96, 0.075, smooth(0.3, 0.6, daylight));
    const warmth = smooth(0.35, 0.95, stage - stages.ridge);
    uniforms.uColor.value.set(lerp(ink, 0.86, warmth), lerp(ink, 0.36, warmth), lerp(ink, 0.12, warmth));
    uniforms.uStage.value = stage;
    uniforms.uMix.value = blend;
    uniforms.uTime.value = time;
    uniforms.uAlpha.value = alpha * lerp(1, 1.35, daylight);
    uniforms.uDrift.value = lerp(0, 5, smooth(0, 1, stage)) * (1 - 0.6 * smooth(1.4, 2, stage));
    uniforms.uVelocity.value = Math.abs(velocity) * smooth(0.5, 1, stage);
    // Copy stays legible because particles thin out around it.
    quietRanges.forEach((range, index) => {
      const { left, top, width: wide, height: tall } = range.getBoundingClientRect();
      uniforms.uQuiet.value[index].set(left + (wide - width) / 2, (height - tall) / 2 - top, wide / 2, tall / 2);
    });

    nudge.x = damp(nudge.x, pointer.active ? pointer.x / width : 0, 3, dt);
    nudge.y = damp(nudge.y, pointer.active ? pointer.y / height : 0, 3, dt);
    uniforms.uPointer.value.set(pointer.x, pointer.y);
    uniforms.uPointerForce.value = damp(uniforms.uPointerForce.value, pointer.active ? 1 : 0, 5, dt);
    camera.position.set(nudge.x * depth * 0.09, nudge.y * depth * 0.07, depth);
    camera.lookAt(0, 0, 0);
    camera.rotateZ(velocity * 0.035 * smooth(0.2, 1, stage));

    backdrop.setProperty('--hero-darkness', 1 - daylight);
    backdrop.setProperty('--hero-panel-scale', 1 + 0.35 * smooth(0, 0.36, progress));
    backdrop.setProperty('--hero-panel-opacity', 1 - smooth(0.12, 0.34, progress));
    caption.setProperty('--orb-caption', smooth(0.84, 0.96, progress));
    renderer.render(scene, camera);
  }

  function onPointer(event) {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX - width / 2;
    pointer.y = height / 2 - event.clientY;
    pointer.active = true;
  }
  function onLeave() {
    pointer.active = false;
  }
  function onContextLost(event) {
    event.preventDefault();
    onLost();
  }

  window.addEventListener('pointermove', onPointer, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('webglcontextlost', onContextLost);
  resize();

  return {
    render,
    resize,
    dispose() {
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      ['--hero-darkness', '--hero-panel-scale', '--hero-panel-opacity'].forEach(name => backdrop.removeProperty(name));
      caption.removeProperty('--orb-caption');
      geometry.dispose();
      texture.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
