/*
  The magma of the hero (#1649; vittorio, 2026-12-04: "qualcosa che riprende il concetto di
  magma, pietra dissolta di vulcano", on the references Waves and Ghost Fibers of reactbits.dev and
  the shaders of 21st.dev): a backdrop painted by a fragment shader on a canvas behind the band.
  Written here, not taken from those libraries: they are React, the studio is Preact.

  Two proposals, to choose on their render (a prototype until then, `?magma=` picks one):
  - `flow`, molten stone: the band is the molten rock, in its own colour, and darker stone floats
    in it and dissolves, its plates warped by the flow;
  - `ropes`, ropy lava (pahoehoe): fine lines of the colour of the band over a darker crust, bent
    by a slow flow, two layers at two depths, as the strands of a lava river.

  The colours are the roles of the band: the accent fill and the two fills of its states, hover
  and active (`--magma-accent-emphasis`, `-emphasis-hover`, `-emphasis-active`). A filled button
  keeps its label on all three, so the ink of the band (`--magma-accent-on-emphasis`) reads on
  every pixel the shader paints, a mix of the three: the contrast of the text never drops under
  the one of the band alone, in every theme and mode, with nothing to measure here. They are read
  again at every frame drawn, so a change of mode or theme repaints it.

  It moves only when asked (`moving`), and stands still otherwise: a backdrop that moves for more
  than five seconds next to the text needs a pause (WCAG 2.2.2), so the hero moves it while its
  play runs, under five seconds, and never with less motion asked. With no WebGL the band keeps
  its own fill.
*/

export type MagmaKind = 'flow' | 'ropes';

/** The kinds, in the order of the proposals. */
export const MAGMA_KINDS: readonly MagmaKind[] = ['flow', 'ropes'];

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

// value noise and its fractal sum, shared by both kinds
const NOISE = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_fill;
uniform vec3 u_hover;
uniform vec3 u_active;
uniform vec4 u_quiet;
uniform float u_soft;

