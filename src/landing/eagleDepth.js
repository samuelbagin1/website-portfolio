import * as THREE from 'three';

// Traced in the panorama's 770-by-385 composition space.
const eagleSilhouette = new Path2D(
  'M228 193 Q239 208 266 214 Q240 204 235 181 Q248 207 281 214 Q300 202 327 217 ' +
  'L370 243 Q389 235 406 243 L453 206 Q481 200 507 178 L522 160 Q515 183 487 199 ' +
  'Q526 188 552 161 Q546 181 519 194 Q546 186 563 177 Q554 195 525 204 ' +
  'Q548 200 565 197 Q555 208 532 213 L559 209 Q550 221 524 226 L552 221 ' +
  'Q538 239 509 242 L530 240 Q509 257 479 265 L447 278 L421 282 L450 297 ' +
  'Q425 322 389 324 Q355 324 337 306 L353 290 L368 282 L345 281 Q314 279 292 260 ' +
  'Q271 254 251 237 L268 237 Q241 231 236 218 L254 221 Q235 211 228 193 Z'
);

const softMaskWeights = [1, 4, 6, 4, 1];
const maskStep = 6;
const maskRadius = 2 * maskStep;

function makeRelief() {
  const mask = document.createElement('canvas');
  mask.width = 770;
  mask.height = 385;
  const context = mask.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Cannot create eagle depth mask.');
  context.fill(eagleSilhouette);
  const pixels = context.getImageData(0, 0, mask.width, mask.height).data;
  function softenedMask(x, y) {
    let alpha = 0;
    for (let row = 0; row < softMaskWeights.length; row++) {
      for (let column = 0; column < softMaskWeights.length; column++) {
        const px = x + column * maskStep - maskRadius;
        const py = y + row * maskStep - maskRadius;
        alpha += pixels[(py * mask.width + px) * 4 + 3] * softMaskWeights[row] * softMaskWeights[column];
      }
    }
    return alpha / (255 * 256);
  }

  const geometry = new THREE.PlaneGeometry(1, 1, 192, 96);
  const { position, uv } = geometry.attributes;
  const eagle = new Float32Array(position.count);
  const wing = new Float32Array(position.count);
  for (let index = 0; index < position.count; index++) {
    const u = uv.getX(index);
    const v = 1 - uv.getY(index);
    const x = Math.round(THREE.MathUtils.clamp(u * mask.width, maskRadius, mask.width - maskRadius - 1));
    const y = Math.round(THREE.MathUtils.clamp(v * mask.height, maskRadius, mask.height - maskRadius - 1));
    const wingSpan = Math.abs(u - 0.505);
    // Taper static depth at the tips. Animate them with a smooth field shared by neighboring pixels.
    const featherTaper = 1 - THREE.MathUtils.smoothstep(wingSpan, 0.105, 0.215);
    const body = softenedMask(x, y) * featherTaper;
    const ground = THREE.MathUtils.smoothstep(v, 0.62, 1) * 0.13;
    const chest = Math.exp(-(((u - 0.505) * 13) ** 2 + ((v - 0.71) * 7) ** 2)) * 0.08;
    position.setZ(index, ground + body * (0.13 + chest));
    eagle[index] = body;
    const wingCenter = 0.68 - wingSpan * (u < 0.505 ? 0.77 : 1.02);
    const altitude = 1 - THREE.MathUtils.smoothstep(Math.abs(v - wingCenter), 0.095, 0.15);
    const reach = THREE.MathUtils.smoothstep(wingSpan, 0.025, 0.2) *
      (1 - THREE.MathUtils.smoothstep(wingSpan, 0.24, 0.29));
    wing[index] = altitude * reach;
  }
  geometry.setAttribute('eagle', new THREE.BufferAttribute(eagle, 1));
  geometry.setAttribute('wing', new THREE.BufferAttribute(wing, 1));
  return geometry;
}

