import type { Print } from "@/lib/giftPrints";
import { GIFT_COLOURS, type GiftChoice } from "@/lib/gifts";

/**
 * A round gift that can be turned, drawn by the graphics chip (WebGL 2) without a 3D library. It is only a preview: the
 * print is made in the editor and laid around it. Sizes are in cm. The models are simple copies of the makers' products.
 */
type Point = readonly [x: number, y: number];
type Body = {
  /** At its foot and at its top. */
  radius: readonly [number, number];
  high: number;
  /** Of the corner at its foot. */
  foot: number;
  wall: number;
  /** The middle line of its handle, from the body outwards, and how thick and wide the handle is. */
  handle?: { line: readonly Point[]; thick: number; wide: number };
  rim?: "steel" | "band";
  lid?: true;
  glass?: true;
  /** A coating that turns white with a warm drink, down to the picture. */
  magic?: true;
  /** From how high it is looked at, in radians. */
  above: number;
};
const HANDLE = { line: [[-0.2, 7.9], [1, 8.05], [2.3, 7.7], [2.95, 6.7], [3.1, 5.3], [3, 4], [2.4, 2.75], [1.1, 2.15], [-0.2, 2.2]], thick: 0.42, wide: 0.62 } as const;
const MUG: Body = { radius: [4, 4], high: 9.5, foot: 0.55, wall: 0.34, handle: HANDLE, above: 0.17 };
const BODIES: Record<string, Body> = {
  "mug/classic": MUG,
  "mug/inside": MUG,
  "mug/heart": { ...MUG, handle: { thick: 0.34, wide: 0.5, line: [[-0.2, 7.6], [0.7, 8.3], [1.7, 8.3], [2.5, 7.6], [2.75, 6.75], [3.5, 6.5], [4.4, 6.1], [4.85, 5.2], [4.5, 4.2], [3.3, 3.3], [1.6, 2.6], [-0.2, 2]] } },
  "mug/magic": { ...MUG, radius: [4.25, 4.25], magic: true },
  "mug/enamel": { ...MUG, high: 8, foot: 0.9, wall: 0.16, rim: "steel", handle: { thick: 0.2, wide: 0.7, line: [[-0.1, 7.1], [1, 7.2], [1.7, 6.7], [1.8, 5.8], [1.4, 4.8], [0.7, 3.9], [-0.1, 3.2]] } },
  "mug/porcelain": { ...MUG, radius: [3.5, 3.5], high: 8, wall: 0.26, handle: { thick: 0.28, wide: 0.5, line: [[-0.2, 7], [0.9, 7.6], [1.9, 7.4], [2.4, 6.5], [2.2, 5.4], [1.5, 4.1], [0.7, 2.8], [-0.2, 1.7]] } },
  "glass/pint": { radius: [3, 4.45], high: 15, foot: 0.3, wall: 0.22, glass: true, above: 0.13 },
  "bowl/steel": { radius: [9.1, 9.25], high: 7.5, foot: 1.6, wall: 0.35, rim: "band", above: 0.36 },
  "treat-jar/bamboo": { radius: [5, 5], high: 14, foot: 0.8, wall: 0.3, lid: true, above: 0.2 },
};

/** What a part is made of. The shader below has the same numbers. */
const [PRINTED, PLAIN, GRIP, INSIDE, STEEL, WOOD, DRINK] = [0, 1, 2, 3, 4, 5, 6];
type Outline = readonly (readonly [radius: number, high: number, across: number, up: number, made: number])[];

