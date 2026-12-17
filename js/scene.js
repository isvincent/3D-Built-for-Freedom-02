import * as THREE from '../vendor/three/three.bundle.min.js';
import { OrbitControls, mergeGeometries } from '../vendor/three/three.bundle.min.js';

// 1 單位 = 1 公尺。地面 y=0，神像腳底 y=47，火炬頂 y=93。+z 為女神正面。
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = h => new THREE.Color(h);
const SY = 47, WATER = -4;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function curve(keys) { // [[t,v],...] 平滑內插
  return t => {
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
      const [a, va] = keys[i - 1], [b, vb] = keys[i];
      let k = (t - a) / (b - a); k = k * k * (3 - 2 * k);
      return mix(va, vb, k);
    }
    return keys[keys.length - 1][1];
  };
}

/** 上色並統一成可合併的幾何 */
function paint(g, color, shade) {
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const c = C(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const s = shade ? shade(i) : 1; a[i * 3] = c.r * s; a[i * 3 + 1] = c.g * s; a[i * 3 + 2] = c.b * s; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
const box = (w, h, d, x, y, z, ry = 0) => at(new THREE.BoxGeometry(w, h, d), x, y, z, 0, ry);
const frustum = (w0, w1, h, y) => at(new THREE.CylinderGeometry(w1 / Math.SQRT2, w0 / Math.SQRT2, h, 4, 1).rotateY(Math.PI / 4), 0, y + h / 2, 0);

/** 參數曲面 f(u 0..1, v 0..1) -> [x,y,z,shade]；平滑法線、接縫縫合 */
function surface(nu, nv, f, closed = true) {
  const pos = [], col = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); const s = p[3] ?? 1; col.push(s, s, s);
  }
  const w = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * w + i; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  if (closed) {
    const n = g.attributes.normal;
    for (let j = 0; j <= nv; j++) {
      const a = j * w, b = a + nu, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return g.toNonIndexed();
}

/** 沿路徑的漸變管；fold 為衣褶深度 */
function limb(points, radii, fold = 0, nFold = 7, nu = 28, nv = 26) {
  const path = new THREE.CatmullRomCurve3(points), rad = curve(radii.map((r, i) => [i / (radii.length - 1), r]));
  const fr = path.computeFrenetFrames(nv, false);
  return surface(nu, nv, (u, v) => {
    const j = Math.round(v * nv), p = path.getPointAt(v), a = u * Math.PI * 2;
    const w = Math.sin(a * nFold + v * 5) * .6 + Math.sin(a * (nFold + 4) - v * 7) * .4;
    const r = rad(v) + fold * w * rad(v);
    const N = fr.normals[j], B = fr.binormals[j], c = Math.cos(a) * r, s = Math.sin(a) * r;
    return [p.x + N.x * c + B.x * s, p.y + N.y * c + B.y * s, p.z + N.z * c + B.z * s, 1 + fold * w * 1.6];
  });
}

function buildStatue() {
  const copper = [], gold = [], dark = [];
  const add = (g, s = 1) => copper.push(paintKeep(g, s));
  // 已含 color 的曲面保留明暗；其他幾何補上單色
  function paintKeep(g, s) { if (g.attributes.color) { g.deleteAttribute('uv'); return g; } return paint(g, '#ffffff', () => s); }

  // 內袍
  const rx = curve([[0, 6.0], [.12, 5.5], [.4, 4.75], [.6, 4.3], [.74, 4.5], [.87, 4.75], [.95, 3.3], [1, 1.35]]);
  const rz = curve([[0, 5.7], [.12, 5.1], [.4, 4.3], [.6, 3.7], [.74, 3.75], [.87, 3.1], [.95, 2.3], [1, 1.35]]);
  const amp = curve([[0, .62], [.3, .5], [.6, .26], [.8, .16], [.95, .07], [1, 0]]);
  add(surface(200, 80, (u, v) => {
    const a = u * Math.PI * 2, b = a + .12 * Math.sin(v * 7);
    const f = .62 * (1 - 2 * Math.pow(Math.abs(Math.sin(b * 7.5)), .7)) * (u > .999 || u < .001 ? 1 : 1) + .38 * Math.sin(b * 17 + v * 3);
    const knee = gauss(v - .33, .12) * gauss(Math.atan2(Math.sin(a - .35), Math.cos(a - .35)), .42) * 1.25;
    const d = amp(v) * f + knee;
    return [Math.sin(a) * (rx(v) + d), v * 28.4, Math.cos(a) * (rz(v) + d), clamp(.9 + f * .26, .5, 1.12)];
  }));
  // 斜披外袍（himation）：右高左低，斜向衣褶
  add(surface(180, 46, (u, w) => {
    const a = u * Math.PI * 2, lo = .33 + .13 * Math.sin(-a + .4) + .02 * Math.sin(a * 6), hi = .80 + .12 * Math.sin(a + .2), v = mix(lo, hi, w);
    const ph = a * 4 + v * 26, f = .65 * Math.sin(ph) + .35 * Math.sin(a * 9 + v * 15);
    const edge = Math.sin(Math.PI * clamp(w, .02, .98)), d = .18 + .42 * Math.pow(edge, .4) + .24 * f * edge;
    return [Math.sin(a) * (rx(v) + d), v * 28.4 + .25 * Math.sin(a * 5) * (1 - w), Math.cos(a) * (rz(v) + d), clamp(.96 + f * .22, .55, 1.15)];
  }));
  // 肩頭垂下的布幅（左肩）
  add(limb([V(3.0, 26.9, -1.4), V(4.6, 25.8, .6), V(5.5, 22, 1.6), V(5.9, 17.5, 1.5), V(5.7, 12.5, .8)], [1.2, 1.75, 1.6, 1.35, .9], .13, 6));

  // 頸、頭
  add(at(new THREE.CylinderGeometry(1.12, 1.4, 2.8, 28), 0, 28.9, .1), .88);
  const head = [];
  head.push(surface(180, 150, (u, v) => {
    const a = u * Math.PI * 2, t = v * Math.PI, sx = Math.sin(t) * Math.sin(a), sy = -Math.cos(t), sz = Math.sin(t) * Math.cos(a);
    let z = sz * 1.95, x = sx * (1.62 - .22 * clamp(-sy, 0, 1)), y = sy * 2.35, s = 1;
    if (sz > 0) {
      const nose = gauss(sx, .085) * (sy < .2 && sy > -.2 ? mix(.5, .12, (sy + .2) / .4) : sy <= -.2 ? .5 * gauss(sy + .2, .045) : .12 * gauss(sy - .2, .1));
      const ex = Math.abs(sx) - .34, eye = gauss(ex, .15) * gauss(sy - .1, .085), ball = gauss(ex, .085) * gauss(sy - .09, .042), lid = gauss(ex, .12) * gauss(sy - .145 + ex * ex * 2.2, .014), crease = gauss(ex, .1) * gauss(sy - .045 - ex * ex * 1.5, .012);
      const brow = gauss(Math.abs(sx) - .3, .2) * gauss(sy - .24, .05);
      const lip = gauss(sx, .2) * (gauss(sy + .375, .032) + .9 * gauss(sy + .455, .038));
      const chin = gauss(sx, .2) * gauss(sy + .7, .12);
      z += nose - eye * .24 + ball * .17 + lid * .07 + brow * .13 + lip * .085 + chin * .15;
      s = 1 - eye * .4 + ball * .36 - lid * .3 - crease * .3 - gauss(sx, .22) * gauss(sy + .415, .013) * .6 - gauss(Math.abs(sx) - .075, .035) * gauss(sy + .215, .02) * .4;
    }
    return [x, y, z, s];
  }));
  // 頭髮：中分波浪，後方髮髻
  head.push(surface(110, 48, (u, v) => {
    const a = u * Math.PI * 2, t = v * Math.PI, sx = Math.sin(t) * Math.sin(a), sy = -Math.cos(t), sz = Math.sin(t) * Math.cos(a);
    const face = clamp((sz - .12) * 3, 0, 1) * clamp((.62 - sy - Math.abs(sx) * .25) * 5, 0, 1);
    const wv = Math.sin((Math.abs(a > Math.PI ? a - Math.PI * 2 : a)) * 13 + sy * 9) * .085;
    const k = mix(1.15 + wv, .8, face) * (sy < -.45 ? mix(1, .72, clamp((-.45 - sy) * 2.4, 0, 1)) : 1);
    return [sx * 1.68 * k, Math.min(sy * 2.32 * k + .06, 2.12 + .06 * Math.sin(a * 9)), sz * 1.98 * k - .05, .86 + wv * 2.4];
  }));
  head.push(paint(at(new THREE.SphereGeometry(1, 20, 14), 0, -.25, -2.15), '#ffffff', () => .86));
  // 冠冕
  head.push(paint(at(new THREE.CylinderGeometry(2.25, 1.98, 1.05, 48, 1, true), 0, 1.32, -.05, .12), '#ffffff'));
  head.push(paint(at(new THREE.CylinderGeometry(1.5, 2.22, .5, 48), 0, 2.02, -.1, .12), '#ffffff', () => .92));
  head.push(paint(at(new THREE.TorusGeometry(2.02, .13, 8, 48).rotateX(Math.PI / 2), 0, .84, .02, .12), '#ffffff'));
  head.push(paint(at(new THREE.TorusGeometry(2.28, .14, 8, 48).rotateX(Math.PI / 2), 0, 1.86, -.1, .12), '#ffffff'));
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * .45, dir = V(Math.sin(a), .72 * Math.cos(a) + .16, .5 * Math.cos(a) - .1).normalize();
    const L = 3.1 - Math.abs(i - 3) * .07, g = new THREE.ConeGeometry(.3, L, 4).translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir));
    head.push(paint(g.translate(Math.sin(a) * 2.15, 1.75 + Math.cos(a) * .12, Math.cos(a) * 2.1), '#ffffff'));
  }
  const HY = 31.4, hm = new THREE.Matrix4().makeRotationY(-.05).setPosition(0, HY, .25);
  head.forEach(g => copper.push(g.applyMatrix4(hm)));
  for (let i = 0; i < 25; i++) { // 25 扇窗
    const a = (i - 12) * .112;
    dark.push(paint(box(.15, .42, .1, Math.sin(a) * 2.16, 1.34, Math.cos(a) * 2.18, a).applyMatrix4(hm), '#0e2420'));
  }

  // 右臂高舉火炬
  add(limb([V(-2.7, 24.6, -.2), V(-4.5, 26.9, 0), V(-5.5, 30.2, .35), V(-5.75, 33, .6)], [2.5, 2.3, 1.65, 1.25], .12, 6));
  add(limb([V(-5.6, 31.4, .45), V(-5.8, 33.6, .65), V(-5.6, 35.8, .85), V(-5.45, 37.4, .95)], [1.1, 1.02, .8, .62]));
  add(limb([V(-4.3, 26.2, -.5), V(-5.6, 24.6, -.7), V(-5.4, 21.4, -.5), V(-4.8, 17.5, -.2)], [1.6, 1.45, 1.1, .5], .16, 5));
  const tx = -5.4, tz = 1.15;
  add(at(new THREE.SphereGeometry(.78, 18, 14).scale(1, 1.1, .9), tx - .05, 38, tz - .15));
  for (let i = 0; i < 4; i++) add(at(new THREE.TorusGeometry(.6, .19, 8, 18, Math.PI * 1.5).rotateX(Math.PI / 2), tx, 37.55 + i * .36, tz, 0, i * .08));
  const lathe = (pts, n = 32) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
  add(at(lathe([[.05, 35.4], [.28, 35.6], [.36, 37], [.48, 39.2], [.62, 39.6], [.5, 39.9], [.9, 40.5], [1.65, 41], [1.72, 41.25], [.05, 41.26]]), tx, 0, tz));
  add(at(new THREE.TorusGeometry(1.66, .07, 6, 36).rotateX(Math.PI / 2), tx, 41.95, tz));
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; add(at(new THREE.CylinderGeometry(.045, .045, .8, 5), tx + Math.cos(a) * 1.64, 41.58, tz + Math.sin(a) * 1.64)); }
  add(at(lathe([[.5, 41.2], [.6, 41.9], [1.15, 42.4], [1.2, 42.65], [.1, 42.66]]), tx, 0, tz));
  gold.push(surface(48, 30, (u, v) => {
    const a = u * Math.PI * 2 + v * 2.2, r = Math.pow(Math.sin(Math.PI * Math.pow(v * .94 + .05, .62)), .9) * 1.28 * (1 + .17 * Math.sin(u * Math.PI * 10) * Math.min(1, v * 3));
    return [tx + Math.sin(a) * r + .22 * Math.sin(v * 4), 42.5 + v * 3.6, tz + Math.cos(a) * r, 1];
  }));

  // 左臂與石板
  add(limb([V(3.2, 25.6, .1), V(5.0, 24.4, .4), V(5.8, 21.3, 1.1), V(5.9, 19.2, 2.1)], [2.0, 2.0, 1.6, 1.25], .12, 6));
  add(limb([V(5.9, 19.4, 1.8), V(5.6, 18.7, 3.2), V(4.6, 18.6, 4.6), V(3.9, 18.8, 5.3)], [1.15, .95, .72, .6]));
  const T = new THREE.Group(); T.position.set(5.3, 21.9, 4.15); T.rotation.set(-.1, .42, -.24); T.updateMatrix();
  add(new THREE.BoxGeometry(4.1, 7.1, .62).applyMatrix4(T.matrix));
  add(new THREE.BoxGeometry(4.35, .3, .78).translate(0, 3.5, 0).applyMatrix4(T.matrix));
  add(new THREE.BoxGeometry(4.35, .3, .78).translate(0, -3.5, 0).applyMatrix4(T.matrix));
  for (let i = 0; i < 4; i++) add(new THREE.CapsuleGeometry(.2, .95, 4, 8).rotateZ(Math.PI / 2 - .15).translate(-1.85, -2.75 + i * .42, .38).applyMatrix4(T.matrix));

  // 腳、底座、斷鏈
  add(at(new THREE.CapsuleGeometry(.75, 1.6, 6, 14).rotateX(Math.PI / 2), 2.0, .55, 6.0, 0, .12));
  add(at(new THREE.CapsuleGeometry(.75, 1.4, 6, 14).rotateX(Math.PI / 2), -2.6, .55, 5.2, 0, -.15));
  add(frustum(13.6, 13.2, .5, -.5), .85);
  const link = (x, y, z, ry, rx2, s = 1) => add(at(new THREE.TorusGeometry(.46 * s, .14 * s, 8, 18).scale(1.35, 1, 1), x, y, z, rx2, ry), .78);
  [[-4.6, .3, 4.9, .3], [-3.9, .45, 5.6, 1.3], [-3.2, .3, 6.2, .2], [-1.1, .3, 6.2, -.5], [-.3, .42, 5.95, 1], [.5, .3, 6.15, .1], [1.1, .4, 5.6, 1.5]].forEach(([x, y, z, r], i) => link(x, y, z, r, i % 2 ? .2 : 1.45));
  add(at(new THREE.TorusGeometry(.95, .24, 10, 26, Math.PI * 1.45), -2.3, .3, 6.35, Math.PI / 2 - .1, 0, .6), .78);

  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: '#6fb09b', vertexColors: true, roughness: .72, metalness: .12 });
  const flame = new THREE.MeshStandardMaterial({ color: '#f2b233', vertexColors: true, roughness: .28, metalness: .75, emissive: '#ff9a1f', emissiveIntensity: .35 });
  const body = new THREE.Mesh(mergeGeometries(copper), skin); body.castShadow = body.receiveShadow = true;
  const fire = new THREE.Mesh(mergeGeometries(gold), flame); fire.castShadow = true;
  g.add(body, fire, new THREE.Mesh(mergeGeometries(dark), new THREE.MeshBasicMaterial({ vertexColors: true })));
  // 石板刻字
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 440; const x = cv.getContext('2d');
  x.fillStyle = 'rgba(8,38,33,.82)'; x.textAlign = 'center'; x.font = '600 50px Georgia,serif';
  ['JULY', 'IV', 'MDCC', 'LXXVI'].forEach((t, i) => x.fillText(t, 128, 118 + i * 76));
  const tx2 = new THREE.CanvasTexture(cv); tx2.colorSpace = THREE.SRGBColorSpace; tx2.anisotropy = 4;
  const ins = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 6.7).translate(0, 0, .33), new THREE.MeshBasicMaterial({ map: tx2, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  ins.applyMatrix4(T.matrix); g.add(ins);
  g.position.y = SY;
  return { group: g, skin, flame, torch: V(tx, SY + 44.2, tz) };
}

/** 石材：用世界座標畫砌縫 */
function stoneMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vWN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;float h21(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(abs(vWN.y)<.6){float hh=1.5;float r=floor(vW.y/hh);vec2 t=normalize(vec2(-vWN.z,vWN.x)+1e-4);float c=dot(vW.xz,t)/3.+mod(r,2.)*.5;
      float fy=abs(fract(vW.y/hh)-.5)*hh,fx=abs(fract(c)-.5)*3.;float fw=fwidth(vW.y)+.02;
      float line=max(smoothstep(hh*.5-.07-fw,hh*.5-.02,fy),smoothstep(1.43-fw,1.48,fx));
      float fade=clamp(1.-fw*1.6,0.,1.);diffuseColor.rgb*=mix(1.,(.93+.14*h21(vec2(floor(c),r)))*(1.-.3*line),fade);}`);
  };
  return m;
}

function buildBase(scene) {
  const g = [], S = '#b9a88a', D = '#9c8c72', L = '#cdbfa2';
  // Fort Wood 十一角星
  const star = (ro, ri) => { const s = new THREE.Shape(); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? ri : ro; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
  const ext = (s, h, y) => at(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), 0, y, 0);
  g.push(paint(ext(star(47, 35), 8, 0), D), paint(ext(star(47.7, 35.7), .7, 8), L), paint(ext(star(48.6, 36.4), 1.2, 0), '#8b7c65'));
  g.push(paint(frustum(43, 41, 1.4, 8.7), L), paint(frustum(36, 29, 4.2, 10.1), S), paint(frustum(27, 25.5, 3.2, 14.3), D), paint(frustum(24.4, 24, .8, 17.5), L));
  g.push(paint(frustum(21.6, 19.2, 10, 18.3), S), paint(frustum(21, 20.8, .9, 28.3), L));
  g.push(paint(frustum(15.2, 14.4, 9.2, 29.2), '#4c4335'));               // 涼廊暗部
  for (let i = 0; i < 4; i++) { // 四面涼廊柱
    const r = i * Math.PI / 2, put = b => b.rotateY(r);
    [-8.4, 8.4].forEach(x => g.push(paint(put(box(2.6, 9.2, 2.6, x, 33.8, 8.4)), S)));
    [-4.9, -1.65, 1.65, 4.9].forEach(x => g.push(paint(put(box(1.25, 7.4, 1.25, x, 33.2, 8.9)), L)));
    g.push(paint(put(box(16, 1.9, 2.2, 0, 37.6, 8.6)), S), paint(put(box(14.5, 1.1, .5, 0, 29.8, 9.5)), L));
    for (let k = -3; k <= 3; k++) g.push(paint(put(new THREE.CylinderGeometry(.85, .85, .4, 18).rotateX(Math.PI / 2).translate(k * 2.5, 26.4, 9.95)), L)); // 盾飾
    g.push(paint(put(box(3, 5, .6, 0, 20.9, 10.5)), '#3d3529'));
  }
  g.push(paint(frustum(19.6, 19.2, 1, 38.4), L), paint(frustum(17, 16.4, 3, 39.4), S), paint(frustum(19, 20, 1, 42.4), L), paint(frustum(19.4, 19.4, .25, 43.4), D));
  for (let i = 0; i < 4; i++) g.push(paint(box(19.4, 1.3, .5, 0, 44.2, 9.5).rotateY(i * Math.PI / 2), S));
  g.push(paint(frustum(15, 14.2, 2.9, 43.4), S), paint(frustum(14.6, 14.6, .25, 46.25), L));
  const m = new THREE.Mesh(mergeGeometries(g), stoneMaterial()); m.castShadow = m.receiveShadow = true; scene.add(m);
}

const shoreR = a => 1 + .07 * Math.sin(a * 2 + .6) + .04 * Math.sin(a * 3 + 2) + .018 * Math.sin(a * 7);
const shore = (a, k = 1) => [Math.cos(a) * 96 * shoreR(a) * k, Math.sin(a) * 112 * shoreR(a) * k + 14];

function buildIsland(scene) {
  const g = [], top = (k, n = 120) => { const s = new THREE.Shape(); for (let i = 0; i < n; i++) { const [x, z] = shore(i / n * Math.PI * 2, k); s[i ? 'lineTo' : 'moveTo'](x, -z); } s.closePath(); return s; };
  const slab = (k, h, y, c) => g.push(paint(at(new THREE.ExtrudeGeometry(top(k), { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), 0, y, 0), c));
  slab(1.015, 5, -5.6, '#8d8676'); slab(1, 6.2, -6.4, '#b5a88f'); slab(.955, .12, -.2, '#5f8f3f');
  const disc = (r, x, z, y, c, sx = 1) => g.push(paint(at(new THREE.CylinderGeometry(r, r, .1, 56).scale(sx, 1, 1), x, y, z), c));
  disc(54, 0, 0, -.04, '#c2a583'); disc(13, 0, 84, -.03, '#b98c6c');
  g.push(paint(box(11, .1, 50, 0, -.02, 68), '#c2a583'), paint(box(62, .1, 7, -42, -.02, 84, .12), '#c2a583'));
  // 博物館
  g.push(paint(box(26, 5, 15, 50, 2.5, 78, -.5), '#a99f90'), paint(box(28, .8, 17, 50, 5.3, 78, -.5), '#73924f'), paint(box(20, 3, .4, 46.3, 2.3, 85.2, -.5), '#35566a'));
  // 碼頭
  g.push(paint(box(26, 1, 9, -98, -1.4, 92, .12), '#8a6b48'));
  for (let i = 0; i < 6; i++) g.push(paint(at(new THREE.CylinderGeometry(.5, .5, 6, 8), -108 + i * 4.4, -4, 96.5), '#4f3d29'));
  // 旗杆與路燈
  g.push(paint(at(new THREE.CylinderGeometry(.16, .28, 27, 10), 25, 13.5, 88), '#e8ecec'), paint(at(new THREE.SphereGeometry(.5, 10, 8), 25, 27.2, 88), '#e7b23c'));
  const lamps = [];
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, [x, z] = shore(a, .9); if (Math.abs(x) < 8 && z > 0) continue; g.push(paint(at(new THREE.CylinderGeometry(.1, .14, 4.4, 6), x, 2.1, z), '#22333a')); lamps.push(new THREE.SphereGeometry(.42, 8, 6).translate(x, 4.6, z)); }
  const m = new THREE.Mesh(mergeGeometries(g), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); m.receiveShadow = m.castShadow = true; scene.add(m);
  const lampMat = new THREE.MeshBasicMaterial({ color: '#fff3d0' }); scene.add(new THREE.Mesh(mergeGeometries(lamps), lampMat));

  // 樹
  const tr = [];
  [[0, 4.6, 0, 2.9], [1.7, 3.7, .6, 2], [-1.5, 3.9, -.6, 2.1], [.3, 3.6, 1.6, 1.9]].forEach(([x, y, z, r], i) => {
    const ico = new THREE.IcosahedronGeometry(r, 2), p = ico.attributes.position;
    for (let k = 0; k < p.count; k++) { const q = V(p.getX(k), p.getY(k), p.getZ(k)), n = 1 + .09 * Math.sin(q.x * 3.1 + i) * Math.cos(q.y * 3.7) * Math.sin(q.z * 2.9); p.setXYZ(k, q.x * n, q.y * n, q.z * n); }
    ico.computeVertexNormals(); const c = paint(ico.translate(x, y, z), '#ffffff'); const pp = c.attributes.position, cc = c.attributes.color;
    for (let k = 0; k < pp.count; k++) { const s = clamp(.5 + (pp.getY(k) - 2) * .12, .45, 1.05); cc.setXYZ(k, s, s, s); } tr.push(c);
  });
  tr.push(paint(at(new THREE.CylinderGeometry(.3, .45, 3.4, 7), 0, 1.5, 0), '#5d4630'));
  const spots = [];
  for (let t = 0; t < 900 && spots.length < 96; t++) {
    const a = rnd() * Math.PI * 2, k = .62 + rnd() * .3, [x, z] = shore(a, k);
    if (Math.hypot(x, z) < 57 || (Math.abs(x) < 13 && z > 0) || Math.hypot(x, z - 84) < 17 || Math.hypot(x - 50, z - 78) < 20 || (x < 0 && Math.abs(z - 86) < 9) || Math.hypot(x - 25, z - 88) < 8) continue;
    if (spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 5.2)) continue; spots.push([x, z]);
  }
  const trees = new THREE.InstancedMesh(mergeGeometries(tr), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), spots.length);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion();
  spots.forEach(([x, z], i) => { const s = .8 + rnd() * .55; trees.setMatrixAt(i, mtx.compose(V(x, -.1, z), q.setFromAxisAngle(V(0, 1, 0), rnd() * 6), V(s, s * (.9 + rnd() * .25), s))); trees.setColorAt(i, C(['#3f7a35', '#4d8a3c', '#356b34', '#5d9444'][i % 4])); });
  trees.castShadow = trees.receiveShadow = true; scene.add(trees);

  // 遊客
  const N = 84, bodyG = mergeGeometries([paint(new THREE.CapsuleGeometry(.34, .75, 4, 8).translate(0, 1.15, 0), '#ffffff'), paint(box(.46, .7, .3, 0, .35, 0), '#39424e')]);
  const body = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), N);
  const headI = new THREE.InstancedMesh(new THREE.SphereGeometry(.3, 10, 8).translate(0, 2.12, 0), new THREE.MeshStandardMaterial({ roughness: .8 }), N), people = [];
  for (let i = 0; i < N; i++) {
    let x, z; if (i < 52) { x = (rnd() - .5) * 24; z = 56 + rnd() * 38; } else if (i < 72) { const a = rnd() * 6.28; x = Math.cos(a) * (49.5 + rnd() * 3); z = Math.sin(a) * (49.5 + rnd() * 3); } else { x = -20 - rnd() * 60; z = 82 + rnd() * 4 - x * .02; }
    people.push({ x, z, r: i < 52 ? Math.PI + (rnd() - .5) * .8 : rnd() * 6.28, p: rnd() * 6.28, s: .88 + rnd() * .22 });
    body.setColorAt(i, C(['#d8452f', '#f2b23a', '#2f7f9e', '#3f9a6a', '#e9e4d8', '#7b4f9a', '#e07b39'][i % 7])); headI.setColorAt(i, C(['#f0c9a4', '#c98f63', '#8a5a3a', '#e3b48c'][i % 4]));
  }
  const place = (t, joy) => { people.forEach((p, i) => { const y = joy ? Math.abs(Math.sin(t * 7 + p.p)) * .9 * joy : 0; mtx.compose(V(p.x, y, p.z), q.setFromAxisAngle(V(0, 1, 0), p.r), V(p.s, p.s, p.s)); body.setMatrixAt(i, mtx); headI.setMatrixAt(i, mtx); }); body.instanceMatrix.needsUpdate = headI.instanceMatrix.needsUpdate = true; };
  place(0, 0); body.castShadow = true; body.frustumCulled = headI.frustumCulled = false; scene.add(body, headI);
  return { place, lampMat };
}

function buildFerry() {
  const s = new THREE.Shape(); s.moveTo(-5, -16); s.lineTo(5, -16); s.lineTo(5, 8); s.quadraticCurveTo(4.4, 15, 0, 19); s.quadraticCurveTo(-4.4, 15, -5, 8); s.closePath();
  const hull = h => new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(Math.PI / 2).rotateY(Math.PI);
  const g = [paint(at(hull(3.6), 0, 2.4, 0), '#143a4e'), paint(at(hull(.4).scale(1.04, 1, 1.02), 0, 2.8, 0), '#f2b33d')];
  [[8.8, 25, 3], [8.2, 21, 5.8], [7.2, 14, 8.6]].forEach(([w, l, y], i) => {
    g.push(paint(box(w, 2.5, l, 0, y + 1.3, -i * 1.2 + 1), '#f3f1ea'), paint(box(w + .9, .28, l + 1, 0, y + 2.68, -i * 1.2 + 1), '#dfe5e3'));
    for (let k = 0; k < Math.floor(l / 2); k++) g.push(paint(box(w + .08, 1, 1.15, 0, y + 1.6, -i * 1.2 + 1 - l / 2 + 1.3 + k * 2), '#1d3b4b'));
  });
  g.push(paint(at(new THREE.CylinderGeometry(1.1, 1.3, 3.4, 18), 0, 13, 1), '#c8402c'), paint(at(new THREE.CylinderGeometry(1.14, 1.12, .9, 18), 0, 14.6, 1), '#1b1b1b'), paint(at(new THREE.CylinderGeometry(.08, .1, 7, 6), 0, 14.5, -7), '#333'));
  for (let i = 0; i < 16; i++) { const x = (i % 4 - 1.5) * 1.6, z = 4 + Math.floor(i / 4) * 1.4; g.push(paint(at(new THREE.CapsuleGeometry(.32, .8, 3, 7), x, 9.5 + (z > 5.5 ? 0 : 2.6) - (z > 8 ? 0 : 0), z), ['#d8452f', '#f2b23a', '#2f7f9e', '#e9e4d8'][i % 4]), paint(at(new THREE.SphereGeometry(.3, 8, 6), x, 10.5 + (z > 5.5 ? 0 : 2.6), z), '#d9a67c')); }
  const m = new THREE.Mesh(mergeGeometries(g), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 })); const G = new THREE.Group(); G.add(m); return G;
}

function buildSkyline(scene, glow) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: false });
  mat.onBeforeCompile = s => {
    s.uniforms.uGlow = glow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wp4=vec4(position,1.);\n#ifdef USE_INSTANCING\nwp4=instanceMatrix*wp4;\n#endif\nvP=wp4.xyz;vN2=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;varying vec3 vP;varying vec3 vN2;float hh(vec2 p){return fract(sin(dot(p,vec2(27.16,61.7)))*4375.5);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
      float wl=0.;if(abs(vN2.y)<.5){vec2 c=vec2((abs(vN2.x)>.5?vP.z:vP.x)/4.2,vP.y/5.2);vec2 f=fract(c);float w=step(.22,f.x)*step(f.x,.78)*step(.25,f.y)*step(f.y,.8);
      diffuseColor.rgb*=mix(1.,.62,w*(1.-uGlow));wl=w*step(.48,hh(floor(c)));}`)
      .replace('#include <opaque_fragment>', 'outgoingLight+=vec3(1.,.78,.42)*wl*uGlow*.95;\n#include <opaque_fragment>');
  };
  const N = 230, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), mat, N), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < N; i++) {
    const x = (rnd() - .5) * 1500, d = gauss(x - 130, 190) + .55 * gauss(x + 330, 110), z = -640 - rnd() * 230, h = 26 + rnd() * 48 + d * (60 + rnd() * 125);
    m.setMatrixAt(i, M.compose(V(x, WATER, z), q.identity(), V(22 + rnd() * 26, h, 22 + rnd() * 20)));
    m.setColorAt(i, C(['#8fa0ab', '#a59a8c', '#7d8c99', '#b7aa97', '#94887c', '#9fb0b8'][i % 6]));
  }
  m.frustumCulled = false; scene.add(m);
  // One World Trade Center
  const t = new THREE.Mesh(mergeGeometries([paint(new THREE.CylinderGeometry(19, 31, 265, 8).translate(0, 132, 0), '#86a6b8'), paint(new THREE.CylinderGeometry(.6, 2.4, 72, 8).translate(0, 301, 0), '#c5d2d8')]), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  t.position.set(118, WATER, -690); scene.add(t);
  const land = new THREE.Mesh(new THREE.BoxGeometry(1900, 7, 330), new THREE.MeshLambertMaterial({ color: '#5f7264' })); land.position.set(0, WATER, -800); scene.add(land);
  const ellis = new THREE.Mesh(mergeGeometries([paint(new THREE.BoxGeometry(120, 5, 60), '#6f8a55'), paint(box(60, 14, 22, 0, 9, 0), '#a2573f'), ...[-26, 26].map(x => paint(at(new THREE.CylinderGeometry(2.5, 4, 12, 8), x, 21, 8), '#6d9b8b'))]), new THREE.MeshLambertMaterial({ vertexColors: true })); ellis.position.set(-310, WATER, -330); scene.add(ellis);
}

