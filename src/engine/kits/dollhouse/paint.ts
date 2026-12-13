// ENGINE kit "dollhouse" - procedural painters (canvas textures) for the WWI fake-Paris story:
// Haussmann facades (colour + window-glow mask), painted Paris panorama (3 depth layers, lit / dark / day), night + day sky domes,
// plywood train / factory cut-outs, planks, map table, flags, moths, smoke/fire puffs, bulb glow, wing canvas.
// Everything is cached by key (built once per tab) and drawn in the kit's flat-toon style: dark ink outlines, warm/cool pairs.
import * as THREE from 'three';
import {drawWood, drawAsphalt, rep} from '../../look/draw';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
export const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const tex = (c: HTMLCanvasElement, repeat = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const rnd = (s: number) => () => ((s = (s * 16807 + 7) % 2147483647) / 2147483647);
const C: Record<string, any> = {};
const once = <T,>(k: string, f: () => T): T => (C[k] ??= f());
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const stroke = (g: CanvasRenderingContext2D, w = 4, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.stroke(); };
const fillStroke = (g: CanvasRenderingContext2D, col: string, w = 4) => { g.fillStyle = col; g.fill(); stroke(g, w); };

// ------------------------------------------------------------------ Haussmann facade (384 x 576), colour + glow mask
export type FacadeSpec = {stone: string; roof: string; shutter: string; awn: [string, string]; sign: string; seed: number; lit?: number};
export const FACADES: FacadeSpec[] = [
  {stone: '#e9dcc0', roof: '#4c5870', shutter: '#6f8a78', awn: ['#c8432a', '#f4e8c8'], sign: 'BOULANGERIE', seed: 11},
  {stone: '#dccfb4', roof: '#56506a', shutter: '#3c5c78', awn: ['#2f6f73', '#f4e8c8'], sign: 'CAFÉ DE PARIS', seed: 23},
  {stone: '#efe3cc', roof: '#4a5a68', shutter: '#8a4a3c', awn: ['#d8a02c', '#f4e8c8'], sign: 'HÔTEL', seed: 37},
  {stone: '#e2d4b8', roof: '#52505e', shutter: '#5c7a5a', awn: ['#b2391f', '#f4e8c8'], sign: 'PHARMACIE', seed: 41},
  {stone: '#ead9bc', roof: '#4a566e', shutter: '#6a5a8a', awn: ['#3c6aa0', '#f4e8c8'], sign: 'LIBRAIRIE', seed: 53},
  {stone: '#dfd2b6', roof: '#58546a', shutter: '#7a8a4a', awn: ['#c8432a', '#efe3c4'], sign: 'FLEURS', seed: 67},
];
export function facadeTex(i: number, mask = false): THREE.CanvasTexture {
  return once(`fac${i}${mask ? 'm' : ''}`, () => {
    const S = FACADES[i % FACADES.length], W = 384, H = 576, c = cv(W, H), g = c.getContext('2d')!, r = rnd(S.seed * 7 + (mask ? 3 : 1)), r2 = rnd(S.seed);
    g.lineJoin = g.lineCap = 'round';
    if (mask) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); } else {
      g.fillStyle = S.stone; g.fillRect(0, 0, W, H);
      // painted-canvas weave + stone blocks
      g.globalAlpha = 0.05; for (let y = 0; y < H; y += 4) { g.fillStyle = y % 8 ? '#000' : '#fff'; g.fillRect(0, y, W, 2); } g.globalAlpha = 1;
      g.strokeStyle = 'rgba(80,60,40,.22)'; g.lineWidth = 2; for (let y = 150; y < 380; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      // mansard roof (slate) + dormers
      g.beginPath(); g.moveTo(0, 118); g.lineTo(28, 14); g.lineTo(W - 28, 14); g.lineTo(W, 118); g.closePath(); fillStroke(g, S.roof, 5);
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let y = 28; y < 118; y += 14) { const k = (y - 14) / 104 * 28; g.beginPath(); g.moveTo(28 - k, y); g.lineTo(W - 28 + k, y); g.stroke(); }
      g.fillStyle = '#d9d2c0'; g.fillRect(0, 118, W, 22); g.fillStyle = 'rgba(40,20,10,.25)'; g.fillRect(0, 134, W, 6); stroke(g, 0); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(0, 118, W, 22);
    }
    const win = (x: number, y: number, w: number, h: number, arch: boolean, lit: boolean, shut: boolean, rail: boolean) => {
      if (mask) { if (!lit) return; g.fillStyle = `rgb(255,${200 + Math.floor(r() * 40)},${110 + Math.floor(r() * 40)})`; g.beginPath(); if (arch) { g.moveTo(x + 4, y + h - 4); g.lineTo(x + 4, y + 22); g.arc(x + w / 2, y + 22, w / 2 - 4, Math.PI, 0); g.lineTo(x + w - 4, y + h - 4); } else g.rect(x + 4, y + 4, w - 8, h - 8); g.closePath(); g.fill(); return; }
      if (shut) for (const s of [-1, 1]) { const sx = s < 0 ? x - w * 0.42 : x + w; g.beginPath(); g.rect(sx, y + 4, w * 0.42, h - 4); fillStroke(g, S.shutter, 4); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; for (let k = 1; k < 9; k++) { g.beginPath(); g.moveTo(sx + 3, y + 4 + k * (h - 4) / 9); g.lineTo(sx + w * 0.42 - 3, y + 4 + k * (h - 4) / 9); g.stroke(); } }
      g.beginPath(); if (arch) { g.moveTo(x, y + h); g.lineTo(x, y + 24); g.arc(x + w / 2, y + 24, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); } else g.rect(x, y, w, h); g.closePath(); fillStroke(g, '#f6efe0', 5);
      g.beginPath(); if (arch) { g.moveTo(x + 6, y + h - 6); g.lineTo(x + 6, y + 24); g.arc(x + w / 2, y + 24, w / 2 - 6, Math.PI, 0); g.lineTo(x + w - 6, y + h - 6); } else g.rect(x + 6, y + 6, w - 12, h - 12); g.closePath(); fillStroke(g, lit ? '#f2c068' : '#26324c', 3);
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w / 2, y + 8); g.lineTo(x + w / 2, y + h - 6); g.moveTo(x + 6, y + h * 0.45); g.lineTo(x + w - 6, y + h * 0.45); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x + 8, y + h - 8); g.lineTo(x + 8, y + h * 0.55); g.lineTo(x + w * 0.4, y + h - 8); g.fill();
      if (rail) { g.fillStyle = 'rgba(0,0,0,0)'; g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 10, y + h - 40, w + 20, 40); for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(x - 10 + k * (w + 20) / 8, y + h - 40); g.lineTo(x - 10 + k * (w + 20) / 8, y + h); g.stroke(); } g.fillStyle = INK; g.fillRect(x - 14, y + h - 4, w + 28, 7); }
    };
    // dormers
    for (const dx of [88, 232]) { if (mask) { if (r() < 0.8) { g.fillStyle = '#ffd890'; g.fillRect(dx + 8, 52, 44, 38); } } else { g.beginPath(); g.moveTo(dx - 4, 96); g.lineTo(dx - 4, 54); g.lineTo(dx + 28, 28); g.lineTo(dx + 60, 54); g.lineTo(dx + 60, 96); g.closePath(); fillStroke(g, '#f1e9d6', 4); g.beginPath(); g.rect(dx + 8, 52, 40, 40); fillStroke(g, '#26324c', 3); } }
    const litP = S.lit ?? 0.8;
    for (const [y, rail] of [[152, false], [262, true]] as [number, boolean][]) for (const x of [58, 150, 242]) win(x, y, 62, 100, false, r() < litP, true, rail);
    // ground floor: shop window + door + striped awning + sign board
    if (!mask) {
      g.fillStyle = '#d3c5a8'; g.fillRect(0, 380, W, 196); g.strokeStyle = 'rgba(60,40,20,.25)'; g.lineWidth = 2; for (let y = 400; y < 576; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.beginPath(); g.rect(0, 376, W, 14); fillStroke(g, '#c9bb9c', 4);
      g.beginPath(); g.rect(30, 392, 324, 40); fillStroke(g, '#2a2433', 5); g.fillStyle = '#f2e3c0'; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 30; while (g.measureText(S.sign).width > 290) { fs -= 2; g.font = `900 ${fs}px ${FONT}`; } g.fillText(S.sign, W / 2, 413);
      for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(24 + k * 28, 436); g.lineTo(52 + k * 28, 436); g.lineTo(52 + k * 28, 462); g.arc(38 + k * 28, 462, 14, 0, Math.PI); g.lineTo(24 + k * 28, 436); g.closePath(); fillStroke(g, k % 2 ? S.awn[1] : S.awn[0], 3); }
    }
    const lit = r() < 0.9;
    if (mask) { if (lit) { g.fillStyle = '#ffc874'; g.fillRect(52, 482, 130, 80); g.fillRect(238, 482, 94, 80); } }
    else {
      g.beginPath(); g.rect(46, 478, 142, 90); fillStroke(g, '#f6efe0', 5); g.beginPath(); g.rect(54, 486, 126, 74); fillStroke(g, '#f0bf66', 3);
      for (let k = 0; k < 4; k++) { g.fillStyle = ['#b2391f', '#2f6f73', '#d8a02c', '#6a4a8a'][(k + S.seed) % 4]; g.fillRect(62 + k * 29, 520, 22, 36); g.fillStyle = INK; g.fillRect(62 + k * 29, 520, 22, 3); }
      g.beginPath(); g.rect(232, 472, 108, 98); fillStroke(g, '#f6efe0', 5); g.beginPath(); g.rect(242, 482, 88, 88); fillStroke(g, S.shutter, 4); g.fillStyle = '#f1c566'; g.beginPath(); g.arc(256, 530, 5, 0, 7); g.fill(); stroke(g, 2);
      g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(246, 486, 12, 80);
      g.fillStyle = 'rgba(30,18,8,.28)'; g.fillRect(0, 560, W, 16);
      // paint scuffs + staples (it is plywood and canvas)
      for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(${r2() < 0.5 ? '255,250,235' : '70,50,30'},${0.08 + r2() * 0.1})`; g.beginPath(); g.ellipse(r2() * W, r2() * H, 6 + r2() * 20, 3 + r2() * 8, r2() * 3, 0, 7); g.fill(); }
      g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(0, 0, W, H);
    }
    return tex(c);
  });
}

// ------------------------------------------------------------------ painted Paris panorama (2048 x 512 per layer)
export type PanoMode = 'dark' | 'lights' | 'day';
export function panoTex(layer: 0 | 1 | 2, mode: PanoMode): THREE.CanvasTexture {
  return once(`pano${layer}${mode}`, () => {
    const W = 2048, H = 512, c = cv(W, H), g = c.getContext('2d')!, r = rnd(100 + layer * 17), base = H - 6;
    g.lineJoin = g.lineCap = 'round';
    const pal = mode === 'day'
      ? [['#d7c9b0', '#c9bb9f', '#e0d3ba'], ['#b8bcc8', '#aeb4c2', '#c4c6d0'], ['#9eb0c8', '#94a8c4', '#a6b8d0']][layer]
      : [['#2c3254', '#262c4c', '#323860'], ['#242a48', '#202640', '#2a3050'], ['#1c2244', '#181e3a', '#222850']][layer];
    const roofCol = mode === 'day' ? ['#5a6a82', '#6a748a', '#8090aa'][layer] : ['#0e1224', '#0b0f20', '#090c1a'][layer];
    const outline = mode === 'day' ? 'rgba(36,23,38,.55)' : 'rgba(5,6,16,.9)';
    const lit = mode === 'lights';
    if (lit) { g.clearRect(0, 0, W, H); }
    const bld = (x: number, w: number, h: number, kind: number) => {
      if (!lit) {
        g.beginPath(); g.rect(x, base - h, w, h); g.fillStyle = pal[Math.floor(r() * 3)]; g.fill(); g.lineWidth = 3; g.strokeStyle = outline; g.stroke();
        if (kind === 0) { g.beginPath(); g.moveTo(x - 3, base - h); g.lineTo(x + w * 0.1, base - h - 26); g.lineTo(x + w * 0.9, base - h - 26); g.lineTo(x + w + 3, base - h); g.closePath(); g.fillStyle = roofCol; g.fill(); g.stroke(); for (let k = 0; k < 2; k++) { const cx = x + w * (0.25 + k * 0.45); g.fillStyle = roofCol; g.fillRect(cx, base - h - 44, 8, 22); g.strokeRect(cx, base - h - 44, 8, 22); } }
        else if (kind === 1) { g.beginPath(); g.moveTo(x, base - h); g.lineTo(x + w / 2, base - h - 20); g.lineTo(x + w, base - h); g.closePath(); g.fillStyle = roofCol; g.fill(); g.stroke(); }
      }
      // windows
      const cols = Math.max(2, Math.floor(w / 15)), rows = Math.floor(h / 22);
      for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
        const wx = x + 6 + a * ((w - 12) / cols), wy = base - h + 10 + b * 22;
        if (lit) { if (r() < 0.6) { g.fillStyle = r() < 0.7 ? '#ffd27a' : '#ffb85a'; g.fillRect(wx - 1, wy - 1, 9, 13); } }
        else if (mode === 'day') { g.fillStyle = 'rgba(40,52,84,.55)'; g.fillRect(wx, wy, 6, 10); }
        else { g.fillStyle = 'rgba(30,38,70,.8)'; g.fillRect(wx, wy, 6, 10); }
      }
    };
    // block of Haussmann buildings
    let x = -20; const hmin = [70, 52, 38][layer], hmax = [150, 120, 90][layer];
    while (x < W + 20) { const w = 70 + r() * 90, h = hmin + r() * (hmax - hmin); bld(x, w, h, Math.floor(r() * 2)); x += w + (r() < 0.2 ? 14 : 0); }
    // landmarks only on the front layers
    if (layer === 1) {
      // Eiffel Tower (lattice), centred x=1130
      const ex = 1130, top = 40, bw = 190;
      const leg = (s: number) => { g.beginPath(); g.moveTo(ex + s * bw / 2, base); g.bezierCurveTo(ex + s * bw * 0.28, base - 150, ex + s * 34, base - 240, ex + s * 7, top + 40); g.lineTo(ex + s * 3, top); return; };
      if (!lit) {
        g.fillStyle = mode === 'day' ? '#6a5e56' : '#0c0f1e'; g.strokeStyle = mode === 'day' ? '#2a2026' : '#050610'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(ex - bw / 2, base); g.bezierCurveTo(ex - bw * 0.28, base - 150, ex - 34, base - 240, ex - 8, top + 40); g.lineTo(ex, top - 6); g.lineTo(ex + 8, top + 40); g.bezierCurveTo(ex + 34, base - 240, ex + bw * 0.28, base - 150, ex + bw / 2, base); g.lineTo(ex + bw * 0.28, base); g.bezierCurveTo(ex + 36, base - 130, ex - 36, base - 130, ex - bw * 0.28, base); g.closePath(); g.fill(); g.stroke();
        g.fillRect(ex - 54, base - 205, 108, 9); g.strokeRect(ex - 54, base - 205, 108, 9); g.fillRect(ex - 26, base - 330, 52, 8); g.strokeRect(ex - 26, base - 330, 52, 8);
        g.strokeStyle = mode === 'day' ? 'rgba(255,240,220,.5)' : 'rgba(120,140,200,.35)'; g.lineWidth = 1.5; for (let k = 0; k < 9; k++) { const yy = base - 20 - k * 30, hw = (bw / 2) * (1 - k / 11) * 0.6; g.beginPath(); g.moveTo(ex - hw, yy); g.lineTo(ex + hw, yy - 30); g.moveTo(ex + hw, yy); g.lineTo(ex - hw, yy - 30); g.stroke(); }
        void leg;
      } else { g.fillStyle = 'rgba(255,190,90,.95)'; for (let k = 0; k < 18; k++) { g.beginPath(); g.arc(ex - 6 + (k % 3) * 6, base - 20 - k * 17, 2.2, 0, 7); g.fill(); } }
      // Sacre-Coeur domes at x=330, Invalides dome at x=1620
      for (const [dx, dw, dh] of [[330, 120, 90], [1620, 100, 70]] as [number, number, number][]) {
        if (!lit) { g.beginPath(); g.rect(dx - dw / 2, base - 110, dw, 110); g.fillStyle = pal[0]; g.fill(); g.strokeStyle = outline; g.lineWidth = 3; g.stroke();
          g.beginPath(); g.ellipse(dx, base - 110, dw * 0.36, dh * 0.8, 0, Math.PI, 0); g.fillStyle = mode === 'day' ? '#f0eadc' : '#1d2138'; g.fill(); g.stroke();
          g.beginPath(); g.moveTo(dx, base - 110 - dh * 0.8); g.lineTo(dx, base - 110 - dh * 0.8 - 22); g.stroke(); }
        else { g.fillStyle = 'rgba(255,200,110,.9)'; for (let k = 0; k < 5; k++) g.fillRect(dx - dw * 0.4 + k * dw * 0.2, base - 90, 5, 14); }
      }
    }
    // factories with chimneys (left + right) - these are what the bombers hunt
    if (layer === 0 || layer === 1) for (const fx of layer === 0 ? [120, 1480] : [700]) {
      if (!lit) {
        g.beginPath(); g.rect(fx, base - 80, 200, 80); g.fillStyle = mode === 'day' ? '#9a5a42' : '#1e1624'; g.fill(); g.strokeStyle = outline; g.lineWidth = 3; g.stroke();
        for (let k = 0; k < 3; k++) { g.beginPath(); g.rect(fx + 24 + k * 62, base - 190, 22, 110); g.fillStyle = mode === 'day' ? '#8a4a38' : '#19121f'; g.fill(); g.stroke(); g.fillRect(fx + 20 + k * 62, base - 196, 30, 8); }
        g.beginPath(); g.moveTo(fx, base - 80); for (let k = 0; k < 4; k++) { g.lineTo(fx + k * 50 + 25, base - 112); g.lineTo(fx + k * 50 + 50, base - 80); } g.closePath(); g.fillStyle = mode === 'day' ? '#7a7a8a' : '#161320'; g.fill(); g.stroke();
      } else { for (let k = 0; k < 5; k++) { g.fillStyle = '#ff9a3c'; g.fillRect(fx + 14 + k * 38, base - 60, 24, 26); g.fillStyle = '#ffd28a'; g.fillRect(fx + 18 + k * 38, base - 54, 16, 14); }
        for (let k = 0; k < 3; k++) { const gr = g.createRadialGradient(fx + 35 + k * 62, base - 196, 2, fx + 35 + k * 62, base - 196, 40); gr.addColorStop(0, 'rgba(255,150,60,.9)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(fx + k * 62 - 10, base - 240, 90, 90); } }
    }
    // ground haze at the base
    if (!lit) { const gr = g.createLinearGradient(0, base - 40, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, mode === 'day' ? 'rgba(200,205,215,.8)' : 'rgba(10,12,30,.9)'); g.fillStyle = gr; g.fillRect(0, base - 40, W, 46); }
    return tex(c);
  });
}

// ------------------------------------------------------------------ sky domes
export function skyTex(night: boolean): THREE.CanvasTexture {
  return once(`sky${night}`, () => {
    const W = 1024, H = 512, c = cv(W, H), g = c.getContext('2d')!, r = rnd(5);
    const gr = g.createLinearGradient(0, 0, 0, H);
    if (night) { gr.addColorStop(0, '#070a1e'); gr.addColorStop(0.45, '#141a48'); gr.addColorStop(0.7, '#27306e'); gr.addColorStop(0.86, '#4a4a86'); gr.addColorStop(1, '#2a2a5c'); }
    else { gr.addColorStop(0, '#4a86d8'); gr.addColorStop(0.5, '#8cb8ea'); gr.addColorStop(0.8, '#d6e4f2'); gr.addColorStop(0.9, '#f6ead6'); gr.addColorStop(1, '#efe0c8'); }
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (night) for (let k = 0; k < 420; k++) { const y = r() * H * 0.68, a = (1 - y / (H * 0.7)) * (0.35 + r() * 0.65); g.fillStyle = `rgba(255,248,225,${a})`; g.beginPath(); g.arc(r() * W, y, 0.6 + r() * 1.5, 0, 7); g.fill(); }
    else for (let k = 0; k < 9; k++) { const x = r() * W, y = 120 + r() * 200; for (let j = 0; j < 6; j++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x + j * 26 - 60, y + (j % 2) * 8, 46, 20, 0, 0, 7); g.fill(); } }
    return tex(c);
  });
}
export const glowTex = () => once('glow', () => { const c = cv(128, 128), g = c.getContext('2d')!; const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return tex(c); });
export const moonTex = () => once('moon', () => { const c = cv(256, 256), g = c.getContext('2d')!; const gl = g.createRadialGradient(128, 128, 20, 128, 128, 128); gl.addColorStop(0, 'rgba(255,245,210,.55)'); gl.addColorStop(1, 'rgba(255,245,210,0)'); g.fillStyle = gl; g.fillRect(0, 0, 256, 256);
  g.beginPath(); g.arc(128, 128, 46, 0, 7); fillStroke(g, '#fff4cf', 0); g.fillStyle = 'rgba(190,175,130,.5)'; for (const [x, y, rr2] of [[112, 112, 9], [140, 138, 12], [124, 150, 6]]) { g.beginPath(); g.arc(x, y, rr2, 0, 7); g.fill(); } return tex(c); });
export const puffTex = (kind: 'smoke' | 'fire' | 'cloud') => once('puff' + kind, () => { const c = cv(128, 128), g = c.getContext('2d')!, r = rnd(kind.length * 9);
  const col = kind === 'fire' ? [255, 150, 50] : kind === 'cloud' ? [236, 240, 255] : [90, 86, 96];
  for (let k = 0; k < 9; k++) { const x = 64 + (r() - 0.5) * 40, y = 64 + (r() - 0.5) * 34, rad = 22 + r() * 18; const gr = g.createRadialGradient(x, y, 2, x, y, rad); gr.addColorStop(0, `rgba(${col},.55)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  return tex(c); });