function outlineOf({ radius: [low, wide], high, foot, wall, rim, lid, glass }: Body) {
  const line: [number, number, number, number, number][] = [];
  const slope = (wide - low) / high;
  const [nx, ny] = [1 / Math.hypot(1, slope), -slope / Math.hypot(1, slope)];
  const at = (y: number) => low + slope * y;
  const arc = (x: number, y: number, r: number, from: number, to: number, made: number, steps = 10, out = 1) => {
    for (let i = 0; i <= steps; i++) {
      const angle = from + ((to - from) * i) / steps;
      line.push([x + r * Math.cos(angle), y + r * Math.sin(angle), out * Math.cos(angle), out * Math.sin(angle), made]);
    }
  };
  const top = lid ? high - 2 : rim === "band" ? high - 1 : high - (rim ? 0.12 : wall / 2);
  line.push([0, 0, 0, -1, PLAIN], [at(0) - foot, 0, 0, -1, PLAIN]);
  arc(at(foot) - foot, foot, foot, -Math.PI / 2, 0, PRINTED);
  for (let i = 1; i <= 12; i++) line.push([at(foot + ((top - foot) * i) / 12), foot + ((top - foot) * i) / 12, nx, ny, PRINTED]);
  if (lid) {
    line.push([at(top) - 0.1, top, 0, 1, STEEL], [at(top) - 0.1, top + 0.12, 1, 0, STEEL], [at(top) - 0.1, top + 0.24, 1, 0, STEEL]);
    line.push([at(top) + 0.04, top + 0.24, 1, 0, WOOD], [at(top) + 0.04, high - 0.15, 1, 0, WOOD]);
    arc(at(top) - 0.11, high - 0.15, 0.15, 0, Math.PI / 2, WOOD, 6);
    line.push([0, high, 0, 1, WOOD]);
    return line;
  }
  if (rim === "band") line.push([at(top) + 0.06, top, 1, 0, STEEL], [at(top) + 0.06, high - 0.08, 1, 0, STEEL]);
  const made = rim ? STEEL : PLAIN;
  const bead = rim === "steel" ? 0.13 : wall / 2;
  arc(at(high) - (rim === "steel" ? 0.02 : bead), high - (rim ? 0.08 : wall / 2), bead, 0, Math.PI, made, 12);
  const [floor, corner, within] = [glass ? 1.1 : 0.45, Math.min(foot, 0.9), rim === "band" ? STEEL : INSIDE];
  for (let i = 0; i < 12; i++) {
    const y = high - 0.2 - ((high - 0.2 - floor - corner) * i) / 11;
    line.push([at(y) - wall, y, -nx, -ny, within]);
  }
  arc(at(floor + corner) - wall - corner, floor + corner, corner, 0, -Math.PI / 2, within, 8, -1);
  line.push([0, floor, 0, 1, within]);
  return line;
}

/** A smooth line through all points. */
function along(points: readonly Point[], t: number): Point {
  const at = t * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(at));
  const f = at - i;
  const near = (n: number) => points[Math.min(points.length - 1, Math.max(0, n))];
  const [a, b, c, d] = [near(i - 1), near(i), near(i + 1), near(i + 2)];
  const mix = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3);
  return [mix(0), mix(1)];
}