const PRESETS = {
  morning: { top: '#5f93c4', bot: '#ffd9b0', sun: '#ffd0a0', si: 2.5, pos: [-120, 60, 120], hs: '#bcd6ee', hg: '#6f7a5c', hi: 1.15, deep: '#12476a', lite: '#7fb3c4', glow: .08, star: 0, exp: 1.0 },
  noon: { top: '#1f6fbe', bot: '#bfe0f2', sun: '#fff4df', si: 3.1, pos: [-90, 150, 120], hs: '#cfe6f7', hg: '#7c8a62', hi: 1.2, deep: '#0b4a78', lite: '#5fa9c9', glow: 0, star: 0, exp: 1.0 },
  dusk: { top: '#33406f', bot: '#ff9a5c', sun: '#ff9a52', si: 2.6, pos: [140, 48, 90], hs: '#b79bbb', hg: '#5c5347', hi: .95, deep: '#1b2f54', lite: '#d98a63', glow: .55, star: .15, exp: 1.0 },
  night: { top: '#050d22', bot: '#1d3358', sun: '#9fbce8', si: .95, pos: [-100, 130, 110], hs: '#6f8fc0', hg: '#26313a', hi: .75, deep: '#04142a', lite: '#21436c', glow: 1, star: 1, exp: 1.08 },
  rain: { top: '#5d6b77', bot: '#a9b3b8', sun: '#dfe6ea', si: 1.0, pos: [-60, 150, 120], hs: '#c3ced6', hg: '#69705f', hi: 1.5, deep: '#23465a', lite: '#7c97a3', glow: .12, star: 0, exp: .98 },
};