// ------------------------------------------------------------------ plywood cut-outs: train + factory + chimney smoke source
export function trainTex(kind: 'loco' | 'car') {
  return once('train' + kind, () => {
    const W = 1024, H = 384, c = cv(W, H), g = c.getContext('2d')!; g.lineJoin = g.lineCap = 'round';
    const wheel = (x: number, rad: number) => { g.beginPath(); g.arc(x, H - rad - 12, rad, 0, 7); fillStroke(g, '#2a2433', 6); g.beginPath(); g.arc(x, H - rad - 12, rad * 0.55, 0, 7); fillStroke(g, '#8a8a96', 4); g.beginPath(); g.arc(x, H - rad - 12, 6, 0, 7); fillStroke(g, INK, 3); };
    if (kind === 'loco') {
      g.beginPath(); g.rect(40, 150, 620, 150); fillStroke(g, '#2d3550', 7);                         // boiler
      g.beginPath(); g.rect(650, 80, 300, 220); fillStroke(g, '#b2262c', 7);                          // cab
      g.beginPath(); g.moveTo(640, 80); g.lineTo(980, 80); g.lineTo(960, 56); g.lineTo(660, 56); g.closePath(); fillStroke(g, '#2a2433', 6);
      g.beginPath(); g.rect(180, 70, 70, 82); fillStroke(g, '#1a1a22', 6); g.beginPath(); g.rect(165, 52, 100, 26); fillStroke(g, '#d8b040', 5);   // chimney
      g.beginPath(); g.arc(440, 150, 46, Math.PI, 0); fillStroke(g, '#d8b040', 6);                      // dome
      g.beginPath(); g.rect(690, 110, 100, 90); fillStroke(g, '#ffd27a', 6); g.beginPath(); g.rect(820, 110, 100, 90); fillStroke(g, '#ffd27a', 6);   // glowing cab windows
      g.beginPath(); g.moveTo(40, 300); g.lineTo(0, 340); g.lineTo(60, 340); g.lineTo(60, 300); g.closePath(); fillStroke(g, '#2a2433', 5);        // cowcatcher
      g.beginPath(); g.rect(40, 270, 620, 30); fillStroke(g, '#d8b040', 4);
      wheel(120, 46); wheel(250, 46); wheel(380, 46); wheel(790, 60);
    } else {
      g.beginPath(); g.rect(30, 70, 960, 230); fillStroke(g, '#7a3b2a', 7); g.beginPath(); g.rect(30, 60, 960, 24); fillStroke(g, '#2a2433', 6);
      for (let k = 0; k < 6; k++) { g.beginPath(); g.rect(70 + k * 152, 110, 110, 100); fillStroke(g, '#ffd27a', 6); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(78 + k * 152, 118, 24, 84); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(125 + k * 152, 110); g.lineTo(125 + k * 152, 210); g.stroke(); }
      g.fillStyle = '#d8b040'; g.fillRect(30, 250, 960, 14); wheel(160, 40); wheel(280, 40); wheel(740, 40); wheel(860, 40);
    }
    g.fillStyle = 'rgba(255,255,255,.15)'; for (let k = 0; k < 9; k++) g.fillRect(0, 18 + k * 40, W, 3);
    return tex(c);
  });
}
export const trainMask = (kind: 'loco' | 'car') => once('trainm' + kind, () => { const c = cv(1024, 384), g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 384); g.fillStyle = '#ffc060';
  if (kind === 'loco') { g.fillRect(696, 116, 88, 78); g.fillRect(826, 116, 88, 78); } else for (let k = 0; k < 6; k++) g.fillRect(76 + k * 152, 116, 98, 88); return tex(c); });
