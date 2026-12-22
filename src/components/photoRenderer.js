// One WebGL context shared by every photo on the page. Browsers cap live contexts,
// so each RevealImage asks for a frame and copies it into its own 2D canvas.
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
  uniform vec3 uRipple;  // pointer x, y in CSS pixels and strength from 0 to 1
  uniform float uDevelop; // 0 blank paper, 1 finished photo
  uniform float uTime;
  varying vec2 vPoint;

  vec4 photo(vec2 point) {
    vec2 uv = (point - 0.5) / uFit + 0.5;
    vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
    return texture2D(uPhoto, clamp(uv, 0.0, 1.0)) * mix(1.0, inside.x * inside.y, step(min(uFit.x, uFit.y), 0.999));
  }

  float hash(vec2 at) {
    return fract(sin(dot(at, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 at) {
    vec2 cell = floor(at);
    vec2 part = fract(at);
    part = part * part * (3.0 - 2.0 * part);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), part.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), part.x), part.y);
  }

  void main() {
    vec2 point = vec2(vPoint.x, 1.0 - vPoint.y);
    vec2 pixel = point * uSize;

    // Water under the pointer. It only moves while the pointer does.
    vec2 away = pixel - uRipple.xy;
    float reach = length(away);
    float wave = sin(reach * 0.075 - uTime * 7.0) * exp(-reach * reach / 16000.0) * uRipple.z;
    vec4 color = photo(point + away / max(reach, 1.0) * wave * 10.0 / uSize);

    if (uDevelop < 1.0) {
      // Developer spreads unevenly. Shadows come up first, then midtones, then colour.
      float pool = noise(pixel / 130.0) * 0.65 + noise(pixel / 41.0 + 7.0) * 0.35;
      float time = clamp(uDevelop * 1.45 - pool * 0.45, 0.0, 1.0);
      float light = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
      vec3 paper = vec3(0.905, 0.89, 0.85) * color.a;
      float tone = smoothstep(light * 0.5, light * 0.5 + 0.38, time);
      vec3 print = mix(paper, vec3(light) * vec3(1.02, 1.0, 0.96), tone);
      print += (hash(floor(pixel * 1.5) + floor(uTime * 12.0)) - 0.5) * 0.09 * (1.0 - time) * color.a;
      color.rgb = clamp(mix(print, color.rgb, smoothstep(0.55, 1.0, time)), 0.0, color.a);
    }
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
  const at = Object.fromEntries(['uSize', 'uFit', 'uRipple', 'uDevelop', 'uTime']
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
    draw(target, texture, { width, height, fit, ripple, develop, time }) {
      const { width: pixelWidth, height: pixelHeight } = target.canvas;
      // Growing only avoids reallocating the buffer when several photos are visible.
      if (canvas.width < pixelWidth) canvas.width = pixelWidth;
      if (canvas.height < pixelHeight) canvas.height = pixelHeight;
      gl.viewport(0, canvas.height - pixelHeight, pixelWidth, pixelHeight);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform2f(at.uSize, width, height);
      gl.uniform2f(at.uFit, fit[0], fit[1]);
      gl.uniform3f(at.uRipple, ripple[0], ripple[1], ripple[2]);
      gl.uniform1f(at.uDevelop, develop);
      gl.uniform1f(at.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      target.clearRect(0, 0, pixelWidth, pixelHeight);
      target.drawImage(canvas, 0, 0, pixelWidth, pixelHeight, 0, 0, pixelWidth, pixelHeight);
    },
  };
}

export function getPhotoRenderer() {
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