export const VIEWS = {
  intro: [[-74, 42, 262], [0, 64, 0]], overview: [[-70, 40, 224], [0, 42, 0]], hero: [[-50, 9, 146], [0, 50, 0]], ferry: [[-88, 24, 318], [-22, 30, 100]],
  plaza: [[-9, 4.5, 112], [0, 46, 0]], base: [[52, 34, 84], [0, 27, 0]], upper: [[7, 76, 68], [0, 77, 1]],
  figure: [[-20, 62, 66], [0, 67, 0]], torch: [[-19, 86, 29], [-5.2, 88.2, 1]], tablet: [[13.5, 70, 24], [5, 68.6, 3.6]],
  crown: [[5.5, 80, 20], [0, 79.8, .5]], robe: [[-13, 60, 43], [0, 60, 0]], chains: [[-7.5, 52.5, 22], [-.6, 48.2, 4.5]],
  air: [[-120, 190, 190], [0, 14, 12]], skyline: [[-52, 58, 118], [26, 60, -60]],
};

export const ANCHORS = {
  torch: [-5.4, SY + 44, 1.2], crown: [0, SY + 33.6, 2.4], tablet: [5.6, SY + 22, 4.9], robe: [-1.6, SY + 12, 4.8], chains: [-1.5, SY + .6, 6.6], base: [0, 25, 10.6],
};

