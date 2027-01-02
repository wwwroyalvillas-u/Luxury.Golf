/* Luxury.Golf - the drone flight: golfer, fairway, pool, big doors, hall, theatre, gym, pool.
   Everything here is modelled in code (three.js), so there are no model files to download.
   One time value T (seconds) drives the camera, the golfer, the ball, the doors and the captions. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

/* ---------- the flight: [second, camera x y z, looks at x y z] ---------- */
const FLIGHT = [
  [0,    -18.6, 1.75, 123.2,  -10.4, 1.75, 106],
  [3.6,  -18.2, 2.1, 123,    -9, 3.0, 100],
  [7,    -13, 13, 102,     -2, 4, 40],
  [11,   4, 17, 72,        1, 3, 10],
  [15,   21, 10, 43,       1, 4, 4],
  [18.5, 14, 4.2, 32,      0, 4, 4],
  [21.5, 2.5, 2.6, 22,     0, 3.6, 4],
  [24.5, 0, 2.5, 12,       0, 3.9, -4],
  [27.5, -.3, 2.9, 5.5,    0.4, 4.6, -8],
  [30.5, -2.2, 2.8, 3.6,   -6, 3.0, -3],
  [33,   -7, 2.5, 4.3,     -12.4, 2.4, -5],
  [36,   -11.6, 2.5, 4.4,  -12.5, 2.5, -8],
  [39,   -12.4, 2.3, -.6,  -11.6, 2.4, -8],
  [41.5, -9.6, 2.2, -4.2,  -2, 2.2, -4.6],
  [44,   -3, 2.4, -4.2,    7, 2.0, -3.2],
  [47,   7, 2.4, -4.2,     14, 1.7, 1],
  [50,   10.4, 2.4, -2.6,  13, 1.7, 6],
  [53,   9.1, 2.4, 4.4,    10, 1.9, 16],
  [55.5, 8.9, 2.6, 11,     12, 1.4, 24],
  [59,   16, 5.5, 27,      6, 2.6, 8],
  [63,   23, 8.5, 38,      0, 4, 4],
  [68,   17, 9.5, 45,      0, 4, 4]
];
export const LENGTH = 68;
const Y0 = .5, H1 = 4.4, F2 = 5.3, TOP = 9.3;

/* smooth line through all keys, with speed carried across them */
function sampler(col) {
  const t = FLIGHT.map(k => k[0]), y = FLIGHT.map(k => k[col]), n = t.length;
  const m = y.map((_, i) => i === 0 || i === n - 1 ? 0 : (y[i + 1] - y[i - 1]) / (t[i + 1] - t[i - 1]));
  return T => {
    if (T <= t[0]) return y[0];
    if (T >= t[n - 1]) return y[n - 1];
    let i = 0; while (T > t[i + 1]) i++;
    const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * y[i + 1] + (u3 - u2) * h * m[i + 1];
  };
}
const FLY = [1, 2, 3, 4, 5, 6].map(sampler);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (T, a, b) => { const t = clamp((T - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- seeded noise, so every visit looks the same ---------- */
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const LAT = new Float32Array(65536); for (let i = 0; i < 65536; i++) LAT[i] = rnd();
function noise(x, y, wrap = 256) {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, s = u * u * (3 - 2 * u), r = v * v * (3 - 2 * v);
  const w = n => ((n % wrap) + wrap) % wrap, g = (a, b) => LAT[w(b) * 256 + w(a)];
  return (g(xi, yi) * (1 - s) + g(xi + 1, yi) * s) * (1 - r) + (g(xi, yi + 1) * (1 - s) + g(xi + 1, yi + 1) * s) * r;
}
const fbm = (x, y, o = 4, wrap = 256) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, wrap); x *= 2; y *= 2; wrap = Math.min(256, wrap * 2); a *= .5; } return s; };

