// Planetenoberflächen aus Rauschen, ohne Bilddateien. Waagerecht nahtlos.
import * as THREE from 'three';

const hash = (x, y, s) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const lerp = (a, b, t) => a + (b - a) * t;
function vnoise(x, y, px, s) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const g = (i, j) => hash(((i % px) + px) % px, j, s);
  return lerp(lerp(g(x0, y0), g(x0 + 1, y0), u), lerp(g(x0, y0 + 1), g(x0 + 1, y0 + 1), u), v);
}
export function fbm(x, y, px, s, oct = 4) {
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) { sum += a * vnoise(x * f, y * f, px * f, s + i * 17); norm += a; a *= 0.5; f *= 2; }
  return sum / norm;
}
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function paint(fn, W = 512, H = 256, alpha = false) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const r = fn(i / W, j / H);
    const k = (j * W + i) * 4;
    img.data[k] = r[0]; img.data[k + 1] = r[1]; img.data[k + 2] = r[2]; img.data[k + 3] = r[3] ?? 255;
  }
  ctx.putImageData(img, 0, 0);
  return { c, ctx };
}
function craters(ctx, W, H, n, seed) {
  for (let i = 0; i < n; i++) {
    const x = hash(i, 1, seed) * W, y = (0.12 + hash(i, 2, seed) * 0.76) * H, r = 2 + Math.pow(hash(i, 3, seed), 3) * 22;
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(0.8, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0.16)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
}
const tex = canvas => {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = THREE.RepeatWrapping;
  return t;
};

const MAKERS = {
  sun: () => tex(paint((u, v) => {
    const n = fbm(u * 10, v * 5, 10, 2, 5), m = fbm(u * 30, v * 15, 30, 9, 3);
    return mix([230, 90, 10], [255, 235, 140], Math.min(1, Math.pow(n * 1.25, 2.2) + m * 0.25));
  }).c),
  mercury: () => { const p = paint((u, v) => { const n = fbm(u * 8, v * 4, 8, 4, 5); return mix([90, 86, 82], [172, 164, 154], n); }); craters(p.ctx, 512, 256, 90, 5); return tex(p.c); },
  moon: () => { const p = paint((u, v) => { const n = fbm(u * 6, v * 3, 6, 6, 5); return mix([105, 105, 108], [190, 188, 184], n); }); craters(p.ctx, 512, 256, 110, 7); return tex(p.c); },
  venus: () => tex(paint((u, v) => {
    const w = fbm(u * 4, v * 3, 4, 11, 3);
    const n = fbm(u * 6 + w * 2, v * 5 + w * 2, 6, 12, 4);
    return mix([205, 160, 90], [245, 222, 170], n);
  }).c),
  earth: () => tex(paint((u, v) => {
    const h = fbm(u * 6, v * 3.2, 6, 3, 5), lat = Math.abs(v - 0.5) * 2;
    const ice = smooth(0.84, 0.93, lat + (fbm(u * 20, v * 10, 20, 8, 2) - 0.5) * 0.12);
    let c;
    if (h < 0.5) c = mix([8, 34, 100], [30, 96, 170], smooth(0.3, 0.5, h));
    else {
      const t = smooth(0.5, 0.72, h);
      c = mix([62, 124, 56], [150, 128, 78], t);
      c = mix(c, [226, 220, 212], smooth(0.7, 0.8, h));
      if (lat < 0.35 && h < 0.58) c = mix(c, [190, 170, 100], 0.5 * (1 - lat / 0.35));
    }
    return mix(c, [245, 248, 250], ice);
  }).c),
  clouds: () => { const t = tex(paint((u, v) => {
    const n = fbm(u * 7, v * 5, 7, 21, 5), a = smooth(0.52, 0.74, n);
    return [255, 255, 255, Math.round(a * 235)];
  }, 512, 256).c); return t; },
  mars: () => tex(paint((u, v) => {
    const n = fbm(u * 7, v * 3.5, 7, 31, 5), lat = Math.abs(v - 0.5) * 2;
    let c = mix([196, 98, 52], [226, 150, 96], fbm(u * 14, v * 7, 14, 32, 3));
    c = mix(c, [105, 52, 36], smooth(0.5, 0.7, n) * 0.75);
    return mix(c, [245, 245, 248], smooth(0.9, 0.96, lat));
  }).c),
  jupiter: () => { const p = paint((u, v) => {
    const warp = (fbm(u * 5, v * 10, 5, 41, 4) - 0.5) * 0.09;
    const s = Math.sin((v + warp) * Math.PI * 11);
    let c = mix([160, 100, 64], [232, 214, 184], smooth(-0.6, 0.6, s));
    c = mix(c, [190, 150, 110], fbm(u * 30, v * 60, 30, 42, 2) * 0.35);
    const d = Math.pow((u - 0.7) / 0.075, 2) + Math.pow((v - 0.63) / 0.045, 2);
    return d < 1.6 ? mix(c, [190, 78, 48], 1 - smooth(0.5, 1.6, d)) : c;
  }); return tex(p.c); },
  saturn: () => tex(paint((u, v) => {
    const warp = (fbm(u * 4, v * 10, 4, 51, 3) - 0.5) * 0.05;
    const s = Math.sin((v + warp) * Math.PI * 15);
    return mix([186, 158, 108], [232, 214, 168], smooth(-0.7, 0.7, s) * 0.8 + fbm(u * 20, v * 40, 20, 52, 2) * 0.2);
  }).c),
  uranus: () => tex(paint((u, v) => mix([120, 196, 208], [176, 230, 236], smooth(-1, 1, Math.sin(v * Math.PI * 7)) * 0.4 + fbm(u * 6, v * 8, 6, 61, 2) * 0.3)).c),
  neptune: () => tex(paint((u, v) => {
    let c = mix([28, 56, 170], [60, 110, 230], fbm(u * 5, v * 9, 5, 71, 4));
    const d = Math.pow((u - 0.35) / 0.06, 2) + Math.pow((v - 0.58) / 0.035, 2);
    c = mix(c, [14, 28, 110], d < 1 ? 1 - d : 0);
    return mix(c, [210, 230, 255], smooth(0.74, 0.8, fbm(u * 12, v * 40, 12, 72, 2)) * 0.5);
  }).c),
  pluto: () => tex(paint((u, v) => {
    let c = mix([120, 90, 70], [190, 160, 135], fbm(u * 8, v * 4, 8, 81, 5));
    const d = Math.pow((u - 0.45) / 0.1, 2) + Math.pow((v - 0.5) / 0.14, 2);
    return d < 1.5 ? mix(c, [238, 226, 212], 1 - smooth(0.3, 1.5, d)) : c;
  }).c)
};
export const makeTexture = kind => MAKERS[kind]();

export function ringTexture(kind) {
  const W = 512, c = document.createElement('canvas');
  c.width = W; c.height = 1;
  const ctx = c.getContext('2d'), img = ctx.createImageData(W, 1);
  for (let i = 0; i < W; i++) {
    const x = i / W, n = hash(i >> 1, 3, 9);
    let a, col;
    if (kind === 'saturn') {
      a = x < 0.1 ? 0.2 : x < 0.28 ? 0.55 : x < 0.34 ? 0.08 : x < 0.78 ? 0.92 : x < 0.82 ? 0.15 : 0.5;
      a *= 0.65 + n * 0.35;
      col = mix([150, 130, 100], [226, 208, 170], 0.3 + 0.7 * x);
    } else { a = i % 90 < 5 ? 0.35 : 0.04; col = [180, 200, 210]; }
    img.data.set([col[0], col[1], col[2], Math.round(a * 255)], i * 4);
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d'), g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,214,120,1)'); g.addColorStop(0.25, 'rgba(255,170,60,0.55)'); g.addColorStop(1, 'rgba(255,120,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function labelTexture(text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.font = '600 34px -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(8,10,16,0.9)'; ctx.strokeText(text, 128, 34);
  ctx.fillStyle = '#eef1f8'; ctx.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