export function mountEagleDepth(surface, canvas, image) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false });
  const scene = new THREE.Scene();
  const distance = 2.25;
  const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(0.5 / distance)), 1, 0.1, 10);
  const geometry = makeRelief();
  const texture = new THREE.Texture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  // The responsive poster can display wider than its source. Use one texture level
  // so WebGL allocates from the source dimensions without a mismatched mip chain.
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
  const time = { value: 0 };
  const approach = { value: 0 };
  material.onBeforeCompile = shader => {
    shader.uniforms.eagleTime = time;
    shader.uniforms.eagleApproach = approach;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float eagle;
        attribute float wing;
        uniform float eagleTime;
        uniform float eagleApproach;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float flex = sin(eagleTime * 0.84 - wing * 0.65);
        transformed.y += wing * flex * 0.048 + eagle * eagleApproach * 0.022;
        transformed.z += wing * flex * 0.061 + eagle * eagleApproach * 0.07;`);
  };
  const landscape = new THREE.Mesh(geometry, material);
  scene.add(landscape);

  const assetRatio = image.naturalWidth / image.naturalHeight;
  const cameraNudge = new THREE.Vector2();
  const footer = surface.closest('.home-footer');
  let pointer = null;
  let frame = 0;
  let previous = 0;
  let visible = false;
  let lost = false;
  let sizeDirty = true;

  function onPointer(event) {
    if (event.pointerType === 'mouse') pointer = { x: event.clientX, y: event.clientY };
  }
  function clearPointer() {
    pointer = null;
  }
  function onContextLost(event) {
    event.preventDefault();
    lost = true;
    cancelAnimationFrame(frame);
    surface.removeAttribute('data-depth-ready');
  }

  function render(now) {
    if (!visible || lost) return;
    frame = requestAnimationFrame(render);
    if (now - previous < 24) return;
    const dt = previous ? Math.min((now - previous) / 1000, 0.06) : 0.025;
    previous = now;
    const bounds = surface.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    if (sizeDirty) {
      camera.aspect = bounds.width / bounds.height;
      camera.updateProjectionMatrix();
      const fit = Math.max(1, camera.aspect / assetRatio);
      landscape.scale.set(fit * assetRatio * 1.18, fit * 1.18, 1);
      landscape.position.y = (fit - 1) * 0.5;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(bounds.width, bounds.height, false);
      sizeDirty = false;
    }

    const { clamp, damp, smoothstep } = THREE.MathUtils;
    const pointerX = pointer ? clamp((pointer.x - bounds.left) / bounds.width * 2 - 1, -1, 1) : 0;
    const pointerY = pointer ? clamp((pointer.y - bounds.top) / bounds.height * 2 - 1, -1, 1) : 0;
    cameraNudge.x = damp(cameraNudge.x, pointerX, 3.5, dt);
    cameraNudge.y = damp(cameraNudge.y, pointerY, 3.5, dt);
    const entry = smoothstep(window.innerHeight - bounds.top, 0, Math.min(window.innerHeight, bounds.height));
    time.value += dt;
    approach.value = entry;
    const x = cameraNudge.x * 0.035 + (entry - 0.5) * 0.024;
    const y = -cameraNudge.y * 0.022 + (entry - 0.5) * 0.035;
    camera.position.set(x, y, distance + 0.085 - entry * 0.025);
    camera.lookAt(x * 0.42, y * 0.42, 0);
    renderer.render(scene, camera);
    if (!surface.hasAttribute('data-depth-ready')) surface.setAttribute('data-depth-ready', '');
  }

  const resize = new ResizeObserver(() => { sizeDirty = true; });
  resize.observe(surface);
  footer.addEventListener('pointermove', onPointer, { passive: true });
  footer.addEventListener('pointerleave', clearPointer);
  canvas.addEventListener('webglcontextlost', onContextLost);

  return {
    setVisible(next) {
      if (visible === next) return;
      visible = next;
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && !lost) frame = requestAnimationFrame(render);
      else surface.removeAttribute('data-depth-ready');
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      footer.removeEventListener('pointermove', onPointer);
      footer.removeEventListener('pointerleave', clearPointer);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      surface.removeAttribute('data-depth-ready');
      geometry.dispose();
      texture.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