export function factoryTex(mask = false) {
  return once('fact' + mask, () => {
    const W = 768, H = 512, c = cv(W, H), g = c.getContext('2d')!; g.lineJoin = g.lineCap = 'round';
    if (mask) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#ff8a30'; for (let k = 0; k < 5; k++) g.fillRect(64 + k * 130, 330, 78, 70); g.fillStyle = '#ffc060'; for (let k = 0; k < 5; k++) g.fillRect(72 + k * 130, 338, 62, 36); return tex(c); }
    g.beginPath(); g.rect(30, 220, 708, 280); fillStroke(g, '#9a4a32', 7); g.strokeStyle = 'rgba(30,10,5,.28)'; g.lineWidth = 2; for (let y = 232; y < 500; y += 18) { g.beginPath(); g.moveTo(30, y); g.lineTo(738, y); g.stroke(); }
    g.beginPath(); g.moveTo(20, 220); for (let k = 0; k < 6; k++) { g.lineTo(20 + k * 120 + 60, 160); g.lineTo(20 + k * 120 + 120, 220); } g.closePath(); fillStroke(g, '#5a5a6e', 6);
    for (const x of [90, 330, 570]) { g.beginPath(); g.rect(x, 20, 46, 170); fillStroke(g, '#7a3a2a', 6); g.beginPath(); g.rect(x - 8, 6, 62, 20); fillStroke(g, '#2a2433', 5); }
    for (let k = 0; k < 5; k++) { g.beginPath(); g.rect(60 + k * 130, 326, 86, 78); fillStroke(g, '#f0e4c8', 5); g.beginPath(); g.rect(68 + k * 130, 334, 70, 62); fillStroke(g, '#3a2a28', 4); }
    g.beginPath(); g.rect(280, 410, 180, 90); fillStroke(g, '#2a2433', 6); g.fillStyle = '#f2e3c0'; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.fillText('USINE', 370, 276);
    return tex(c);
  });
}