export function createScene(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, 9 / 16, 1, 3200);
  scene.fog = new THREE.Fog('#bfe0f2', 320, 1500);
  if (location.hostname === 'localhost') window.__three = { scene, cam };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const st = buildStatue(); scene.add(st.group); buildBase(scene);
  const isle = buildIsland(scene), glow = { value: 0 }; buildSkyline(scene, glow);
  const ferry = buildFerry(); scene.add(ferry);

  const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 125, bottom: -90, near: 10, far: 520 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .35;
  const hemi = new THREE.HemisphereLight('#fff', '#777', 1), torchL = new THREE.PointLight('#ffb045', 0, 60, 1.4), up1 = new THREE.SpotLight('#dfffee', 0, 160, .55, .7, .6), up2 = up1.clone();
  torchL.position.copy(st.torch); up1.position.set(-38, 6, 62); up2.position.set(40, 6, 58); up1.target.position.set(0, 68, 0); up2.target.position.set(0, 62, 0);
  scene.add(sun, hemi, torchL, up1, up2, up1.target, up2.target);

  // 天空
  const skyU = { top: { value: C('#1f6fbe') }, bot: { value: C('#bfe0f2') }, sd: { value: V(0, 1, 0) }, sc: { value: C('#fff') }, star: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 top,bot,sd,sc;uniform float star;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,45.1)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=clamp(n.y,0.,1.);vec3 c=mix(bot,top,pow(smoothstep(0.,.55,y),.7));float s=max(dot(n,normalize(sd)),0.);c+=sc*(pow(s,700.)*.9+pow(s,14.)*.16);
    vec3 q=n*210.,g=floor(q);float hs=h(g);c+=star*step(.9962,hs)*smoothstep(.34,.0,length(fract(q)-.5))*smoothstep(.05,.3,y)*(.5+fract(hs*9173.));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
  })); scene.add(sky);

  // 海面
  const waU = { t: { value: 0 }, deep: { value: C('#0b4a78') }, lite: { value: C('#5fa9c9') }, bot: skyU.bot, sd: skyU.sd, sc: skyU.sc, rain: { value: 0 } };
  const water = new THREE.Mesh(new THREE.CircleGeometry(2500, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: waU, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `uniform float t;uniform vec3 deep,lite,bot,sd,sc;varying vec3 w;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float wv(vec2 p){return n(p*.055+vec2(t*.10,t*.06))*1.6+n(p*.15-vec2(t*.22,t*.1))*.75+n(p*.42+vec2(t*.3,-t*.35))*.3;}
    void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec2 p=w.xz;float e=.6+D*.004;float a=wv(p),k=1./(1.+D*.0035);
    vec3 N=normalize(vec3((a-wv(p+vec2(e,0.)))/e*k*1.5,1.,(a-wv(p+vec2(0.,e)))/e*k*1.5));
    float F=pow(1.-max(dot(N,v),0.),4.);vec3 c=mix(deep,lite,clamp(a*.22*k+F*.55,0.,1.));c=mix(c,bot,F*.45);
    vec3 H=normalize(v+normalize(sd));c+=sc*pow(max(dot(N,H),0.),240.)*1.1;c+=vec3(.5)*smoothstep(2.18,2.5,a)*k*.35;
    float q=length((p-vec2(0.,14.))/vec2(96.,112.));c+=vec3(.32)*smoothstep(1.17,1.06,q+(.02*sin(t*.9+atan(p.y,p.x)*9.)));
    c=mix(c,bot,smoothstep(420.,1700.,D));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
  })); water.position.y = WATER; scene.add(water);

  // 雲
  const cg = []; for (let i = 0; i < 9; i++) { const X = (rnd() - .5) * 1100, Y = 250 + rnd() * 190, Z = -520 - rnd() * 260; for (let k = 0; k < 6; k++) cg.push(paint(new THREE.SphereGeometry(13 + rnd() * 13, 20, 14).scale(1.7, .5, 1).translate(X + (k - 2.5) * 19, Y + rnd() * 9, Z + rnd() * 18), '#ffffff')); }
  const cloudM = new THREE.MeshLambertMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .5, transparent: true, opacity: .9, fog: false }), clouds = new THREE.Mesh(mergeGeometries(cg), cloudM); scene.add(clouds);

  // 旗幟
  const flagTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const us = new THREE.Mesh(new THREE.PlaneGeometry(13, 7.2, 24, 8).translate(6.5, 0, 0), new THREE.MeshLambertMaterial({ side: 2, map: flagTex(390, 216, x => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#fff' : '#b22234'; x.fillRect(0, i * 216 / 13, 390, 17); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, 156, 116); x.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { x.beginPath(); x.arc(14 + c * 26 + (r % 2 ? 13 : 0), 11 + r * 11.8, 3.2, 0, 7); x.fill(); } }) })); us.position.set(25.2, 22.6, 88); scene.add(us);
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(24, 34, 24, 34), new THREE.MeshLambertMaterial({ side: 2, transparent: true, map: flagTex(300, 400, x => ['#1d3f8f', '#f6f4ee', '#d5303a'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * 100, 0, 100, 400); })) })); fr.visible = false; scene.add(fr);
  const p0 = us.geometry.attributes.position.array.slice(), f0 = fr.geometry.attributes.position.array.slice();

  // 雨與彩帶
  const RN = 1400, rp = new Float32Array(RN * 6); for (let i = 0; i < RN; i++) { const x = (Math.random() - .5) * 170, y = Math.random() * 130, z = (Math.random() - .5) * 220 + 50; rp.set([x, y, z, x + .25, y - 2.6, z], i * 6); }
  const rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rp, 3)), new THREE.LineBasicMaterial({ color: '#dbe7ee', transparent: true, opacity: 0 })); rain.visible = false; rain.frustumCulled = false; scene.add(rain);
  const CN = 260, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.9, .55), new THREE.MeshBasicMaterial({ side: 2 }), CN), cs = []; for (let i = 0; i < CN; i++) { conf.setColorAt(i, C(['#1d3f8f', '#f6f4ee', '#d5303a', '#f2b33d'][i % 4])); cs.push([(Math.random() - .5) * 70, Math.random() * 60, 25 + Math.random() * 70, Math.random() * 6]); } conf.visible = false; conf.frustumCulled = false; scene.add(conf);

  // 量高尺
  const ruler = new THREE.Group(), rm = new THREE.MeshBasicMaterial({ color: '#f2b33d', depthTest: false, transparent: true });
  const bar = (x, y0, y1) => { const z = 4; ruler.add(new THREE.Mesh(box(.35, y1 - y0, .35, x, (y0 + y1) / 2, z), rm), new THREE.Mesh(box(4, .4, .4, x, y0, z), rm), new THREE.Mesh(box(4, .4, .4, x, y1, z), rm)); }; bar(15, SY, 93); bar(-25, 0, 93); ruler.visible = false; ruler.renderOrder = 9; scene.add(ruler);

  // 鏡頭
  const ctl = new OrbitControls(cam, canvas); Object.assign(ctl, { enableDamping: true, dampingFactor: .08, enablePan: false, minDistance: 12, maxDistance: 330, maxPolarAngle: 1.66, minPolarAngle: .25, rotateSpeed: .55, zoomSpeed: .8 });
  let tween = null, W = 1, H = 1, inset = 0, insetNow = 0, insetX = 0, insetXNow = 0, current = 'overview';
  const portraitPull = () => clamp((9 / 16) / ((W - Math.max(0, insetX)) / H), W > H ? .82 : .95, 1.28);
  function flyTo(name, ms = 1900) {
    const v = VIEWS[name]; if (!v) return; if (sail) { sail = null; fp = .838; } current = name; const t = V(...v[1]), p = V(...v[0]).sub(t).multiplyScalar(portraitPull()).add(t); if (p.y < 1.5) p.y = 1.5;
    if (reduced || !ms) { tween = null; cam.position.copy(p); ctl.target.copy(t); ctl.update(); return; }
    const s0 = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), s1 = new THREE.Spherical().setFromVector3(p.clone().sub(t));
    let d = s1.theta - s0.theta; d = Math.atan2(Math.sin(d), Math.cos(d)); tween = { k: 0, ms, s0, s1, d, t0: ctl.target.clone(), t1: t }; ctl.enabled = false;
  }
  canvas.addEventListener('pointerdown', () => { if (sail) sail.free = true; if (tween && tween.k > .15) { tween = null; ctl.enabled = true; } });
  canvas.addEventListener('wheel', () => { tween = null; ctl.enabled = true; }, { passive: true });

  // 時段
  const live = {}; const COLORS = ['top', 'bot', 'sun', 'hs', 'hg', 'deep', 'lite'], NUMS = ['si', 'hi', 'glow', 'star', 'exp'];
  const load = k => { const p = PRESETS[k], o = { pos: V(...p.pos) }; COLORS.forEach(c => o[c] = C(p[c])); NUMS.forEach(n => o[n] = p[n]); return o; };
  Object.assign(live, load('noon')); let from = null, to = null, tk = 1, time = 'noon', torchOn = true, torchV = 1;
  function apply() {
    skyU.top.value.copy(live.top); skyU.bot.value.copy(live.bot); skyU.sd.value.copy(live.pos).normalize(); skyU.sc.value.copy(live.sun).multiplyScalar(clamp(live.si / 2.5, .25, 1)); skyU.star.value = live.star;
    waU.deep.value.copy(live.deep); waU.lite.value.copy(live.lite); sun.color.copy(live.sun); sun.intensity = live.si; sun.position.copy(live.pos).multiplyScalar(1.25); hemi.color.copy(live.hs); hemi.groundColor.copy(live.hg); hemi.intensity = live.hi;
    scene.fog.color.copy(live.bot); glow.value = live.glow; R.toneMappingExposure = live.exp; up1.intensity = up2.intensity = live.glow * 52; isle.lampMat.color.set('#cfd6d2').lerp(C('#ffe3a0').multiplyScalar(1.6), live.glow); cloudM.color.copy(live.bot).lerp(C('#fff'), .55 * clamp(live.si / 2.5, 0, 1)); cloudM.emissive.copy(cloudM.color); cloudM.emissiveIntensity = mix(.55, .12, live.star); cloudM.opacity = mix(.95, .4, live.star);
  }
  function setTime(k, keep) { if (!keep) time = k; from = { ...live, pos: live.pos.clone() }; COLORS.forEach(c => from[c] = live[c].clone()); to = load(k); tk = reduced ? .999 : 0; }
  const PAT = [[0, '#8f4a2a'], [.22, '#7a4a33'], [.5, '#6a6a55'], [.75, '#62967f'], [1, '#74b7a1']];
  function setYear(t) { let i = 1; while (PAT[i][0] < t) i++; const [a, ca] = PAT[i - 1], [b, cb] = PAT[i]; st.skin.color.copy(C(ca).lerp(C(cb), (t - a) / (b - a))); st.skin.metalness = mix(.55, .1, Math.min(1, t * 1.4)); st.skin.roughness = mix(.42, .74, Math.min(1, t * 1.4)); }
  setYear(1); apply();

  // 渡輪航線
  const route = new THREE.CatmullRomCurve3([V(190, 0, -190), V(215, 0, 60), V(150, 0, 190), V(40, 0, 212), V(-40, 0, 208), V(-96, 0, 150), V(-116, 0, 104)]); let fp = .838, sail = null;
  function unveil(done) { if (show) endShow(); show = { t: 0, done }; setTime('rain', true); fr.visible = rain.visible = true; }
  let show = null; function endShow() { const d = show?.done; show = null; fr.visible = rain.visible = conf.visible = false; isle.place(0, 0); setTime(time); d && d(); }

  const tmp = V(0, 0, 0), cbs = []; let last = performance.now(), T = 0, shade = 0, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  // 自動調整：幀率偏低就降解析度；抽屜打開且鏡頭靜止時降頻，把效能讓給介面
  let ratio = Math.min(devicePixelRatio || 1, 2), calm = false, slow = 0, seen = 0, prev = 0;
  function frame(now) {
    const gap = now - prev; if (calm && !tween && !to && Math.abs(insetNow - inset) < 1 && Math.abs(insetXNow - insetX) < 1 && gap < 60) return; prev = now;
    if (!calm && gap < 400) { slow += gap; if (++seen === 45) { if (slow / seen > 27 && ratio > 1) { ratio = Math.max(1, ratio * .8); R.setPixelRatio(ratio); } seen = slow = 0; } }
    const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; waU.t.value = reduced ? 3 : T;
    if (tween) { tween.k = Math.min(1, tween.k + dt * 1000 / tween.ms); const k = ease(tween.k), s = new THREE.Spherical(Math.exp(mix(Math.log(tween.s0.radius), Math.log(tween.s1.radius), k)), mix(tween.s0.phi, tween.s1.phi, k), tween.s0.theta + tween.d * k); ctl.target.lerpVectors(tween.t0, tween.t1, k); cam.position.setFromSpherical(s).add(ctl.target); cam.lookAt(ctl.target); if (tween.k >= 1) { tween = null; ctl.enabled = true; } }
    else ctl.update();
    if (cam.position.y < .8) { cam.position.y = .8; cam.lookAt(ctl.target); }
    if (Math.abs(insetNow - inset) > .3 || Math.abs(insetXNow - insetX) > .3) { const k = reduced ? 1 : Math.min(1, dt * 7); insetNow += (inset - insetNow) * k; insetXNow += (insetX - insetXNow) * k; cam.setViewOffset(W, H, insetXNow / 2, insetNow / 2, W, H); }
    if (to) { tk = Math.min(1, tk + dt / 1.6); const k = ease(tk); COLORS.forEach(c => live[c].lerpColors(from[c], to[c], k)); NUMS.forEach(n => live[n] = mix(from[n], to[n], k)); live.pos.lerpVectors(from.pos, to.pos, k); apply(); if ((shade += dt) > .12 || tk >= 1) { R.shadowMap.needsUpdate = true; shade = 0; } if (tk >= 1) to = null; }
    torchV += ((torchOn ? 1 : 0) - torchV) * Math.min(1, dt * 5); const fl = torchV * (reduced ? 1 : .88 + .12 * Math.sin(T * 9) * Math.sin(T * 5.3)); torchL.intensity = fl * (40 + live.glow * 420); st.flame.emissiveIntensity = fl * (.3 + live.glow * 1.7);
    if (!reduced) {
      clouds.position.x = Math.sin(T * .01) * 60;
      const a = us.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = p0[i * 3]; a.array[i * 3 + 2] = Math.sin(x * .75 - T * 4.2) * .075 * x; a.array[i * 3 + 1] = p0[i * 3 + 1] - x * x * .006 + Math.sin(x * .5 - T * 3) * .02 * x; } a.needsUpdate = true; us.geometry.computeVertexNormals();
    }
    if (sail) { sail.t = Math.min(1, sail.t + dt / 13); fp = 1 - Math.pow(1 - sail.t, 1.7); if (sail.t >= 1) { const d = sail.done; sail = null; d && d(); } }
    { const p = route.getPointAt(clamp(fp, 0, .999)), d = route.getTangentAt(clamp(fp, 0, .999)); ferry.position.set(p.x, WATER + 1.1 + (reduced ? 0 : Math.sin(T * .9) * .22), p.z); ferry.rotation.set(0, Math.atan2(d.x, d.z) + Math.PI * 0, reduced ? 0 : Math.sin(T * .7) * .012); if (sail && !sail.free) { const L = Math.hypot(p.x, p.z), o = 1 + 74 / L, k = Math.min(1, dt * 10); cam.position.lerp(tmp.set(p.x * o, 21, p.z * o), k); ctl.target.lerp(tmp.set(p.x * .62, 26, p.z * .62), k); cam.lookAt(ctl.target); } }
    if (show) {
      show.t += dt; const t = show.t, drop = clamp((t - 3.2) / 2.4, 0, 1), d2 = drop * drop, a = fr.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) { const x = f0[i * 3], y = f0[i * 3 + 1], u = x / 12; a.array[i * 3] = x * (1 - d2 * .25); a.array[i * 3 + 1] = y * (1 - d2 * .55); a.array[i * 3 + 2] = -u * u * 6 + Math.sin(x * .7 + T * 2.2) * .55 + Math.sin(y * .5 - T * 3 + x * .3) * (.4 + d2 * 2.4) + d2 * (17 - y) * .25; } a.needsUpdate = true; fr.geometry.computeVertexNormals();
      fr.position.set(d2 * 3, SY + 21 - d2 * 62, 9 + drop * 18); fr.material.opacity = 1 - clamp((drop - .85) / .15, 0, 1);
      const k = clamp(Math.min(t, 12 - t), 0, 1); rain.material.opacity = k * .5; const r = rain.geometry.attributes.position; for (let i = 0; i < RN; i++) { let y = r.array[i * 6 + 1] - dt * 78; if (y < 0) y += 130; r.array[i * 6 + 1] = y; r.array[i * 6 + 4] = y - 2.6; } r.needsUpdate = true;
      const joy = clamp(t - 4, 0, 1) * clamp(12 - t, 0, 1); isle.place(T, reduced ? 0 : joy); conf.visible = t > 4.2; if (conf.visible) { cs.forEach((c, i) => { c[1] -= dt * 6; if (c[1] < 0) c[1] += 60; conf.setMatrixAt(i, M4.compose(tmp.set(c[0] + Math.sin(T + c[3]) * 2, c[1], c[2]), Q.setFromEuler(E.set(T * 2 + c[3], T + c[3], 0)), V(joy, joy, joy))); }); conf.instanceMatrix.needsUpdate = true; }
      if (t > 12) endShow();
    }
    R.render(scene, cam); cbs.forEach(f => f());
  }
  flyTo('intro', 0); R.setAnimationLoop(frame); R.shadowMap.needsUpdate = true;

  return {
    flyTo, setTime, setYear, unveil, isShow: () => !!show, stopShow: () => show && endShow(),
    sail(done) { tween = null; ctl.enabled = true; fp = 0; const p = route.getPointAt(0); cam.position.set(p.x * 1.3, 24, p.z * 1.3); ctl.target.set(p.x * .62, 26, p.z * .62); sail = { t: 0, done }; }, stopSail() { sail = null; fp = .838; },
    torch(v) { torchOn = v ?? !torchOn; return torchOn; }, measure(v) { ruler.visible = v ?? !ruler.visible; return ruler.visible; },
    /** 被教材遮住的範圍（px）：下方、右側。鏡頭會把主體移到剩下的畫面中央 */ setInset(bottom, right = 0) { inset = bottom; insetX = right; }, sailing: () => !!sail, setCalm(v) { calm = v; }, draw: () => R.render(scene, cam), info: () => ({ ratio, calls: R.info.render.calls, tris: R.info.render.triangles }), onFrame: f => cbs.push(f), time: () => time, view: () => current, moving: () => !!tween,
    resize(w, h) { W = w; H = h; R.setPixelRatio(ratio); R.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, insetXNow / 2, insetNow / 2, w, h); cam.updateProjectionMatrix(); },
    project(a) { tmp.set(a[0], a[1], a[2]); const front = cam.position.z > a[2] - 4; tmp.project(cam); return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, ok: tmp.z < 1 && front }; },
  };
}