// how much of the magma shows: under half over the text, where the eye reads, all of it a soft
// distance away from it
float strength() {
  vec2 p = gl_FragCoord.xy;
  vec2 out_of = max(max(u_quiet.xy - p, p - u_quiet.zw), 0.0);
  return mix(0.4, 1.0, smoothstep(0.0, u_soft, length(out_of)));
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = turn * p * 2.03;
    a *= 0.5;
  }
  return v;
}
`;

// molten stone: the fill is the molten rock; darker stone floats in it, its plates warped twice
// by the flow, a rim of the active fill where a plate is about to dissolve
const FLOW = `${NOISE}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res.y;
  float t = u_time * 0.06;
  vec2 q = vec2(fbm(uv * 0.9 + vec2(0.0, t)), fbm(uv * 0.9 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(uv * 0.9 + 3.0 * q + vec2(1.7, 9.2) + 0.7 * t),
                fbm(uv * 0.9 + 3.0 * q + vec2(8.3, 2.8) - 0.5 * t));
  float f = fbm(uv * 0.9 + 3.0 * r);
  float stone = smoothstep(0.47, 0.6, f);
  float rim = smoothstep(0.45, 0.51, f) - smoothstep(0.51, 0.57, f);
  vec3 colour = mix(u_fill, u_hover, stone);
  colour = mix(colour, u_active, clamp(rim * 0.9 + stone * smoothstep(0.6, 0.75, f), 0.0, 1.0));
  gl_FragColor = vec4(mix(u_fill, colour, strength()), 1.0);
}
`;

// ropy lava: lines of the fill over a crust of the two darker fills, bent by a slow flow, a near
// layer of wider lines and a far one of finer, fainter lines
const ROPES = `${NOISE}
float strands(vec2 uv, float count, float width, float speed, float seed) {
  float t = u_time * speed;
  float bend = fbm(vec2(uv.x * 0.8 - t, uv.y * 0.5 + seed));
  float y = uv.y + 0.85 * bend + 0.12 * sin(uv.x * 1.7 + t * 2.0 + seed);
  float d = abs(fract(y * count) - 0.5);
  float pixel = 1.5 * count / u_res.y;
  return 1.0 - smoothstep(width, width + pixel, d);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.y;
  float crust = fbm(uv * 1.2 + vec2(u_time * 0.02, 0.0));
  vec3 colour = mix(u_active, u_hover, smoothstep(0.3, 0.7, crust));
  float far = strands(uv, 20.0, 0.03, 0.05, 3.0);
  float near = strands(uv, 10.0, 0.035, 0.08, 0.0);
  colour = mix(colour, mix(u_hover, u_fill, 0.6), far * 0.5);
  colour = mix(colour, u_fill, near);
  gl_FragColor = vec4(mix(u_fill, colour, strength()), 1.0);
}
`;

const FRAGMENTS: Record<MagmaKind, string> = { flow: FLOW, ropes: ROPES };

/** A role of the band, `r g b` as Magma writes it, in the 0-1 range of a shader. */
function roleOf(style: CSSStyleDeclaration, name: string): [number, number, number] | null {
  const parts = style
    .getPropertyValue(name)
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return null;
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
}

/** The time the still backdrop shows: a moment of the flow where stone and lines read well. */
const STILL_AT = 14;
/** The densest pixel ratio drawn: a backdrop does not need the full density of a screen. */
const MAX_RATIO = 1.5;

export interface Magma {
  /** Starts or stops the flow; stopped, it stands on the frame it reached. */
  move: (moving: boolean) => void;
  /** Stops drawing and lets the canvas go. */
  dispose: () => void;
}

/** How far from the text the magma takes its full strength, in CSS pixels. */
const SOFT = 120;

/**
 * Paints the magma of `kind` on `canvas`, in the roles of `band` (the element whose custom
 * properties hold the accent), quiet over `quiet` (the text of the band), read again at every
 * frame drawn, so it follows the layout at every width with no threshold of its own. Null when the
 * browser draws no WebGL: the band keeps its fill.
 */
export function startMagma(
  canvas: HTMLCanvasElement,
  band: Element,
  kind: MagmaKind,
  quiet: Element | null = null,
): Magma | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENTS[kind]));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl!.getUniformLocation(program, name);
  const uniforms = {
    res: at('u_res'),
    time: at('u_time'),
    fill: at('u_fill'),
    hover: at('u_hover'),
    active: at('u_active'),
    quiet: at('u_quiet'),
    soft: at('u_soft'),
  };

  let time = STILL_AT;
  let frame = 0;
  let last = 0;
  const draw = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_RATIO);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const style = getComputedStyle(band);
    const fill = roleOf(style, '--magma-accent-emphasis');
    const hover = roleOf(style, '--magma-accent-emphasis-hover') ?? fill;
    const active = roleOf(style, '--magma-accent-emphasis-active') ?? hover;
    if (!fill || !hover || !active) return;
    gl!.viewport(0, 0, width, height);
    gl!.uniform2f(uniforms.res, width, height);
    gl!.uniform1f(uniforms.time, time);
    gl!.uniform3f(uniforms.fill, ...fill);
    gl!.uniform3f(uniforms.hover, ...hover);
    gl!.uniform3f(uniforms.active, ...active);
    // the text, in the pixels of the canvas, from its bottom left as a shader counts them
    const box = canvas.getBoundingClientRect();
    const text = quiet?.getBoundingClientRect();
    if (text) {
      const x = (value: number) => (value - box.left) * ratio;
      const y = (value: number) => (box.bottom - value) * ratio;
      gl!.uniform4f(uniforms.quiet, x(text.left), y(text.bottom), x(text.right), y(text.top));
    } else gl!.uniform4f(uniforms.quiet, -1, -1, -1, -1);
    gl!.uniform1f(uniforms.soft, SOFT * ratio);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  };
  const tick = (now: number) => {
    if (last) time += (now - last) / 1000;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  };
  // the still backdrop is drawn again when its size or the mode changes
  const resized = new ResizeObserver(() => frame || draw());
  resized.observe(canvas);
  const repainted = new MutationObserver(() => frame || draw());
  repainted.observe(document.documentElement, { attributes: true });
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const schemed = () => frame || draw();
  scheme.addEventListener('change', schemed);
  draw();
  return {
    move: (moving) => {
      if (moving && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      } else if (!moving && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      frame = 0;
      resized.disconnect();
      repainted.disconnect();
      scheme.removeEventListener('change', schemed);
      gl!.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