// ------------------------------------------------------------------ signs, map, flags, moth, switch box, wing canvas
export function signTex(lines: string[], bg = '#8a6238', fg = '#f6ecd0', w = 1024, h = 256) {
  return once('sign' + lines.join('|') + bg, () => {
    const c = cv(w, h), g = c.getContext('2d')!, r = rnd(lines[0].length * 13);
    g.fillStyle = bg; g.fillRect(0, 0, w, h); const np = 4; for (let p = 0; p < np; p++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,230,190' : '30,12,4'},${0.06 + r() * 0.1})`; g.fillRect(0, p * h / np, w, h / np); g.fillStyle = 'rgba(25,10,4,.55)'; g.fillRect(0, p * h / np, w, 3); }
    g.strokeStyle = 'rgba(40,18,6,.25)'; g.lineWidth = 1.5; for (let k = 0; k < 40; k++) { const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 8, w * 0.7, y + (r() - 0.5) * 8, w, y); g.stroke(); }
    g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach((t, i) => { let fs = (h / n) * 0.7; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(t).width > w - 90) { fs -= 4; g.font = `900 ${fs}px ${FONT}`; } g.lineWidth = 10; g.strokeStyle = INK; g.strokeText(t, w / 2, h * (i + 0.55) / n); g.fillText(t, w / 2, h * (i + 0.55) / n); });
    for (const [x, y] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fillStyle = '#c9c2b4'; g.fill(); stroke(g, 3); }
    return tex(c);
  });
}
export const mapTex = () => once('map', () => { const W = 1024, H = 640, c = cv(W, H), g = c.getContext('2d')!, r = rnd(77); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#e8d9b0'; g.fillRect(0, 0, W, H); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(120,80,30,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * W, r() * H, 20 + r() * 90, 10 + r() * 50, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(100,80,60,.4)'; g.lineWidth = 2; for (let k = 1; k < 16; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, H); g.stroke(); } for (let k = 1; k < 10; k++) { g.beginPath(); g.moveTo(0, k * 64); g.lineTo(W, k * 64); g.stroke(); }
  g.strokeStyle = '#4a86b8'; g.lineWidth = 22; g.beginPath(); g.moveTo(-20, 420); g.bezierCurveTo(240, 220, 420, 520, 640, 330); g.bezierCurveTo(780, 200, 900, 300, 1060, 150); g.stroke(); g.strokeStyle = '#7fb8e0'; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#d8c090'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(560, 330, 150, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.fillText('PARIS', 560, 346);
  g.fillStyle = '#b2262c'; g.beginPath(); g.arc(270, 150, 26, 0, 7); g.fill(); stroke(g, 5); g.fillStyle = INK; g.font = `900 24px ${FONT}`; g.fillText('?', 270, 160);
  g.strokeStyle = '#b2262c'; g.lineWidth = 9; g.setLineDash([22, 16]); for (const [x, y] of [[860, 80], [900, 560], [980, 340]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + 560) / 2, (y + 330) / 2 - 40, 640, 330); g.stroke(); } g.setLineDash([]);
  g.fillStyle = INK; g.font = `900 36px ${FONT}`; for (const [x, y] of [[860, 80], [900, 560], [980, 340]]) g.fillText('✈', x, y); return tex(c); });