function build(body: Body) {
  const place: number[] = [];
  const facing: number[] = [];
  const made: number[] = [];
  const solid: number[] = [];
  const shell: number[] = [];
  const turned = (outline: Outline, into: number[]) => {
    const first = made.length;
    const steps = 144;
    for (let j = 0; j <= steps; j++) {
      const [s, c] = [Math.sin((j / steps) * Math.PI * 2), Math.cos((j / steps) * Math.PI * 2)];
      for (const [r, y, nr, ny, kind] of outline) {
        place.push(r * s, y, r * c);
        facing.push(nr * s, ny, nr * c);
        made.push(kind);
      }
    }
    const m = outline.length;
    for (let j = 0; j < steps; j++) for (let i = 0; i < m - 1; i++) {
      const a = first + j * m + i;
      into.push(a, a + m, a + 1, a + m, a + m + 1, a + 1);
    }
  };
  if (body.glass) {
    // A beer, so the white drawing on the glass shows.
    const at = (y: number) => body.radius[0] + ((body.radius[1] - body.radius[0]) * y) / body.high - body.wall - 0.04;
    turned([[0, 1.15, 0, -1, DRINK], ...Array.from({ length: 12 }, (_, i) => [at(1.15 + i * 1.02), 1.15 + i * 1.02, 1, 0, DRINK] as const), [0, 12.55, 0, 1, DRINK]], solid);
  }
  turned(outlineOf(body), body.glass ? shell : solid);
  if (body.handle) {
    const { line, thick, wide } = body.handle;
    const [steps, sides, first] = [84, 24, made.length];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [x, y] = along(line, t);
      const [[x1, y1], [x2, y2]] = [along(line, Math.max(0, t - 0.004)), along(line, Math.min(1, t + 0.004))];
      const long = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [ox, oy] = [-(y2 - y1) / long, (x2 - x1) / long];
      // Wider where it meets the body.
      const more = 1 + 0.35 * Math.exp(-((Math.min(t, 1 - t) / 0.06) ** 2));
      for (let j = 0; j <= sides; j++) {
        const [c, s] = [Math.cos((j / sides) * Math.PI * 2), Math.sin((j / sides) * Math.PI * 2)];
        const [h, w] = [thick * more, wide * more];
        const n = Math.hypot(c / h, s / w);
        const [n1, n2] = [c / h / n, s / w / n];
        place.push(-s * w, y + oy * c * h, -(body.radius[1] + x + ox * c * h));
        facing.push(-n2, oy * n1, -ox * n1);
        made.push(GRIP);
      }
    }
    for (let i = 0; i < steps; i++) for (let j = 0; j < sides; j++) {
      const a = first + i * (sides + 1) + j;
      const b = a + sides + 1;
      solid.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  return { place, facing, made, solid, shell };
}

const HEAD = "#version 300 es\nprecision highp float;\n";
const OBJECT_VERTEX = `${HEAD}in vec3 p, n; in float k; uniform mat4 cam; uniform float turn; out vec3 P, N, Q; flat out float K;
void main() { float c = cos(turn), s = sin(turn); mat3 r = mat3(c, 0, -s, 0, 1, 0, s, 0, c); Q = p; P = r * p; N = r * n; K = k; gl_Position = cam * vec4(P, 1.); }`;
/** The print is a flat picture laid around the body. The room is a warm one with a window on the left, like the photo behind it. */
const OBJECT_FRAGMENT = `${HEAD}in vec3 P, N, Q; flat in float K; uniform vec3 eye, inside, grip; uniform sampler2D art; uniform vec4 size; uniform float around, magic, glass; out vec4 o;
vec3 room(vec3 d) {
  vec3 c = mix(vec3(.30, .19, .10), vec3(.80, .72, .60), smoothstep(-.35, .3, d.y));
  c = mix(c, vec3(1., .97, .92), smoothstep(.35, 1., d.y));
  float az = atan(d.x, d.z);
  float w = smoothstep(0., .10, .44 - abs(az + 1.12)) * smoothstep(0., .14, .50 - abs(d.y - .30)) * (1. - .55 * smoothstep(.035, .0, abs(az + 1.12)));
  float s = smoothstep(0., .16, .20 - abs(az - 1.42)) * smoothstep(0., .2, .55 - abs(d.y - .22));
  return c + w * vec3(3.2, 3., 2.7) + s * vec3(1.0, .95, .88);
}
vec3 print(vec3 c, out float ink) {
  float s = atan(Q.x, Q.z) * around, h = Q.y * 10.;
  vec2 uv = vec2(s / size.x + .5, (size.z + size.y - h) / size.y);
  vec2 dx = vec2(dFdx(uv.x), dFdx(uv.y)), dy = vec2(dFdy(uv.x), dFdy(uv.y));
  if (abs(dx.x) > .4) dx.x = 0.; if (abs(dy.x) > .4) dy.x = 0.;
  vec4 t = textureGrad(art, uv, dx, dy);
  ink = uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1. ? t.a : 0.;
  return mix(c, pow(t.rgb / max(t.a, .001), vec3(2.2)) * .95, ink);
}
void main() {
  vec3 n = normalize(N), v = normalize(eye - P), a = vec3(.93, .925, .91);
  if (glass > .5 && K < 5.5 && dot(n, v) < 0.) n = -n;
  float shine = 1., dark = 1., metal = 0., ink = 0.;
  if (K < .5) { a = mix(a, vec3(.012), magic * smoothstep(84., 91., Q.y * 10.)); a = print(a, ink); }
  else if (K < 1.5) a = mix(a, vec3(.012), magic * .97 * step(5., Q.y));
  else if (K < 2.5) a = grip;
  else if (K < 3.5) { a = inside; dark = mix(.42, 1., smoothstep(.5, size.w * .97, Q.y)); shine = .6; }
  else if (K < 4.5) { a = vec3(.42, .42, .43); metal = 1.; dark = dot(normalize(vec3(Q.x, 0., Q.z)), N) > 0. ? 1. : mix(.6, 1., smoothstep(0., size.w, Q.y)); }
  else if (K < 5.5) { float g = sin(Q.x * 9. + sin(Q.y * 5. + Q.z) * .6) * .5 + sin(Q.z * 23. + Q.x * 4.) * .3; a = vec3(.60, .36, .16) * (1. + g * .13); shine = .3; }
  else { float foam = smoothstep(10.7, 10.95, Q.y + sin(atan(Q.x, Q.z) * 9.) * .05); a = mix(mix(vec3(.23, .06, .012), vec3(.50, .19, .035), smoothstep(1., 10., Q.y)), vec3(.88, .78, .58), foam); shine = .1; }
  float edge = K < 2.5 ? smoothstep(-.2, 1.1, P.y) * .28 + .72 : 1.;
  float l = pow(clamp(dot(n, normalize(vec3(-.72, .55, .62))) * .5 + .5, 0., 1.), 1.7);
  vec3 sky = mix(vec3(.46, .36, .27), vec3(.86, .83, .78), n.y * .5 + .5);
  vec3 c = a * (sky * .62 + vec3(1., .965, .90) * l * .78) * dark * edge;
  float f = .035 + .75 * pow(1. - clamp(dot(n, v), 0., 1.), 4.6);
  vec3 seen = room(reflect(-v, n));
  c += seen * f * shine * dark;
  // Steel is grey, also where it mirrors a warm room.
  c = mix(c, (mix(vec3(dot(seen, vec3(.3, .59, .11))), seen, .18) * .34 + .16 * l + .09) * dark, metal);
  if (glass > .5 && K < 5.5) {
    float clear = clamp(ink + f * .85 + .05, 0., 1.);
    c = mix(seen * .55 + .05, c, ink);
    c = pow((1. - exp(-c * 1.72)) * 1.12, vec3(1. / 2.2));
    o = vec4(min(c, 1.) * clear, clear);
    return;
  }
  c = pow((1. - exp(-c * 1.72)) * 1.12, vec3(1. / 2.2));
  o = vec4(min(c, 1.), 1.);
}`;
const FLOOR_VERTEX = `${HEAD}in vec2 p; uniform mat4 cam; uniform float wide; out vec2 F; void main() { F = p * vec2(17., 11.) + vec2(2., 0.); gl_Position = cam * vec4(F.x * wide, 0., F.y * wide, 1.); }`;
const FLOOR_FRAGMENT = `${HEAD}in vec2 F; uniform float turn, grip; out vec4 o;
void main() {
  float near = exp(-max(length(F) - 3.35, 0.) * 1.9) * .62;
  vec2 b = vec2(8.5, -1.6); float t = clamp(dot(F, b) / dot(b, b), 0., 1.);
  float far = smoothstep(4.9 + t * 1.6, 2.2, length(F - b * t)) * .34 * (1. - t * .85);
  vec2 h = 5.3 * vec2(sin(3.14159 - turn), cos(3.14159 - turn));
  float side = exp(-pow(length(F - h) / 1.7, 2.)) * .22 * grip;
  float a = clamp(1. - (1. - near) * (1. - far) * (1. - side), 0., .8);
  o = vec4(vec3(.16, .09, .045) * a, a);
}`;

const linear = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const WHITE = [0.93, 0.925, 0.91];
type Vector = readonly [number, number, number];
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export type RoundGift = {
  /** Lays a new print around it. */
  print: (canvas: HTMLCanvasElement) => void;
  /** `turn`: which part of the print is in front, in radians from its middle. */
  draw: (turn: number) => void;
  /** Gives the graphics chip its memory back. */
  close: () => void;
};

/** Nothing when the browser can't draw it. The page shows the photo then. */
export function roundGift(canvas: HTMLCanvasElement, { kind, model, colour }: Pick<GiftChoice, "kind" | "model" | "colour">, print: Print): RoundGift | null {
  const body = BODIES[`${kind}/${model}`];
  const gl = body && print.round && canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl || !print.round) return null;
  const { place, facing, made, solid, shell } = build(body);

  const program = (vertex: string, fragment: string) => {
    const made = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null;
  };
  const object = program(OBJECT_VERTEX, OBJECT_FRAGMENT);
  const floor = program(FLOOR_VERTEX, FLOOR_FRAGMENT);
  if (!object || !floor) return null;

  const buffer = (to: WebGLProgram, name: string, data: number[], size: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(to, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
  };
  const shape = gl.createVertexArray();
  gl.bindVertexArray(shape);
  buffer(object, "p", place, 3);
  buffer(object, "n", facing, 3);
  buffer(object, "k", made, 1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array([...solid, ...shell]), gl.STATIC_DRAW);
  const ground = gl.createVertexArray();
  gl.bindVertexArray(ground);
  buffer(floor, "p", [-1, -1, 1, -1, -1, 1, 1, 1], 2);

  const art = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, art);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const sharper = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

  /** The whole gift fits, also while its handle turns past. */
  const reach = body.radius[1] + (body.handle ? Math.max(...body.handle.line.map(([x]) => x)) : 0);
  function camera(aspect: number) {
    const far = 62;
    const seen = Math.max((body.high * Math.cos(body.above) + 2 * body.radius[1] * Math.sin(body.above)) / 0.8, (reach * 2) / aspect / 0.92);
    const tan = seen / 2 / far;
    const middle = body.high * 0.47;
    const eye: Vector = [0, middle + Math.sin(body.above) * far, Math.cos(body.above) * far];
    const z: Vector = [0, Math.sin(body.above), Math.cos(body.above)];
    const y: Vector = [0, z[2], -z[1]];
    const x: Vector = [1, 0, 0];
    const [near, end] = [30, 120];
    const view = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
    const lens = [1 / tan / aspect, 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, (end + near) / (near - end), -1, 0, 0, (2 * end * near) / (near - end), 0];
    const both = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) both[c * 4 + r] += lens[k * 4 + r] * view[c * 4 + k];
    return { both, eye };
  }

  const { around, up } = print.round;
  const accent = model === "inside" && colour ? linear(GIFT_COLOURS[colour].hex) : WHITE;
  const grip = body.magic ? [0.012, 0.012, 0.012] : accent;
  return {
    print(source) {
      gl.bindTexture(gl.TEXTURE_2D, art);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    draw(turn) {
      const { both, eye } = camera(canvas.width / canvas.height);
      const at = (to: WebGLProgram, name: string) => gl.getUniformLocation(to, name);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(floor);
      gl.bindVertexArray(ground);
      gl.disable(gl.DEPTH_TEST);
      gl.uniformMatrix4fv(at(floor, "cam"), false, both);
      gl.uniform1f(at(floor, "turn"), turn);
      gl.uniform1f(at(floor, "grip"), body.handle ? 1 : 0);
      gl.uniform1f(at(floor, "wide"), body.radius[0] / 3.7);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.useProgram(object);
      gl.bindVertexArray(shape);
      gl.enable(gl.DEPTH_TEST);
      gl.bindTexture(gl.TEXTURE_2D, art);
      gl.uniformMatrix4fv(at(object, "cam"), false, both);
      gl.uniform1f(at(object, "turn"), -turn);
      gl.uniform3fv(at(object, "eye"), eye);
      gl.uniform3fv(at(object, "inside"), accent);
      gl.uniform3fv(at(object, "grip"), grip);
      gl.uniform4f(at(object, "size"), print.wide, print.high, up, body.high);
      gl.uniform1f(at(object, "around"), around / Math.PI / 2);
      gl.uniform1f(at(object, "magic"), body.magic ? 1 : 0);
      gl.uniform1f(at(object, "glass"), body.glass ? 1 : 0);
      gl.disable(gl.CULL_FACE);
      gl.drawElements(gl.TRIANGLES, solid.length, gl.UNSIGNED_INT, 0);
      if (!shell.length) return;
      // The back of the glass, seen through its front.
      gl.depthMask(false);
      gl.enable(gl.CULL_FACE);
      for (const side of [gl.FRONT, gl.BACK]) {
        gl.cullFace(side);
        gl.drawElements(gl.TRIANGLES, shell.length, gl.UNSIGNED_INT, solid.length * 4);
      }
    },
    close: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
