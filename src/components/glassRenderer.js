// One WebGL context shared by every photo on the page. Browsers cap live contexts,
// so each GlassImage asks for a frame and copies it into its own 2D canvas.
const vertexSource = `
  attribute vec2 corner;
  varying vec2 vPoint;
  void main() {
    vPoint = corner * 0.5 + 0.5;
    gl_Position = vec4(corner, 0.0, 1.0);
  }
`;

const fragmentSource = `
  precision highp float;
  uniform sampler2D uPhoto;
  uniform vec2 uSize;    // frame in CSS pixels
  uniform vec2 uFit;     // photo size relative to the frame
  uniform vec3 uLens;    // pointer x, y and radius in CSS pixels
  uniform float uClear;  // 0 behind glass, 1 clear
  uniform float uTime;
  uniform float uRib;    // rib width in CSS pixels
  varying vec2 vPoint;

  vec4 photo(vec2 point) {
    vec2 uv = (point - 0.5) / uFit + 0.5;
    vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
    return texture2D(uPhoto, clamp(uv, 0.0, 1.0)) * mix(1.0, inside.x * inside.y, step(min(uFit.x, uFit.y), 0.999));
  }

  void main() {
    vec2 point = vec2(vPoint.x, 1.0 - vPoint.y);
    vec2 pixel = point * uSize;
    // The glass clears from the top edge down, with a slow uneven front.
    float front = point.y + 0.07 * sin(point.x * 5.0 + uTime * 0.7);
    float glass = 1.0 - smoothstep(0.0, 1.0, (uClear * 2.1 - front) / 0.9);
    float lens = uLens.z > 0.5 ? 1.0 - smoothstep(uLens.z * 0.35, uLens.z, distance(pixel, uLens.xy)) : 0.0;
    glass = max(glass, lens * 0.8);
    if (glass < 0.002) {
      gl_FragColor = photo(point);
      return;
    }

    float bend = sin(pixel.y * 0.011 + uTime * 0.8) * 5.0 * glass;
    float rib = fract((pixel.x + bend) / uRib) - 0.5;
    // Every rib is a small cylinder that squeezes a wider slice of the photo into itself.
    float reach = rib * abs(rib) * 2.0 * glass * uRib * 5.5 / uSize.x;
    float split = 0.16;
    vec4 color = vec4(0.0);
    for (int step = 0; step < 4; step++) {
      vec2 blur = vec2(0.0, (float(step) - 1.5) * 3.0 * glass / uSize.y);
      vec4 middle = photo(point + vec2(reach, 0.0) + blur);
      color += vec4(
        photo(point + vec2(reach * (1.0 + split), 0.0) + blur).r, middle.g,
        photo(point + vec2(reach * (1.0 - split), 0.0) + blur).b, middle.a);
    }
    color *= 0.25;
    float shine = smoothstep(0.2, 0.5, rib) * 0.13 - smoothstep(-0.2, -0.5, rib) * 0.15;
    color.rgb = clamp(color.rgb + shine * glass * color.a, 0.0, color.a);
    gl_FragColor = color;
  }
`;

let shared;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

function create() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'corner');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'corner'), 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['uSize', 'uFit', 'uLens', 'uClear', 'uTime', 'uRib']
    .map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    lost: () => gl.isContextLost(),
    upload(image) {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      return texture;
    },
    release: texture => gl.deleteTexture(texture),
    draw(target, texture, { width, height, fit, lens, clear, time }) {
      const { width: pixelWidth, height: pixelHeight } = target.canvas;
      // Growing only avoids reallocating the buffer when several photos are visible.
      if (canvas.width < pixelWidth) canvas.width = pixelWidth;
      if (canvas.height < pixelHeight) canvas.height = pixelHeight;
      gl.viewport(0, canvas.height - pixelHeight, pixelWidth, pixelHeight);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform2f(at.uSize, width, height);
      gl.uniform2f(at.uFit, fit[0], fit[1]);
      gl.uniform3f(at.uLens, lens[0], lens[1], lens[2]);
      gl.uniform1f(at.uClear, clear);
      gl.uniform1f(at.uTime, time);
      gl.uniform1f(at.uRib, Math.max(12, Math.min(30, width / 34)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      target.clearRect(0, 0, pixelWidth, pixelHeight);
      target.drawImage(canvas, 0, 0, pixelWidth, pixelHeight, 0, 0, pixelWidth, pixelHeight);
    },
  };
}

export function getGlassRenderer() {
  if (shared?.lost()) shared = undefined;
  if (shared === undefined) {
    try {
      shared = create();
    } catch {
      shared = null;
    }
  }
  return shared;
}