export const flagTex = () => once('flag', () => { const c = cv(128, 256), g = c.getContext('2d')!; const cols = ['#2a4a9a', '#f4f0e6', '#c8282c']; cols.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 43, 0, 43, 256); }); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(2, 2, 124, 252); g.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 6; k++) g.fillRect(0, 20 + k * 42, 128, 12); return tex(c); });
export const mothTex = () => once('moth', () => { const c = cv(128, 128), g = c.getContext('2d')!; g.lineJoin = g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64, 62); g.bezierCurveTo(64 + s * 30, 10, 64 + s * 62, 22, 64 + s * 58, 58); g.bezierCurveTo(64 + s * 52, 82, 64 + s * 20, 78, 64, 70); g.closePath(); fillStroke(g, '#d9c8a0', 4); g.fillStyle = 'rgba(120,90,50,.45)'; g.beginPath(); g.arc(64 + s * 38, 44, 9, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(64, 70, 7, 26, 0, 0, 7); fillStroke(g, '#8a7050', 4); g.beginPath(); g.moveTo(60, 46); g.quadraticCurveTo(54, 30, 46, 26); g.moveTo(68, 46); g.quadraticCurveTo(74, 30, 82, 26); stroke(g, 3); return tex(c); });
export const boxTex = () => once('lbox', () => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#6e4a2a'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(0,0,0,${0.06 + (k % 2) * 0.08})`; g.fillRect(0, k * 64, 256, 64); g.fillStyle = 'rgba(20,8,2,.5)'; g.fillRect(0, k * 64, 256, 3); }
  g.beginPath(); g.rect(40, 30, 176, 62); fillStroke(g, '#efe3c4', 6); g.fillStyle = INK; g.font = `900 38px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PARIS', 128, 62);
  g.beginPath(); g.rect(60, 110, 136, 110); fillStroke(g, '#2a2433', 6); g.fillStyle = '#d8b040'; g.font = `900 24px ${FONT}`; g.fillText('ON  /  OFF', 128, 200); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250); return tex(c); });
export const wingTex = () => once('wing', () => { const c = cv(512, 128), g = c.getContext('2d')!; g.fillStyle = '#5b5a68'; g.fillRect(0, 0, 512, 128); g.strokeStyle = 'rgba(20,18,30,.55)'; g.lineWidth = 4; for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(10 + k * 36, 0); g.lineTo(10 + k * 36, 128); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, 0, 512, 16); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(2, 2, 508, 124); g.fillStyle = '#e8e2d0'; g.beginPath(); g.arc(440, 64, 34, 0, 7); g.fill(); stroke(g, 5); g.fillStyle = INK; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('X', 440, 66); return tex(c); });
export const fuselageTex = () => once('fus', () => { const c = cv(512, 128), g = c.getContext('2d')!; g.fillStyle = '#4a4458'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#e8e2d0'; g.fillRect(0, 56, 512, 14); g.fillStyle = 'rgba(255,255,255,.1)'; for (let k = 0; k < 8; k++) g.fillRect(0, 6 + k * 16, 512, 3);
  g.strokeStyle = 'rgba(20,18,30,.6)'; g.lineWidth = 3; for (let k = 0; k < 16; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32, 128); g.stroke(); } g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(2, 2, 508, 124); g.fillStyle = '#e8e2d0'; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText('B-17', 400, 112); return tex(c); });

// ------------------------------------------------------------------ ground + wood re-exports
export const grass = (night = true) => once('grass' + night, () => rep(drawAsphalt(night ? '#4a5a3a' : '#6f8a4a'), 40, 40));
export const dirt = () => once('dirt', () => rep(drawAsphalt('#7a6448'), 6, 30));
export const plank = (base = '#a8793f', seed = 3, v = true) => once(`plank${base}${seed}${v}`, () => drawWood(base, {planks: 5, vertical: v, seed}));
export const parquet = () => once('parq', () => rep(drawWood('#9a6a3a', {planks: 8, seed: 21}), 5, 4));
export const wallpaper = () => once('wallp', () => { const c = cv(256, 256), g = c.getContext('2d')!, r = rnd(31); g.fillStyle = '#6a2a36'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.fillStyle = 'rgba(214,170,90,.55)'; g.beginPath(); g.moveTo(x + 32, y + 8); g.quadraticCurveTo(x + 52, y + 26, x + 32, y + 56); g.quadraticCurveTo(x + 12, y + 26, x + 32, y + 8); g.fill(); g.beginPath(); g.arc(x + 32, y + 32, 5, 0, 7); g.fillStyle = 'rgba(250,220,150,.7)'; g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 4; k++) g.fillRect(k * 64, 0, 3, 256); void r; return rep(tex(c), 3, 1.4); });
export const windowNight = () => once('wnight', () => { const c = cv(256, 384), g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#0e1230'); gr.addColorStop(0.6, '#2c3478'); gr.addColorStop(1, '#4a4a8a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  const r = rnd(3); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(255,248,220,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(r() * 256, r() * 190, 0.8 + r(), 0, 7); g.fill(); }
  g.fillStyle = '#0c1024'; let x = 0; while (x < 256) { const w = 26 + r() * 30, h = 70 + r() * 90; g.fillRect(x, 384 - h, w, h); g.fillStyle = 'rgba(255,200,100,.8)'; for (let k = 0; k < 4; k++) if (r() < 0.5) g.fillRect(x + 5 + (k % 2) * 14, 384 - h + 10 + Math.floor(k / 2) * 18, 6, 9); g.fillStyle = '#0c1024'; x += w + 2; }
  g.fillStyle = '#0a0e22'; g.beginPath(); g.moveTo(150, 384); g.lineTo(162, 150); g.lineTo(168, 150); g.lineTo(180, 384); g.fill();
  g.strokeStyle = 'rgba(255,240,180,.35)'; g.lineWidth = 12; g.beginPath(); g.moveTo(40, 384); g.lineTo(150, 40); g.stroke(); return tex(c); });