function canvasTex(size, paint, { srgb = true, repeat = 1, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  paint(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const pixels = fn => (x, s) => {
  const im = x.createImageData(s, s), d = im.data;
  for (let j = 0, i = 0; j < s; j++) for (let k = 0; k < s; k++, i += 4) { const [r, g, b] = fn(k / s, j / s); d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; }
  x.putImageData(im, 0, 0);
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const TEX = {
  marble: () => canvasTex(512, pixels((u, v) => {
    const w = fbm(u * 4, v * 4, 5, 4), line = Math.pow(1 - Math.abs(Math.sin((u * 2 + v * 2 + w * 3.2) * Math.PI)), 9), fine = Math.pow(1 - Math.abs(Math.sin((u * 3 - v * 5 + w * 5) * Math.PI)), 16);
    return mix(mix([246, 243, 237], [206, 196, 182], clamp(line * .8 + fine * .35)), [232, 226, 216], w * .5);
  }), { repeat: 1 / 3.2 }),
  wood: () => canvasTex(512, pixels((u, v) => {
    const p = Math.floor(u * 4), k = LAT[p * 31 + 5], g = fbm(u * 64, v * 2 + k * 40, 3, 256), seam = (u * 4) % 1 < .012 ? .55 : 1;
    return mix([150, 104, 68], [104, 68, 42], clamp(g * 1.1 + k * .35 - .2)).map(c => c * seam);
  }), { repeat: 1 / 1.1 }),
  oak: () => canvasTex(512, pixels((u, v) => {
    const p = Math.floor(u * 5), off = LAT[p * 17 + 9], q = Math.floor((v + off) * 2), k = LAT[p * 53 + (q % 2) * 7 + 1], g = fbm(u * 80, v * 3 + k * 30, 3, 256);
    const seam = (u * 5) % 1 < .012 || ((v + off) * 2) % 1 < .004 ? .72 : 1;
    return mix([214, 186, 150], [184, 150, 112], clamp(g * .9 + k * .4 - .15)).map(c => c * seam);
  }), { repeat: 1 / 1.6 }),
  stone: () => canvasTex(512, pixels((u, v) => {
    const r = Math.floor(v * 8), o = r % 2 * .25, b = Math.floor((u + o) * 2), k = LAT[r * 37 + (b % 2) * 11], n = fbm(u * 10, v * 40, 4, 10);
    const seam = (v * 8) % 1 < .035 || ((u + o) * 2) % 1 < .008 ? .7 : 1;
    return mix([222, 208, 186], [188, 170, 146], clamp(n * .9 + k * .5 - .25)).map(c => c * seam);
  }), { repeat: 1 / 2.4 }),
  paving: () => canvasTex(512, pixels((u, v) => {
    const n = fbm(u * 6, v * 24, 4, 6), s = (u * 2) % 1 < .008 || (v * 2) % 1 < .008 ? .8 : 1;
    return mix([232, 224, 210], [212, 200, 182], n).map(c => c * s);
  }), { repeat: 1 / 2.4 }),
  tile: () => canvasTex(256, pixels((u, v) => {
    const i = Math.floor(u * 16), j = Math.floor(v * 16), k = LAT[i * 16 + j], s = (u * 16) % 1 < .08 || (v * 16) % 1 < .08;
    return s ? [214, 236, 236] : mix([112, 196, 204], [152, 220, 222], k);
  }), { repeat: 1 / 1.6 }),
  weave: () => canvasTex(128, pixels((u, v) => { const k = 225 + 30 * Math.sin(u * 128 * Math.PI / 2) * Math.sin(v * 128 * Math.PI / 2) * .6 + 10 * LAT[(u * 128 | 0) * 128 + (v * 128 | 0)]; return [k, k, k]; }), { repeat: 5 }),
  grain: () => canvasTex(256, pixels((u, v) => { const k = 150 + 105 * (fbm(u * 32, v * 32, 3, 32) * .8 + .5 * LAT[(u * 256 | 0) * 256 + (v * 256 | 0)]); return [k, k, k]; }), { srgb: false }),
  ripple: () => {
    const s = 256, h = (x, y) => fbm(((x + s) % s) / s * 8, ((y + s) % s) / s * 8, 4, 8);
    return canvasTex(s, pixels((u, v) => { const x = u * s, y = v * s, k = 9; return [128 + (h(x - 1, y) - h(x + 1, y)) * 127 * k, 128 + (h(x, y - 1) - h(x, y + 1)) * 127 * k, 235]; }), { srgb: false });
  },
  leaf: () => canvasTex(128, (x, s) => {
    x.clearRect(0, 0, s, s);
    for (let i = 0; i < 16; i++) { const a = rnd() * 6.3, r = rnd() * 38; x.save(); x.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); x.rotate(rnd() * 6.3); const g = 190 + rnd() * 65; x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.ellipse(0, 0, 19, 8, 0, 0, 7); x.fill(); x.restore(); }
  })
};

/* ---------- course layout ---------- */
const BUNKERS = [[-26, 62, 7, 4.5], [22, 58, 6, 4], [-4, 78, 5, 3.4], [-34, 92, 6, 4]];
const GREEN = [7, 50, 11, 7.5], TEE = [-14, 118];
const inEll = (x, z, [cx, cz, a, b], wob = .12) => { const dx = (x - cx) / a, dz = (z - cz) / b, r = Math.hypot(dx, dz), an = Math.atan2(dz, dx); return r / (1 + wob * Math.sin(an * 3 + cx) + wob * .6 * Math.sin(an * 5)); };
function ground(x, z) {
  const side = clamp((Math.abs(x) - 34) / 50) , back = clamp((-z - 24) / 40);
  let y = (side + back) * (fbm(x * .03 + 60, z * .03 + 60, 3) * 9 - 1.6) * clamp((z + 60) / 30 + back, 0, 1);
  if (z > 40) y += (fbm(x * .05 + 9, z * .05 + 9, 2) - .37) * 1.3 * clamp((z - 40) / 20) * clamp(Math.hypot(x - TEE[0], z - TEE[1]) / 14 - .35) * clamp(inEll(x, z, GREEN) - 1);
  for (const b of BUNKERS) y -= .55 * (1 - ease(inEll(x, z, b), .55, 1.05));
  return y;
}
function courseMap() {
  const S = 2048, W = 260;
  const t = canvasTex(S, (x, s) => {
    const im = x.createImageData(s, s), d = im.data;
    for (let j = 0, i = 0; j < s; j++) for (let k = 0; k < s; k++, i += 4) {
      const X = (k / s - .5) * W, Z = (j / s - .5) * W + 50, n = fbm(X * .12 + 80, Z * .12 + 80, 3);
      let c = mix([104, 128, 62], [134, 148, 78], n);
      const mid = -7 + 6 * Math.sin(Z * .045), half = 15 + 3 * Math.sin(Z * .08), f = 1 - ease(Math.abs(X - mid), half - 1, half + 1.2);
      if (Z > 40 && Z < 132 && f > 0) c = mix(c, (Math.floor((X + Z * .35) / 4.2) & 1) ? [122, 160, 78] : [138, 176, 90], f);
      const plot = Math.abs(X) < 28 && Z > -22 && Z < 37;
      if (plot) c = mix((Math.floor(X / 2.4) & 1) ? [118, 156, 76] : [130, 168, 86], [120, 156, 76], n * .5);
      const g = inEll(X, Z, GREEN); if (g < 1.18) c = g < 1 ? ((Math.floor((X - Z) / 1.6) & 1) ? [138, 184, 98] : [150, 196, 108]) : [120, 164, 80];
      if (Math.abs(X - TEE[0]) < 5 && Math.abs(Z - TEE[1]) < 4.5) c = (Math.floor(Z / 1.1) & 1) ? [128, 170, 84] : [142, 184, 96];
      for (const b of BUNKERS) { const r = inEll(X, Z, b); if (r < 1) c = mix([236, 220, 184], [222, 202, 162], n); else if (r < 1.09) c = [92, 118, 56]; }
      const e = .94 + .12 * LAT[(k * 7 + j * 131) & 65535]; d[i] = c[0] * e; d[i + 1] = c[1] * e; d[i + 2] = c[2] * e; d[i + 3] = 255;
    }
    x.putImageData(im, 0, 0);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export async function createTour(canvas, { onReady, onTime } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.4;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .12, 900);
  const SUN = new THREE.Vector3(-62, 46, 74).normalize();
  scene.fog = new THREE.Fog(0xefe6d6, 90, 420);

  /* ---------- sky, also used as the light all round ---------- */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 sun;
      float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float f(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.; a*=.5; } return s; }
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
        vec3 c=mix(vec3(1.,.86,.66),vec3(.74,.83,.9),smoothstep(0.,.22,y)); c=mix(c,vec3(.36,.56,.78),smoothstep(.12,.75,y));
        float s=max(dot(v,sun),0.); c+=vec3(1.,.72,.4)*(pow(s,6.)*.22+pow(s,60.)*.5);
        if(v.y>.02){ float k=f(v.xz/(v.y+.12)*1.5+3.); c=mix(c,vec3(1.,.95,.88),smoothstep(.5,.85,k)*.75*smoothstep(.02,.2,v.y)); }
        if(v.y<0.) c=mix(vec3(.93,.85,.7),vec3(.5,.52,.36),smoothstep(0.,-.12,v.y));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  const pm = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(); envScene.add(sky.clone());
  const env = pm.fromScene(envScene, .02).texture;
  scene.add(sky);

  /* ---------- materials ---------- */
  const tex = {}; const T_ = n => tex[n] ??= TEX[n]();
  const M = {}, mk = (name, o, e = .75, phys) => { e *= o.metalness ? 1.2 : 1.55; M[name] = new (phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ roughness: .8, ...o, envMap: env, envMapIntensity: e }); M[name].name = name; return M[name]; };
  mk('plaster', { color: 0xf6f1e8 }); mk('slab', { color: 0xfbf8f2, roughness: .7 });
  mk('stone', { map: T_('stone'), roughness: .9, color: 0xfffaf2 }); mk('paving', { map: T_('paving'), roughness: .65 });
  mk('wood', { map: T_('wood'), roughness: .5 }); mk('door', { map: T_('wood'), roughness: .5, color: 0xe9dccf }, .7);
  mk('frame', { color: 0x6a5c4c, roughness: .45, metalness: .5 }); mk('brass', { color: 0xd8b67a, roughness: .25, metalness: 1 }, 1.1);
  mk('hedge', { color: 0x6b8f4c }); mk('tile', { map: T_('tile'), roughness: .3 });
  mk('soil', { color: 0x6d5a45 }); mk('white', { color: 0xffffff, roughness: .6 }); mk('trunk', { color: 0x7a634c, roughness: .95 });
  /* indoors the sky only reaches so far, so these take less of it */
  mk('wall', { color: 0xf4ede2 }, .62); mk('ceil', { color: 0xfffbf4 }, .62); mk('marble', { map: T_('marble'), roughness: .3 }, .72);
  mk('marbleWall', { map: T_('marble'), roughness: .5 }, .72); mk('oak', { map: T_('oak'), roughness: .5 }, .75); mk('woodIn', { map: T_('wood'), roughness: .55, color: 0xffeedd }, .85);
  mk('cream', { map: T_('weave'), color: 0xf2e7d6, roughness: .95 }, .6); mk('sage', { map: T_('weave'), color: 0xa9bfa8, roughness: .95 }, .6); mk('cognac', { color: 0xa8683c, roughness: .42 }, .5);
  mk('rug', { map: T_('weave'), color: 0xdfe6dc, roughness: 1 }, .6); mk('black', { color: 0x3a3b3d, roughness: .5 }, .6); mk('rubber', { color: 0x33363a, roughness: .9 }, .4);
  mk('steel', { color: 0xc9cdd0, roughness: .25, metalness: 1 }, .8); mk('dark', { color: 0x5d4f47, roughness: .9 }, .26); mk('panel', { color: 0x8a6f5e, roughness: .85 }, .3); mk('carpet', { color: 0x75665f, roughness: 1 }, .3); mk('seat', { color: 0xe0bd97, roughness: .6 }, .34);
  const glow = (name, color, k) => { M[name] = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), fog: false }); M[name].name = name; };
  glow('led', 0xffd9a0, 1.7); glow('lamp', 0xffe7c4, 1.6); glow('scr', 0x9fd4d0, .9);
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0xdfeeea, roughness: .03, transparent: true, opacity: .13, envMap: env, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide, specularIntensity: 1 });
  M.curtain = new THREE.MeshStandardMaterial({ color: 0xfaf4ea, roughness: 1, transparent: true, opacity: .82, side: THREE.DoubleSide, envMap: env, envMapIntensity: .7 });

  /* ---------- building kit: parts are collected per material and merged ---------- */
  const bins = {}, mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler();
  const NOCAST = new Set(['glass', 'led', 'lamp', 'scr', 'curtain']);
  let O = null;                                            /* optional placement of a whole piece of furniture */
  const at = (x, y, z, ry, fn) => { const p = O, m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); O = p ? p.clone().multiply(m) : m; fn(); O = p; };
  function put(g, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g;
    mtx.compose(new THREE.Vector3(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
    if (O) mtx.premultiply(O);
    g.applyMatrix4(mtx);
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {                    /* textures laid in metres, by facing */
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      const [u, v] = ay > ax && ay > az ? [p.getX(i), p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
      uv[i * 2] = u; uv[i * 2 + 1] = v;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    (bins[mat] ??= []).push(g);
  }
  const box = (mat, x0, x1, y0, y1, z0, z1) => put(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const soft = (mat, w, h, d, x, y, z, r = .06, rx = 0, ry = 0, rz = 0) => put(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z, rx, ry, rz);
  const cyl = (mat, r, h, x, y, z, rx = 0, ry = 0, rz = 0, r2 = r, seg = 20) => put(new THREE.CylinderGeometry(r2, r, h, seg), mat, x, y, z, rx, ry, rz);
  const ball = (mat, r, x, y, z) => put(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z);
  /* a window wall along x (or z) with slim frames */
  function glazing(axis, a0, a1, y0, y1, c, step = 2.2) {
    const n = Math.max(1, Math.round((a1 - a0) / step)), b = (m, p0, p1, q0, q1, t) => axis === 'x' ? box(m, p0, p1, q0, q1, c - t, c + t) : box(m, c - t, c + t, q0, q1, p0, p1);
    b('glass', a0, a1, y0, y1, .012); b('frame', a0, a1, y0, y0 + .07, .05); b('frame', a0, a1, y1 - .07, y1, .05);
    for (let i = 0; i <= n; i++) { const p = a0 + (a1 - a0) * i / n; b('frame', p - .03, p + .03, y0, y1, .05); }
  }
  function curtain(x0, x1, y0, y1, z) {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, Math.round((x1 - x0) * 22), 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 17) * .07);
    g.computeVertexNormals(); put(g, 'curtain', (x0 + x1) / 2, (y0 + y1) / 2, z);
  }

  /* ---------- the house: 36 m wide, two floors, a double-height hall in the middle ---------- */
  box('paving', -21, 21, .02, Y0 - .01, -11, 13.5);                                    /* plinth and terrace */
  for (let i = 0; i < 2; i++) box('paving', -4.5, 4.5, .02, .34 - i * .17, 13.5, 13.95 + i * .45);
  box('marble', -7, 7, Y0 - .3, Y0, -9, 9); box('carpet', -18, -7, Y0 - .3, Y0, -9, 7.6); box('oak', 7, 18, Y0 - .3, Y0, -9, 9);
  box('stone', -18.3, -18, 0, TOP, -9.3, 9.2); box('stone', 18, 18.3, 0, TOP, -9.3, 9.2); box('plaster', -18, 18, 0, TOP, -9.3, -9);
  box('wood', -18, -7.2, Y0, F2 - .4, 7.6, 7.95);                                       /* theatre front: timber battens */
  for (let x = -17.9; x < -7.3; x += .3) box('wood', x, x + .13, Y0, F2 - .4, 7.95, 8.12);
  box('slab', -19.2, -6.9, F2 - .42, F2, -9.6, 11.2); box('slab', 6.9, 19.2, F2 - .42, F2, -9.6, 11.2);
  box('wood', -19.1, -6.95, F2 - .46, F2 - .42, 7.7, 11.1); box('wood', 6.95, 19.1, F2 - .46, F2 - .42, 9.05, 11.1);
  box('ceil', -18, -7, F2 - .45, F2 - .42, -9, 7.6); box('ceil', 7, 18, F2 - .47, F2 - .42, -9, 9);
  box('slab', -19.6, -6.4, TOP, TOP + .4, -10, 11.6); box('slab', 6.4, 19.6, TOP, TOP + .4, -10, 11.6);
  box('wood', -19.5, -6.5, TOP - .05, TOP, 7.2, 11.5); box('wood', 6.5, 19.5, TOP - .05, TOP, 7.2, 11.5);
  box('slab', -8.2, 8.2, 10.5, 10.95, -9.8, 13.2); box('wood', -8.1, 8.1, 10.44, 10.5, 9.1, 13.1); box('ceil', -7, 7, 10.4, 10.5, -9, 9);
  box('plaster', -7.4, -6.95, TOP, 10.5, -9.3, 9.2); box('plaster', 6.95, 7.4, TOP, 10.5, -9.3, 9.2); box('plaster', -7, 7, TOP, 10.5, -9.3, -9);
  box('stone', -8.1, -6.95, 0, 10.5, 8.4, 9.9); box('stone', 6.95, 8.1, 0, 10.5, 8.4, 9.9);
  for (const x of [-6.2, 6.2]) { box('stone', x - .3, x + .3, 0, 10.45, 12.1, 12.7); }

  /* front of the hall: glass from floor to roof around the big doors */
  glazing('x', -6.95, -2.1, Y0, 10.4, 9, 2.4); glazing('x', 2.1, 6.95, Y0, 10.4, 9, 2.4); glazing('x', -2.1, 2.1, 6.2, 10.4, 9, 2.1);
  box('brass', -2.1, -1.92, Y0, 6.2, 8.86, 9.14); box('brass', 1.92, 2.1, Y0, 6.2, 8.86, 9.14); box('brass', -2.1, 2.1, 6.05, 6.23, 8.86, 9.14);
  const doors = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 1.92, Y0, 9); scene.add(g);
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
    const leaf = new THREE.BoxGeometry(1.9, 5.52, .12), p = leaf.attributes.position, uv = leaf.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + s, p.getY(i));
    add(leaf, M.door, -s * .955, 2.78, 0);
    for (let i = 0; i < 4; i++) for (const f of [.065, -.065]) add(new THREE.BoxGeometry(1.5, .02, .02), M.brass, -s * .95, 1.1 + i * 1.15, f);
    for (const f of [.14, -.14]) add(new THREE.CylinderGeometry(.025, .025, 2.4, 12), M.brass, -s * 1.72, 2.2, f);
    return { g, s };
  });

  /* inner walls with wide openings: theatre at z 3..5.6 and -5.6..-3, gym at -5.6..-3 */
  const inner = (x0, x1, gaps, mat) => { let z = -9; for (const [a, b] of gaps) { box(mat, x0, x1, Y0, F2, z, a); box(mat, x0, x1, 3.7, F2, a, b); for (const e of [a, b]) box('brass', x0 - .02, x1 + .02, Y0, 3.7, e - .03, e + .03); box('brass', x0 - .02, x1 + .02, 3.67, 3.73, a, b); z = b; } box(mat, x0, x1, Y0, F2, z, 9); };
  inner(-7.12, -7, [[-5.7, -2.9], [2.9, 5.7]], 'wall'); inner(-7.2, -7.12, [[-5.7, -2.9], [2.9, 5.7]], 'dark'); inner(7, 7.2, [[-5.7, -2.9]], 'wall');
  /* upstairs gallery glass, open to the hall */
  for (const x of [-7.05, 7.05]) { box('wall', x - .08, x + .08, F2, 10.4, -9, -5.4); box('wall', x - .08, x + .08, F2, 10.4, 5, 9); box('wall', x - .08, x + .08, 8.6, 10.4, -5.4, 5); box('glass', x - .012, x + .012, F2, F2 + 1.05, -5.4, 5); box('brass', x - .025, x + .025, F2 + 1.05, F2 + 1.1, -5.4, 5); }

  /* wings, front glass */
  glazing('x', 9.6, 18, Y0, F2 - .45, 9, 2.1); glazing('x', -18, -8.1, F2, TOP, 7.2, 2.2); glazing('x', 8.1, 18, F2, TOP, 7.2, 2.2);
  box('frame', 7.95, 8.05, Y0, F2 - .45, 8.95, 9.05); box('frame', 8.05, 9.6, 3.9, 4, 8.95, 9.05); box('glass', 8.05, 9.6, 4, F2 - .45, 8.99, 9.01);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -19 : 7.2, b = s < 0 ? -7.2 : 19;                                /* balconies */
    box('glass', a, b, F2, F2 + 1.05, 11, 11.02); box('steel', a, b, F2 + 1.05, F2 + 1.1, 10.98, 11.04); box('oak', a, b, F2, F2 + .03, 7.25, 10.95);
    const c = s * 13;                                                                  /* bedrooms behind the glass */
    box('oak', s < 0 ? -18 : 7.2, s < 0 ? -7.2 : 18, F2, F2 + .02, -4, 7.1); box('wall', s < 0 ? -18 : 7.2, s < 0 ? -7.2 : 18, F2, TOP, -4.1, -4);
    box('ceil', s < 0 ? -18 : 7.2, s < 0 ? -7.2 : 18, TOP - .06, TOP - .04, -4, 7.2);
    soft('woodIn', 4.4, 1.7, .16, c, F2 + 1, -3.8); soft('cream', 2.3, .55, 2.3, c, F2 + .4, -2.4, .12); soft('sage', 2.34, .12, 1, c, F2 + .7, -1.8, .05);
    for (const k of [-1, 1]) { soft('white', .85, .22, .5, c + k * .52, F2 + .78, -3.2, .1); cyl('lamp', .16, .28, c + k * 1.7, F2 + 1.05, -3.3); }
    box('led', c - 4, c + 4, TOP - .12, TOP - .08, -3.95, -3.9);
    curtain(s < 0 ? -17.9 : 15.9, s < 0 ? -15.9 : 17.9, F2 + .03, TOP - .05, 6.9); curtain(s < 0 ? -10 : 8.2, s < 0 ? -8.2 : 10, F2 + .03, TOP - .05, 6.9);
    soft('cream', 1.1, .42, 1, c - 2, F2 + .3, 9.2, .1); soft('cream', 1.1, .42, 1, c + 2, F2 + .3, 9.2, .1); cyl('marble', .35, .4, c, F2 + .25, 9.2);
  }

  /* ---------- the hall ---------- */
  box('marbleWall', -4.2, 4.2, Y0, 10.4, -9, -8.9);
  box('woodIn', -7, -4.2, Y0, 10.4, -9, -8.86); box('woodIn', 4.2, 7, Y0, 10.4, -9, -8.86);
  for (const x of [-4.2, 4.2]) box('led', x - .03, x + .03, Y0, 10.4, -8.86, -8.83);
  for (const [a, b, c, d] of [[-5.6, 5.6, -7.4, -7.28], [-5.6, 5.6, 7.28, 7.4], [-5.6, -5.48, -7.4, 7.4], [5.48, 5.6, -7.4, 7.4]]) box('led', a, b, 10.36, 10.39, c, d);
  for (let i = 0; i < 17; i++) { const x = 5.6 - i * .62, y = Y0 + .28 + i * .28; soft('oak', .74, .09, 1.5, x, y, -7.9, .03); box('led', x - .33, x + .33, y - .06, y - .05, -8.6, -7.2); }
  put(new THREE.BoxGeometry(11.2, .06, .05), 'brass', .65, Y0 + 3.6, -7.12, 0, 0, -Math.atan(.28 / .62));
  put(new THREE.BoxGeometry(11.2, .9, .015), 'glass', .65, Y0 + 3.08, -7.12, 0, 0, -Math.atan(.28 / .62));
  box('marble', -7, -4.6, F2 - .3, F2, -9, -5.4); box('glass', -4.62, -4.6, F2, F2 + 1.05, -7.1, -5.4);

  box('rug', 1.5, 6.6, Y0, Y0 + .025, .2, 7);                                           /* lounge on the right */
  const sofa = (w, mat) => { soft(mat, w, .34, 1, 0, .3, 0, .1); soft(mat, w, .62, .26, 0, .6, -.42, .1); for (const s of [-1, 1]) soft(mat, .24, .52, 1, s * (w / 2 - .06), .42, 0, .1); const n = Math.round(w / .95); for (let i = 0; i < n; i++) soft(mat, (w - .4) / n - .03, .2, .78, -(w - .4) / 2 + (i + .5) * (w - .4) / n, .53, .06, .08); box('brass', -w / 2 + .1, w / 2 - .1, .02, .1, -.4, .4); };
  at(6, Y0, 3.6, -Math.PI / 2, () => { sofa(3.6, 'cream'); soft('sage', .5, .5, .16, -1.2, .82, -.18, .07, -.25); soft('cognac', .45, .45, .16, 1.2, .8, -.18, .07, -.25); });
  at(4, Y0, .9, 0, () => sofa(2.2, 'sage')); at(3.2, Y0, 6.2, Math.PI, () => sofa(1.15, 'cream')); at(4.9, Y0, 6.2, Math.PI, () => sofa(1.15, 'cream'));
  cyl('marble', .75, .08, 4, Y0 + .42, 3.6, 0, 0, 0, .75, 40); cyl('brass', .3, .38, 4, Y0 + .2, 3.6, 0, 0, 0, .3, 32); ball('sage', .13, 4.2, Y0 + .58, 3.5); cyl('white', .1, .24, 3.8, Y0 + .58, 3.75, 0, 0, 0, .06);
  cyl('brass', .02, 1.7, 6.3, Y0 + .85, 6.5); cyl('lamp', .24, .32, 6.3, Y0 + 1.8, 6.5, 0, 0, 0, .18);

  soft('marble', 5, .09, 1.35, 1, Y0 + .76, -4.3, .04); for (const x of [-.7, 2.7]) soft('brass', .5, .7, .7, x, Y0 + .36, -4.3, .03);   /* dining */
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) at(-.8 + i * 1.2, Y0, -4.3 + s * 1.05, s > 0 ? Math.PI : 0, () => { soft('cream', .52, .1, .52, 0, .47, 0, .05); soft('cream', .52, .56, .09, 0, .78, -.23, .05); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl('brass', .014, .44, a * .2, .22, b * .2); });
  for (let i = 0; i < 3; i++) ball('white', .11, .3 + i * .7, Y0 + .9, -4.3);
  box('woodIn', -6.9, -6.4, Y0, Y0 + .8, -1.8, 1.8); box('marble', -6.95, -6.38, Y0 + .8, Y0 + .85, -1.85, 1.85); cyl('white', .16, .5, -6.65, Y0 + 1.1, 1.1, 0, 0, 0, .08); ball('brass', .17, -6.65, Y0 + 1.02, -1.2);

  /* chandelier: three gold rings and a rain of glass */
  for (const [r, y] of [[1.7, 8.3], [1.2, 7.7], [.7, 7.15]]) { put(new THREE.TorusGeometry(r, .035, 10, 72), 'brass', 0, y, 1, Math.PI / 2); put(new THREE.TorusGeometry(r, .022, 8, 72), 'led', 0, y - .045, 1, Math.PI / 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + r; cyl('brass', .006, 10.4 - y, Math.cos(a) * r, (10.4 + y) / 2, 1 + Math.sin(a) * r, 0, 0, 0, .006, 5); } }
  const drops = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.045), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .02, metalness: .7, envMap: env, envMapIntensity: 2, emissive: 0xffd9a0, emissiveIntensity: .5 }), 240);
  for (let i = 0; i < 240; i++) { const a = i * 2.4, r = [1.7, 1.2, .7][i % 3], y = [8.3, 7.7, 7.15][i % 3] - .14 - rnd() * .5; drops.setMatrixAt(i, mtx.makeScale(1, 1.9, 1).setPosition(Math.cos(a) * r, y, 1 + Math.sin(a) * r)); }
  scene.add(drops);

  /* ---------- the theatre ---------- */
  box('dark', -18, -7.2, Y0, F2 - .42, -9, -8.9); box('dark', -18, -17.9, Y0, F2 - .42, -9, 7.6); box('dark', -18, -7.2, Y0, F2 - .42, 7.5, 7.6); box('dark', -18, -7.2, F2 - .5, F2 - .45, -9, 7.6);
  for (let z = -8.4; z < 7.2; z += .42) { box('panel', -17.9, -17.78, Y0 + .3, F2 - .8, z, z + .3); if ((z < -6.3) || (z > -2.6 && z < 2.3) || z > 6) box('panel', -7.32, -7.2, Y0 + .3, F2 - .8, z, z + .3); }
  box('black', -16.8, -8.2, Y0 + .55, Y0 + 4.05, -8.9, -8.8); box('led', -16.9, -8.1, Y0 + .44, Y0 + .48, -8.82, -8.76); box('led', -16.9, -8.1, Y0 + 4.1, Y0 + 4.13, -8.82, -8.76);
  const picture = (url, fallback) => new Promise(ok => { const l = new THREE.TextureLoader(); l.setCrossOrigin('anonymous'); l.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => ok(fallback())); });
  const dusk = () => canvasTex(256, (x, s) => { const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#6f8fb0'); g.addColorStop(.55, '#f5c98e'); g.addColorStop(.62, '#7f9a55'); g.addColorStop(1, '#55743a'); x.fillStyle = g; x.fillRect(0, 0, s, s); });
  const hang = (t, w, h, x, y, z, ry, k = 1, fit) => { if (fit && t.image) { const a = t.image.width / t.image.height, b = w / h; a > b ? (t.repeat.set(b / a, 1), t.offset.set((1 - b / a) / 2, 0)) : (t.repeat.set(1, a / b), t.offset.set(0, (1 - a / b) / 2)); } const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(k, k, k), fog: false })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const uns = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
  for (const [row, z, y] of [[0, -2.2, 0], [1, .9, .28]]) {
    if (row) { box('carpet', -17.7, -8.9, Y0, Y0 + y, -.3, 2.4); box('led', -17.7, -8.9, Y0 + y - .05, Y0 + y - .02, -.32, -.3); }
    for (let i = 0; i < 4; i++) at(-16 + i * 1.9, Y0 + y, z, Math.PI, () => { soft('seat', 1.1, .3, .95, 0, .38, .05, .1); soft('seat', 1.02, .85, .26, 0, .82, -.42, .11, -.22); soft('seat', 1, .26, .5, 0, .3, .72, .09, .25); for (const s of [-1, 1]) { soft('seat', .24, .5, 1.1, s * .62, .42, .02, .09); cyl('brass', .05, .03, s * .62, .685, .3); } box('black', -.6, .6, 0, .24, -.45, .45); });
  }
  for (const z of [-7, -1, 3.2, 6.4]) { box('led', -17.78, -17.74, Y0 + 2, Y0 + 2.9, z, z + .05); }
  const stars = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 420; i++) sp.push(-17.8 + rnd() * 10.4, F2 - .52, -8.7 + rnd() * 16); stars.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffe9c8, size: .035, fog: false })));

  /* ---------- the gym ---------- */
  box('woodIn', 17.86, 18, Y0, F2 - .45, -9, 9); box('wall', 7.2, 18, Y0, F2 - .45, -9, -8.9);
  for (const x of [9, 12.6, 16.2]) box('led', x - .05, x + .05, F2 - .5, F2 - .47, -8, 8.2);
  for (let i = 0; i < 3; i++) at(11.4 + i * 2.3, Y0, 6.1, 0, () => { soft('black', .95, .22, 2.1, 0, .14, 0, .06); box('rubber', -.33, .33, .25, .265, -1, .85); for (const s of [-1, 1]) { cyl('steel', .035, 1.35, s * .43, .85, .85, .16); soft('black', .07, .06, .75, s * .43, 1.05, .52, .03); } soft('black', .95, .1, .3, 0, 1.42, .95, .04, -.5); soft('black', .8, .5, .05, 0, 1.75, 1.06, .03, -.12); box('scr', -.36, .36, 1.55, 1.95, 1.02, 1.03); });
  at(17.2, Y0, 0, -Math.PI / 2, () => { for (let r = 0; r < 3; r++) { soft('black', 4.4, .07, .5, 0, .35 + r * .42, .1 - r * .13, .02, .25); for (let i = 0; i < 9; i++) { const x = -1.9 + i * .475, y = .5 + r * .42, z = .1 - r * .13; cyl('steel', .018, .3, x, y, z, 0, 0, Math.PI / 2, .018, 8); for (const s of [-1, 1]) cyl('rubber', .1 - r * .012, .11, x + s * .13, y, z, 0, 0, Math.PI / 2, .1 - r * .012, 14); } } for (const s of [-1, 1]) soft('black', .08, 1.3, .6, s * 2.15, .65, 0, .02); });
  at(13.6, Y0, 1.1, .5, () => { soft('cognac', .32, .1, 1.3, 0, .5, 0, .05); soft('cognac', .32, .1, .75, 0, .74, -.9, .05, .75); box('black', -.04, .04, .05, .46, -.55, .55); soft('black', .5, .06, .08, 0, .05, .5, .02); soft('black', .5, .06, .08, 0, .05, -.6, .02); });
  at(15, Y0, -5.6, 0, () => { for (const s of [-1, 1]) for (const z of [-.7, .7]) box('black', s * 1.25 - .05, s * 1.25 + .05, 0, 2.6, z - .05, z + .05); box('black', -1.3, 1.3, 2.52, 2.62, -.75, -.65); box('black', -1.3, 1.3, 2.52, 2.62, .65, .75); for (const s of [-1, 1]) box('black', s * 1.25 - .05, s * 1.25 + .05, 2.52, 2.62, -.7, .7); cyl('steel', .022, 2.2, 0, 1.35, .78, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { cyl('rubber', .225, .06, s * .98, 1.35, .78, 0, 0, Math.PI / 2, .225, 28); cyl('rubber', .17, .05, s * 1.05, 1.35, .78, 0, 0, Math.PI / 2, .17, 28); } });
  ball('sage', .34, 11.4, Y0 + .34, -6.9); ball('cream', .3, 12.2, Y0 + .3, -7.3); for (let i = 0; i < 3; i++) soft('sage', .7, .03, 1.8, 9.2 + i * .85, Y0 + .02, 1.8 - 3.6, .01);
  let mirror = null;
  if (!small) { mirror = new Reflector(new THREE.PlaneGeometry(9.6, 3.2), { textureWidth: 1024, textureHeight: 512, color: 0xb9bfbd }); mirror.position.set(12.8, Y0 + 2, -8.86); scene.add(mirror); }
  else box('steel', 8, 17.6, Y0 + .4, Y0 + 3.6, -8.9, -8.86);

  /* ---------- pool, terrace, garden ---------- */
  const P = [5, 17, 16.5, 28];                                                          /* x0 x1 z0 z1 */
  box('paving', 2.6, 21, .02, .3, 13.5, 16.5); box('paving', 2.6, P[0], .02, .3, 16.5, P[3]); box('paving', P[1], 21, .02, .3, 16.5, P[3]); box('paving', 2.6, 21, .02, .3, P[3], 30.4);
  box('tile', P[0], P[1], -1.5, -1.45, P[2], P[3]); box('tile', P[0] - .1, P[0], -1.5, .3, P[2], P[3]); box('tile', P[1], P[1] + .1, -1.5, .3, P[2], P[3]); box('tile', P[0], P[1], -1.5, .3, P[2] - .1, P[2]); box('tile', P[0], P[1], -1.5, .3, P[3], P[3] + .1);
  for (let i = 0; i < 3; i++) box('tile', P[0], P[0] + .5 * (3 - i), -1.45, -.95 + i * .4 - .1, P[2] + .5, P[2] + 3);
  for (let i = 0; i < 9; i++) box('paving', -1.5, 1.5, .02, .1, 15.2 + i * 1.5, 16.45 + i * 1.5);
  const ripple = T_('ripple'), water = new THREE.Mesh(new THREE.PlaneGeometry(12, 11.5).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x7fd0d2, roughness: .04, transparent: true, opacity: .42, normalMap: ripple, normalScale: new THREE.Vector2(.28, .28), envMap: env, envMapIntensity: 1.3 }));
  ripple.repeat.set(2.4, 2.3); water.position.set(11, .14, 22.25); water.receiveShadow = true; scene.add(water);
  const lounger = () => { soft('white', .75, .1, 1.35, 0, .34, .3, .04); soft('white', .75, .1, .8, 0, .52, -.62, .04, .55); soft('cream', .68, .09, 1.3, 0, .42, .3, .04); soft('cream', .68, .09, .74, 0, .6, -.64, .04, .55); for (const a of [-1, 1]) for (const b of [-.2, .8]) box('wood', a * .32 - .03, a * .32 + .03, 0, .3, b - .03, b + .03); };
  for (const z of [18.4, 20, 23.4, 25]) at(19.2, .3, z, -Math.PI / 2, lounger);
  for (const z of [19.2, 24.2]) { cyl('white', .035, 2.7, 19.9, 1.65, z); put(new THREE.ConeGeometry(1.75, .55, 8, 1), 'cream', 19.9, 3, z); cyl('marble', .24, .4, 19.2, .5, z); }
  for (const [x, z] of [[-3.6, 14.4], [3.6, 14.4], [-9, 12.4], [-13, 12.4], [-17, 12.4], [18, 12.4]]) { soft('white', .8, .75, .8, x, (z > 14 ? .02 : Y0) + .37, z, .05); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { cyl('frame', .05, .5, s * 2.1, .27, 16 + i * 2.6); cyl('led', .055, .06, s * 2.1, .5, 16 + i * 2.6); }

  /* leaves: many small cards around soft shapes, lit as one round mass */
  const leafMat = new THREE.MeshStandardMaterial({ map: T_('leaf'), alphaTest: .5, side: THREE.DoubleSide, roughness: .9, envMap: env, envMapIntensity: 1.5 });
  leafMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  function leaves(blobs, size, count) {
    const pos = [], nor = [], uv = [], vol = blobs.reduce((s, b) => s + b[3] * b[4], 0), v = new THREE.Vector3(), a = new THREE.Vector3(), b2 = new THREE.Vector3(), n = new THREE.Vector3();
    for (const b of blobs) for (let i = 0, c = Math.round(count * b[3] * b[4] / vol); i < c; i++) {
      n.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(); const r = .72 + rnd() * .3;
      v.set(b[0] + n.x * b[3] * r, b[1] + n.y * b[4] * r, b[2] + n.z * b[3] * r);
      a.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); b2.crossVectors(n, a).normalize(); a.crossVectors(b2, n).lerp(n, .35).normalize();
      const s = size * (.7 + rnd() * .6);
      const c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [v.x + (a.x * x + b2.x * y) * s, v.y + (a.y * x + b2.y * y) * s, v.z + (a.z * x + b2.z * y) * s]);
      for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...c4[k]); nor.push(n.x, n.y + .35, n.z); uv.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
  }
  const plant = (geo, mat, spots, cast = true) => { const m = new THREE.InstancedMesh(geo, mat, spots.length), c = new THREE.Color(); spots.forEach((s, i) => { mtx.compose(new THREE.Vector3(s[0], s[1], s[2]), q.setFromEuler(eu.set(0, s[4] ?? 0, 0)), new THREE.Vector3(s[3], s[3] * (s[5] ?? 1), s[3])); m.setMatrixAt(i, mtx); if (s[6]) m.setColorAt(i, c.set(s[6])); }); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  const greens = [0x8fae62, 0x9dba6c, 0x86a75c, 0xaec279, 0x7f9f60, 0xc0c67c], trees = [[], []];
  const clear = (x, z) => (Math.abs(x) < 25 && z < 40 && z > -20) || (Math.abs(x + 7) < 24 && z > 36 && z < 136) || (x > -48 && x < 30 && z > 108);
  for (let i = 0, n = 0; n < (small ? 90 : 150) && i < 3000; i++) { const x = (rnd() - .5) * 210, z = -62 + rnd() * 200; if (clear(x, z) || BUNKERS.some(b => inEll(x, z, b) < 1.5)) continue; trees[n++ % 2].push([x, ground(x, z) - .1, z, .8 + rnd() * .7, rnd() * 6.3, .9 + rnd() * .3, greens[rnd() * 6 | 0]]); }
  trees[0].push([-24, 0, 27, 1, 1, 1, greens[1]], [-23, 0, -13, 1.3, 2, 1, greens[0]], [25, 0, -12, 1.25, 4, 1, greens[2]]);
  const crowns = [[[0, 5.2, 0, 2.5, 2.1], [1.5, 4.3, .6, 1.7, 1.4], [-1.4, 4.5, -.5, 1.8, 1.5], [.2, 6.6, -.3, 1.6, 1.3]], [[0, 5.6, 0, 2, 2.9], [.9, 4.2, .8, 1.5, 1.6], [-.9, 4.4, -.8, 1.5, 1.7]]];
  crowns.forEach((c, i) => { plant(leaves(c, .42, small ? 380 : 620), leafMat, trees[i]); plant(new THREE.CylinderGeometry(.13, .24, 4.4, 8).translate(0, 2.2, 0), M.trunk, trees[i].map(t => [...t.slice(0, 6)])); });
  /* clipped hedges and planters */
  const hedge = [], H = (x0, x1, z0, z1, h) => { box('hedge', x0, x1, 0, h - .08, z0, z1); const w = x1 - x0, d = z1 - z0; for (let i = 0, c = (w * d + (w + d) * 2 * h) * (small ? 22 : 34); i < c; i++) { const f = rnd() * (w * d + 2 * h * (w + d)); let x = x0 + rnd() * w, y = h, z = z0 + rnd() * d; if (f > w * d) { y = rnd() * h; if (rnd() < w / (w + d)) z = rnd() < .5 ? z0 : z1; else x = rnd() < .5 ? x0 : x1; } hedge.push([x, y, z, .75 + rnd() * .5, rnd() * 6.3, 1, greens[rnd() * 4 | 0]]); } };
  H(-28, -26.9, -20, 36, 1.7); H(26.9, 28, -20, 36, 1.7); H(-28, -4, 35, 36, .9); H(4, 28, 35, 36, .9); H(-28, 28, -21, -20, 2);
  for (const [x, z] of [[-3.6, 14.4], [3.6, 14.4], [-9, 12.4], [-13, 12.4], [-17, 12.4], [18, 12.4]]) for (let i = 0; i < 60; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * .5; hedge.push([x + Math.cos(a) * r, (z > 14 ? .8 : 1.28) + rnd() * .75 * (1 - r), z + Math.sin(a) * r, .8, rnd() * 6, 1, greens[rnd() * 4 | 0]]); }
  plant(leaves([[0, 0, 0, .1, .1]], .13, 3), leafMat, hedge, false);
  /* palms by the pool */
  const frond = []; for (let i = 0; i < 17; i++) { const g = new THREE.PlaneGeometry(.75, 3.1, 4, 10).translate(0, 1.55, 0), p = g.attributes.position, L = 1 - (i % 3) * .1; for (let k = 0; k < p.count; k++) { const y = p.getY(k) / 3.1, w = Math.sin(Math.min(1, y * 1.15 + .08) * Math.PI) * .95 + .05, x = p.getX(k) * w; const lift = .75 - (i % 3) * .45; p.setXYZ(k, x, (y * lift - y * y * 1.25) * 3.1 * L - Math.abs(x) * .7, y * 2.8 * L); } g.computeVertexNormals(); frond.push(g.toNonIndexed().rotateY(i * 2.4)); }
  const palms = [[23.4, 0, 18, 1.05, 0], [23.8, 0, 26.5, 1.25, 2], [3.6, 0, 32.4, 1.1, 4], [-22, 0, 14, 1.2, 1], [-12, 0, 19, 1.05, 3], [22.6, 0, 33, .95, 5]];
  const slit = canvasTex(128, (x, s) => { x.clearRect(0, 0, s, s); x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { x.fillRect(0, i * 5, 64, 3.4); x.fillRect(64, i * 5 + 2, 64, 3.4); } x.fillRect(60, 0, 8, s); });
  plant(mergeGeometries(frond).translate(0, 5.6, 0), new THREE.MeshStandardMaterial({ color: 0x7f9c52, map: slit, alphaTest: .4, side: THREE.DoubleSide, roughness: .7, envMap: env, envMapIntensity: .8 }), palms);
  plant(new THREE.CylinderGeometry(.13, .22, 5.7, 10).translate(0, 2.85, 0), M.trunk, palms);

  /* ---------- the course ---------- */
  const land = new THREE.PlaneGeometry(260, 260, 200, 200).rotateX(-Math.PI / 2).translate(0, 0, 50), lp = land.attributes.position;
  for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), z = lp.getZ(i); lp.setY(i, x > P[0] - 1 && x < P[1] + 1 && z > P[2] - 1 && z < P[3] + 1 ? -2 : ground(x, z)); }
  land.computeVertexNormals();
  const lawn = new THREE.MeshStandardMaterial({ map: courseMap(), roughness: 1, envMap: env, envMapIntensity: 1.1 }), grain = T_('grain');
  lawn.onBeforeCompile = s => { s.uniforms.grain = { value: grain }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grain;').replace('#include <map_fragment>', '#include <map_fragment>\n float gd = texture2D(grain, vMapUv*110.).r*.6 + texture2D(grain, vMapUv*23.).r*.4; diffuseColor.rgb *= mix(.85, 1.3, gd);'); };
  const lawnMesh = new THREE.Mesh(land, lawn); lawnMesh.receiveShadow = true; scene.add(lawnMesh);
  const far = new THREE.Mesh(new THREE.RingGeometry(120, 600, 64, 1).rotateX(-Math.PI / 2).translate(0, -1.4, 50), new THREE.MeshStandardMaterial({ color: 0x93a262, roughness: 1, envMap: env, envMapIntensity: .6 })); scene.add(far);
  for (const [r, h, c, o] of [[330, 34, 0xa9b48c, 3], [430, 60, 0xb9c3b8, 11]]) { const g = new THREE.CylinderGeometry(r, r, 1, 160, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) > 0 ? h * (.25 + fbm(Math.cos(a) * 3 + o + 20, Math.sin(a) * 3 + 20, 4)) : -4); } scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide }))); }
  /* real blades of grass where the camera is close to the ground */
  const blades = [], bn = small ? 9000 : 26000; for (let i = 0; i < bn; i++) { const x = -30 + rnd() * 30, z = 104 + rnd() * 26, tee = Math.abs(x - TEE[0]) < 5.2 && Math.abs(z - TEE[1]) < 4.7; blades.push([x, ground(x, z), z, tee ? .3 : .55 + rnd() * .5, rnd() * 6.3, tee ? .5 : 1, [0x9dbb66, 0xacc874, 0xbdd083, 0x90b05c][rnd() * 4 | 0]]); }
  const bg = new THREE.BufferGeometry(); { const p = []; for (let k = 0; k < 4; k++) { const a = k * 1.6, x = Math.cos(a) * .05, z = Math.sin(a) * .05; p.push(x - .012, 0, z, x + .012, 0, z, x * 2.2, .1 + k * .02, z * 2.2); } bg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); }
  const turf = plant(bg, new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide, envMap: env, envMapIntensity: 1.5 }), blades, false);
  cyl('white', .025, 2.6, GREEN[0] + 2, 1.3, GREEN[1]); const flag = new THREE.Mesh(new THREE.PlaneGeometry(.95, .55, 10, 1).translate(.47, 0, 0), new THREE.MeshStandardMaterial({ color: 0x4b7a62, side: THREE.DoubleSide, envMap: env })); flag.position.set(GREEN[0] + 2, 2.3, GREEN[1]); scene.add(flag);

  /* ---------- the ball (the golfer himself is real footage, laid over the opening by tour-player.js) ---------- */
  const golfBall = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); scene.add(golfBall);
  const from = new THREE.Vector3(TEE[0] + .98, .09, TEE[1]), to = new THREE.Vector3(GREEN[0] - 1, .06, GREEN[1] + 1), HIT = 2.9, FLT = 5.4;
  const flightAt = (u, v) => v.lerpVectors(from, to, u).setY(.08 + 88 * u * (1 - u) * (1 - .18 * u) * .9);
  const TR = 40, trailG = new THREE.BufferGeometry(); trailG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TR * 3), 3)); { const c = new Float32Array(TR * 4); for (let i = 0; i < TR; i++) { c.set([1, 1, 1, (1 - i / TR) * .85], i * 4); } trailG.setAttribute('color', new THREE.BufferAttribute(c, 4)); }
  const trail = new THREE.Line(trailG, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, fog: false })); trail.frustumCulled = false; scene.add(trail);

  /* ---------- merge the house, light it ---------- */
  for (const [name, list] of Object.entries(bins)) { const m = new THREE.Mesh(mergeGeometries(list), M[name]); m.castShadow = !NOCAST.has(name); m.receiveShadow = !['led', 'lamp', 'scr', 'glass'].includes(name); if (name === 'glass') m.renderOrder = 3; if (name === 'curtain') m.renderOrder = 2; scene.add(m); }
  const sun = new THREE.DirectionalLight(0xffe4c2, 2.5); sun.position.copy(SUN).multiplyScalar(160).add(new THREE.Vector3(0, 0, 52)); sun.target.position.set(0, 0, 52); scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xe2dcc8, 1.05));
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -74, right: 74, top: 62, bottom: -58, near: 20, far: 300 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .06; sun.shadow.radius = 2.5;
  const bulb = (c, k, d, x, y, z) => { const l = new THREE.PointLight(c, k, d, 1.7); l.position.set(x, y, z); scene.add(l); };
  bulb(0xffdcae, 42, 15, 0, 7.4, 1); bulb(0xffe2bd, 22, 14, 0, 6.5, -3.5); bulb(0xffc48c, 16, 12, -12.5, 3.1, 1.5); bulb(0xffd2a0, 9, 9, -12.5, 2.6, -7); bulb(0xfff0dc, 34, 16, 12.6, 4.1, -2); bulb(0xffdcb0, 9, 8, 13, 8.4, 2); bulb(0xffdcb0, 9, 8, -13, 8.4, 2);

  /* pictures: the theatre screen and the art in the hall */
  const [film, art1, art2] = await Promise.all([picture('https://images.pexels.com/videos/31264429/horse-lake-stroll-31264429.jpeg?auto=compress&cs=tinysrgb&w=1400', dusk), picture(uns('1658670338968-c437a73e439d', 900), dusk), picture(uns('1758573951451-a6d625f124de', 700), dusk)]);
  const screen = hang(film, 8.4, 3.4, -12.5, Y0 + 2.3, -8.78, 0, 1.15, true);
  const canvasPic = (t, w, h, x, y, z, ry) => { hang(t, w, h, x, y, z, ry, .85, true); const d = Math.sin(ry), o = new THREE.Mesh(new THREE.BoxGeometry(w + .12, h + .12, .06), M.brass); o.position.set(x - d * .035, y, z - Math.cos(ry) * .035); o.rotation.y = ry; scene.add(o); };
  canvasPic(art1, 2.9, 1.75, -6.88, Y0 + 2.3, 0, Math.PI / 2); canvasPic(art2, 2.2, 2.6, 6.88, Y0 + 2.4, .2, -Math.PI / 2);

  /* ---------- frame ---------- */
  let W = 0, H_ = 0, ratio = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), slow = 0, time = 0, lastShadow = -1;
  const v1 = new THREE.Vector3();
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    W = w; H_ = h; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    camera.aspect = w / h; const hf = Math.tan(THREE.MathUtils.degToRad(66) / 2);        /* keep the view wide enough on phones */
    camera.fov = clamp(THREE.MathUtils.radToDeg(2 * Math.atan(hf / camera.aspect)), 46, 74); camera.updateProjectionMatrix();
  }
  function draw(T, dt = 0) {
    time += dt;
    const p = FLY.map(f => f(T)), sway = T < 24 || T > 56 ? 1 : .35;
    camera.position.set(p[0] + Math.sin(time * .5) * .05 * sway, p[1] + Math.sin(time * .73) * .05 * sway, p[2]); camera.lookAt(p[3], p[4], p[5]); camera.rotateZ(Math.sin(time * .4) * .004);
    const u = clamp((T - HIT) / FLT); flightAt(u, golfBall.position); const s = 1 + 5 * Math.sin(u * Math.PI); golfBall.scale.setScalar(s); golfBall.visible = T > HIT && T < 14;
    trail.visible = u > 0 && T < HIT + FLT + .8; if (trail.visible) { const a = trailG.attributes.position; for (let i = 0; i < TR; i++) { flightAt(clamp((T - HIT - i * .035) / FLT), v1); a.setXYZ(i, v1.x, v1.y, v1.z); } a.needsUpdate = true; }
    const open = ease(T, 20.6, 24); doors.forEach(d => d.g.rotation.y = d.s * open * 1.62);
    ripple.offset.set(time * .018, time * .012); { const a = flag.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 6 - time * 5) * .07 * a.getX(i)); a.needsUpdate = true; }
    turf.visible = T < 12; if (mirror) mirror.visible = T > 43 && T < 53.5;
    const sh = T > 20.5 && T < 24.2 ? 1000 + Math.floor(T * 30) : T <= 20.5 ? 500 : 2000;       /* redraw shadows only when something that casts one moves */
    if (sh !== lastShadow) { renderer.shadowMap.needsUpdate = true; lastShadow = sh; }
    renderer.render(scene, camera);
  }
  const watch = ms => { if (ms > 250) return; slow = ms > 26 ? slow + 1 : Math.max(0, slow - .5); if (slow > 25 && ratio > .7) { ratio = Math.max(.7, ratio * .82); slow = 0; fit(); } };
  fit();
  for (const T of [0, 12, 27, 36, 48]) draw(T);                                          /* compile and upload before the first frame is shown */
  draw(0);
  onReady?.();
  return { draw, fit, watch, renderer, get ratio() { return ratio; }, info: () => renderer.info.render };
}
