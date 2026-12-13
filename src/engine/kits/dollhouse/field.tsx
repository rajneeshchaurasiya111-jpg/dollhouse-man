// ENGINE kit "dollhouse" - the open field outside Paris: sky dome, ground, the plywood-and-canvas FAKE Paris (tilt-up facades, lit
// windows, bomb-shattered splinters), the painted REAL Paris panorama, plywood train + factory, gate sign, light switch box, lamps.
// All animation is a pure function of the story time `t` (seconds) -> deterministic for parallel chunk rendering.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {facadeTex, FACADES, panoTex, skyTex, moonTex, glowTex, puffTex, trainTex, trainMask, factoryTex, signTex, boxTex, grass, dirt, plank, rnd} from './paint';

import {TL} from './tl';
export type V3 = [number, number, number];
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const backOut = (x: number) => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14), SPH = new THREE.SphereGeometry(0.5, 14, 10);
export const G = {BOX, PLANE, CYL, SPH};
const MC: Record<string, THREE.Material> = {};
/** cached toon material */
export const toon = (color: string, o: THREE.MeshToonMaterialParameters = {}, key = '') => (MC[color + key + JSON.stringify(Object.keys(o))] ??= lookToon({color, ...o}));
const basic = (o: THREE.MeshBasicMaterialParameters, key: string) => (MC['b' + key] ??= new THREE.MeshBasicMaterial(o));

// ------------------------------------------------------------------ world timeline (story seconds)
export {TL};
export const FIELD: V3 = [0, 0, 0];
export type WState = {t: number; built: number; fakeOn: number; realOn: number; ruinT: number; day: boolean; trainGlow: number; flash: number};
/** global state of the field at story time t */
export function wstate(t: number): WState {
  const day = t >= TL.morning;
  // hook (0-5.5) shows the finished lit city, nick shows it standing; build (18.5-26.7) raises it again; switch lights it; bombs ruin it; punch2 is a flash-back metaphor
  const built = t < TL.build ? 1 : t < TL.switch ? 0 : 1;
  let fakeOn = 0; if (t < 5.54) fakeOn = ease((t - 3.55) / 0.35) * (1 - ease((t - 5.1) / 0.4)); else if (t >= TL.flip && t < 37.4) fakeOn = ease((t - TL.flip) / 0.45) * (t > TL.firstBomb ? 1 - ease((t - 37.0) / 0.5) : 1); else if (t >= TL.punch2 && t < TL.morning) fakeOn = ease((t - TL.punch2) / 0.5);
  if (t >= 18.48 && t < TL.switch) fakeOn = 0;
  if (t >= TL.nick && t < TL.build) fakeOn = 0.0;
  const realOn = t < TL.black ? 1 : t < TL.black + 1.4 ? 1 - ease((t - TL.black) / 1.4) : t >= TL.moth - 0.001 && t < TL.punch2 ? 0 : t >= TL.morning ? 0 : 0;
  const ruinT = t < TL.punch2 ? t : t < TL.morning ? -1 : t; // -1 = pristine (punch2 flash-back)
  return {t, built, fakeOn, realOn: t >= TL.generals && t < TL.nick ? 1 : realOn, ruinT, day, trainGlow: ease((t - 22.5) / 0.5), flash: 0};
}

// ------------------------------------------------------------------ sky dome + moon (follows the camera)
export const Sky: React.FC<{cam: THREE.Vector3; night: boolean; moon?: V3}> = ({cam, night, moon = [-0.5, 0.42, -0.75]}) => {
  const t = skyTex(night), mt = moonTex();
  const mp = new THREE.Vector3(...moon).normalize().multiplyScalar(280).add(cam);
  return (<>
    <mesh position={[cam.x, cam.y, cam.z]} scale={320} renderOrder={-20} frustumCulled={false}>
      <sphereGeometry args={[1, 32, 16]} /><meshBasicMaterial map={t} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
    {night && <mesh position={mp} scale={[70, 70, 1]} renderOrder={-19} onUpdate={(m) => m.lookAt(cam)}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={mt} transparent depthWrite={false} fog={false} toneMapped={false} /></mesh>}
  </>);
};

// ------------------------------------------------------------------ ground
export const Ground: React.FC<{c?: V3; night?: boolean; road?: boolean}> = ({c = FIELD, night = true, road = true}) => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[c[0], -0.01, c[2]]} receiveShadow><planeGeometry args={[420, 420]} /><primitive object={toon(night ? '#4e6040' : '#7d9650', {map: grass(night)}, 'g' + night)} attach="material" /></mesh>
  {road && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[c[0], 0.004, c[2] + 6.2]} receiveShadow><planeGeometry args={[200, 3.6]} /><primitive object={toon('#8a7352', {map: dirt()}, 'd')} attach="material" /></mesh>}
  {road && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[c[0], 0.003, c[2] - 1.0]} receiveShadow><planeGeometry args={[34, 12]} /><primitive object={toon('#7d6a4c', {map: dirt()}, 'd2')} attach="material" /></mesh>}
</>);

// ------------------------------------------------------------------ the fake-Paris layout (x, z, rotY, facade index)
export type FacadeP = {x: number; z: number; ry: number; i: number; w: number; h: number; id: number};
const BACK = [-8.5, -4.9, -1.3, 2.3, 5.9, 9.5];
export const FACADE_LAYOUT: FacadeP[] = (() => {
  const L: FacadeP[] = []; let id = 0;
  BACK.forEach((x, k) => L.push({x, z: -7.4, ry: 0, i: k, w: 3.5, h: 5.2, id: id++}));
  [[-12.4, -3.8], [-12.4, -0.3]].forEach(([x, z], k) => L.push({x, z, ry: Math.PI / 2, i: 3 + k, w: 3.5, h: 5.2, id: id++}));
  [[12.8, -3.8], [12.8, -0.3]].forEach(([x, z], k) => L.push({x, z, ry: -Math.PI / 2, i: 1 + k * 2, w: 3.5, h: 5.2, id: id++}));
  return L;
})();
/** build time of each facade (story seconds): the facade row rises word by word on "fake streets" */
export const buildAt = (i: number, streets: number) => streets - 0.25 + i * 0.22;
/** bomb schedule: launch, target (x,z), impact */
import {BOMBS} from './bombs';
export {BOMBS};
export const impactOf = (x: number) => { let b = BOMBS[0], d = 1e9; for (const q of BOMBS) { const dd = Math.abs(q.tx - x); if (dd < d) { d = dd; b = q; } } return b.hit; };

const SHARDS = (() => { const r = rnd(41), a: {ox: number; oy: number; sx: number; sy: number; sz: number; vx: number; vy: number; vz: number; spin: number; rx: number; ry: number; rz: number; col: number}[] = [];
  for (let k = 0; k < 20; k++) a.push({ox: (r() - 0.5) * 3, oy: 0.4 + r() * 4.5, sx: 0.12 + r() * 0.2, sy: 0.7 + r() * 1.6, sz: 0.06 + r() * 0.08, vx: (r() - 0.5) * 9, vy: 4 + r() * 8, vz: (r() - 0.3) * 8, spin: (r() - 0.5) * 18, rx: r() * 3, ry: r() * 3, rz: r() * 3, col: Math.floor(r() * 3) });
  return a; })();
const SHARD_COL = ['#a8793f', '#e0d2b4', '#7a4a28'];

/** one wooden shard flying / lying on the ground */
const Shard: React.FC<{p: V3; k: number; tau: number; s: (typeof SHARDS)[number]}> = ({p, k, tau, s}) => {
  const g = 14, y0 = p[1] + s.oy, tl = (s.vy + Math.sqrt(s.vy * s.vy + 2 * g * (y0 - 0.05))) / g, tt = Math.min(tau, tl);
  const y = Math.max(0.05, y0 + s.vy * tt - 0.5 * g * tt * tt), x = p[0] + s.ox + s.vx * tt * (tau > tl ? 1 : 1), z = p[2] + s.vz * tt;
  const rest = tau >= tl;
  return <mesh position={[x, y, z]} rotation={rest ? [Math.PI / 2 + s.rx * 0.2, s.ry, s.rz] : [s.rx + s.spin * tt, s.ry + s.spin * tt * 0.7, s.rz]} scale={[s.sx, s.sy, s.sz]} castShadow>
    <boxGeometry args={[1, 1, 1]} /><primitive object={toon(SHARD_COL[s.col], {map: s.col === 1 ? undefined : plank(SHARD_COL[s.col], 5 + k, false)}, 'sh' + s.col)} attach="material" /></mesh>;
};

export const FakeParis: React.FC<{st: WState; streets: number}> = ({st, streets}) => {
  const {t} = st;
  return (<>{FACADE_LAYOUT.map((F) => {
    const spec = FACADES[F.i % FACADES.length], tb = buildAt(F.id, streets);
    // tilt-up from lying flat; before the build starts it is hidden below ground
    let p = st.built >= 1 && t < TL.build + 0.001 ? 1 : st.built >= 1 && t >= TL.switch ? 1 : (t >= TL.build ? backOut((t - tb) / 0.85) : 0);
    if (t >= TL.punch2) p = 1;
    const ti = impactOf(F.x) + (F.id % 3) * 0.04, hit = t >= TL.firstBomb && t < TL.punch2 || t >= TL.morning;
    const dead = hit && t >= ti;
    if (dead) {
      const tau = Math.max(0, t - ti);
      return <group key={F.id}>{SHARDS.map((s, k) => <Shard key={k} k={F.id} p={[F.x, 0, F.z]} tau={tau} s={{...s, ox: s.ox * (F.ry === 0 ? 1 : 0.6)}} />)}</group>;
    }
    if (p <= 0.001) return null;
    const lit = st.fakeOn * (0.92 + 0.08 * Math.sin(t * 9 + F.id));
    const shake = t > TL.firstBomb - 0.3 && t < TL.punch2 && !dead ? Math.sin(t * 60 + F.id) * 0.012 : 0;
    const mats = facadeMats(spec.shutter, F.i, lit);
    return (
      <group key={F.id} position={[F.x + shake, 0, F.z]} rotation={[0, F.ry, 0]}>
        <group rotation={[-(Math.PI / 2) * (1 - cl(p, 0, 1.12)), 0, 0]}>
          <mesh position={[0, F.h / 2, 0]} scale={[F.w, F.h, 0.14]} castShadow receiveShadow material={mats}><boxGeometry args={[1, 1, 1]} /></mesh>
          {/* chimney pots + back bracing: it is a stage flat */}
          {[-0.9, 0.8].map((cx, k) => <mesh key={k} position={[cx, F.h + 0.28, -0.05]} scale={[0.34, 0.6, 0.3]} castShadow><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#8a5a46')} attach="material" /></mesh>)}
          <mesh position={[-F.w * 0.32, F.h * 0.38, -0.62]} rotation={[0.55, 0, 0]} scale={[0.14, F.h * 0.82, 0.12]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#a8793f', {map: plank('#a8793f', 2)}, 'br')} attach="material" /></mesh>
          <mesh position={[F.w * 0.32, F.h * 0.38, -0.62]} rotation={[0.55, 0, 0]} scale={[0.14, F.h * 0.82, 0.12]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#a8793f', {map: plank('#a8793f', 2)}, 'br')} attach="material" /></mesh>
          <mesh position={[0, 0.06, -0.55]} scale={[F.w * 0.95, 0.12, 1.1]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#8a6232', {map: plank('#8a6232', 8, false)}, 'fl')} attach="material" /></mesh>
        </group>
      </group>);
  })}</>);
};
const FM: Record<string, THREE.Material[]> = {};
function facadeMats(shutter: string, i: number, lit: number) {
  const k = 'fm' + i; if (!FM[k]) {
    const side = toon('#a8793f', {map: plank('#a8793f', 4)}, 'fs'), back = toon('#9a6c38', {map: plank('#9a6c38', 6, false)}, 'fb');
    const front = lookToon({map: facadeTex(i), emissiveMap: facadeTex(i, true), emissive: new THREE.Color('#ffb04a'), emissiveIntensity: 0});
    FM[k] = [side, side, side, side, front, back];
  }
  (FM[k][4] as THREE.MeshToonMaterial).emissiveIntensity = lit * 2.1; void shutter; return FM[k];
}

// ------------------------------------------------------------------ real Paris: painted panorama in 3 depth layers
export const RealParis: React.FC<{st: WState; z?: number; cx?: number}> = ({st, z = -78, cx = 0}) => {
  const day = st.day, mode = day ? 'day' : 'dark';
  const layers = [{l: 2, dz: -30, y: 15}, {l: 1, dz: -12, y: 16.5}, {l: 0, dz: 0, y: 18}] as const;
  return (<>{layers.map(({l, dz, y}) => (
    <group key={l} position={[cx, y, z + dz]}>
      <mesh scale={[150, 37.5, 1]} renderOrder={-5 + (2 - l)}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={panoTex(l as 0 | 1 | 2, mode as any)} transparent alphaTest={0.02} fog toneMapped={false} /></mesh>
      {!day && st.realOn > 0.002 && <mesh position={[0, 0, 0.15]} scale={[150, 37.5, 1]} renderOrder={-4}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={panoTex(l as 0 | 1 | 2, 'lights')} transparent blending={THREE.AdditiveBlending} opacity={st.realOn * (0.9 + 0.1 * Math.sin(st.t * 3 + l))} depthWrite={false} fog={false} toneMapped={false} /></mesh>}
    </group>))}</>);
};
/** searchlight beams sweeping from the real city before the blackout */
export const Searchlights: React.FC<{t: number; on: boolean; z?: number}> = ({t, on, z = -60}) => {
  if (!on) return null;
  return (<>{[-34, -8, 22, 44].map((x, i) => { const a = Math.sin(t * 0.7 + i * 1.7) * 0.5 + (i % 2 ? 0.2 : -0.2);
    return <mesh key={i} position={[x + Math.sin(a) * 14, 15, z + 6]} rotation={[0, 0, -a]} scale={[3.2, 36, 1]} renderOrder={-3}><planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={glowTex()} color="#d8ecff" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh>; })}</>);
};

// ------------------------------------------------------------------ plywood train + factory + rails
const Flat: React.FC<{p: V3; w: number; h: number; map: THREE.Texture; mask?: THREE.Texture; lit: number; ry?: number; rx?: number; z?: number}> = ({p, w, h, map, mask, lit, ry = 0, rx = 0}) => {
  const m = useMemo(() => [toon('#a8793f', {map: plank('#a8793f', 9)}, 'ts'), toon('#a8793f', {map: plank('#a8793f', 9)}, 'ts'), toon('#a8793f', {map: plank('#a8793f', 9)}, 'ts'), toon('#a8793f', {map: plank('#a8793f', 9)}, 'ts'), null, toon('#9a6c38', {map: plank('#9a6c38', 6, false)}, 'tb')], []);
  const front = useMemo(() => lookToon({map, emissiveMap: mask, emissive: new THREE.Color('#ffb04a'), emissiveIntensity: 0, transparent: true, alphaTest: 0.5}), [map, mask]);
  front.emissiveIntensity = lit * 2.2; m[4] = front;
  return <group position={p} rotation={[rx, ry, 0]}><mesh position={[0, h / 2, 0]} scale={[w, h, 0.16]} castShadow material={m as any}><boxGeometry args={[1, 1, 1]} /></mesh>
    <mesh position={[0, h * 0.4, -0.5]} rotation={[0.5, 0, 0]} scale={[0.12, h * 0.8, 0.12]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#a8793f', {map: plank('#a8793f', 2)}, 'br')} attach="material" /></mesh></group>;
};
export const Rails: React.FC<{z?: number}> = ({z = -2.2}) => (<>
  {[-0.35, 0.35].map((dz) => <mesh key={dz} position={[0, 0.12, z + dz]} scale={[60, 0.07, 0.07]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#5a5a66')} attach="material" /></mesh>)}
  {Array.from({length: 60}, (_, k) => <mesh key={k} position={[-29.5 + k, 0.05, z]} scale={[0.28, 0.08, 1.1]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#6a4a2e')} attach="material" /></mesh>)}
</>);
export const trainX = (t: number, trains: number) => -34 + 36.5 * ease((t - (trains - 0.5)) / 2.6);
export const Train: React.FC<{st: WState; trains: number; z?: number}> = ({st, trains, z = -2.2}) => {
  if (st.t < TL.build || (st.t >= TL.firstBomb + 0.3 && !(st.t >= TL.punch2 && st.t < TL.morning))) return null;
  const x = st.t >= TL.punch2 || st.built >= 1 && st.t > TL.switch ? trainX(99, trains) : trainX(st.t, trains), glow = Math.max(st.trainGlow, st.fakeOn);
  const lit = st.t > TL.morning ? 0 : glow;
  if (x < -30) return null;
  return (<group position={[x, 0.18, z]}>
    <Flat p={[0, 0, 0]} w={3.9} h={1.46} map={trainTex('loco')} mask={trainMask('loco')} lit={lit} />
    <Flat p={[-4.1, 0, 0]} w={3.9} h={1.2} map={trainTex('car')} mask={trainMask('car')} lit={lit} />
    <Flat p={[-8.2, 0, 0]} w={3.9} h={1.2} map={trainTex('car')} mask={trainMask('car')} lit={lit} />
  </group>);
};
export const Factory: React.FC<{st: WState; factories: number; p?: V3}> = ({st, factories, p = [-16.8, 0, -3.6]}) => {
  const t = st.t; let pr = t < TL.build ? 1 : t < TL.switch ? backOut((t - (factories - 0.15)) / 0.9) : 1; if (t >= TL.punch2 && t < TL.morning) pr = 1;
  const ti = TL.firstBomb + 0.7; if ((t >= ti && t < TL.punch2) || t >= TL.morning) return <group>{SHARDS.slice(0, 14).map((s, k) => <Shard key={k} k={99} p={p} tau={Math.max(0, t - ti)} s={{...s, ox: s.ox * 1.6}} />)}</group>;
  if (pr <= 0.001) return null;
  const lit = st.fakeOn * 0.95 + (t >= factories + 0.4 && t < TL.switch ? 0.7 : 0);
  const smoke = t >= factories + 0.3 && t < TL.firstBomb ;
  return (<group position={p} rotation={[0, 0.5, 0]}>
    <group rotation={[-(Math.PI / 2) * (1 - cl(pr, 0, 1.1)), 0, 0]}>
      <Flat p={[0, 0, 0]} w={6.2} h={4.1} map={factoryTex()} mask={factoryTex(true)} lit={lit} />
    </group>
    {smoke && Array.from({length: 9}, (_, k) => { const ph = ((t * 0.5 + k / 9) % 1), cx = [-2.2, 0.0, 2.2][k % 3]; return (
      <mesh key={k} position={[cx + Math.sin(ph * 6 + k) * 0.4 + ph * 1.2, 3.6 + ph * 3.2, 0.3]} scale={[0.8 + ph * 1.8, 0.8 + ph * 1.8, 1]} onUpdate={(m) => m.lookAt(0, 3, 40)}><planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={puffTex('smoke')} color="#d8d0e0" transparent opacity={0.55 * (1 - ph)} depthWrite={false} /></mesh>); })}
  </group>);
};

// ------------------------------------------------------------------ gate sign, switch box, lamps, crates
export const GateSign: React.FC<{t: number; p?: V3}> = ({t, p = [0.4, 0, 1.1]}) => {
  if (t < TL.nick || t >= TL.bombers) return null;
  const k = backOut((t - (TL.nick + 1.3)) / 0.3); if (k <= 0) return null;
  return (<group position={p} scale={[k, k, k]}>
    {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 1.25, 0]} scale={[0.2, 2.5, 0.2]} castShadow><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#7a5230', {map: plank('#7a5230', 9)}, 'po')} attach="material" /></mesh>)}
    <mesh position={[0, 2.25, 0.02]} scale={[4.0, 0.9, 0.14]} castShadow><boxGeometry args={[1, 1, 1]} /><meshToonMaterial attach="material" map={signTex(['DOLLHOUSE MAN'])} /></mesh>
    {[-1.9, 1.9].map((x) => <group key={x} position={[x, 2.0, 0.3]}><mesh scale={[0.2, 0.26, 0.2]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color={new THREE.Color('#ffc870').multiplyScalar(2.2)} /></mesh><mesh scale={[1.6, 1.6, 1]} onUpdate={(m) => m.lookAt(0, 2, 40)}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={glowTex()} color="#ffb860" transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh></group>)}
  </group>);
};
export const SwitchBox: React.FC<{t: number; p?: V3}> = ({t, p = [2.6, 0, 4.4]}) => {
  const a = ease((t - TL.flip) / 0.22), lever = -0.9 + a * 1.8, spark = t > TL.flip && t < TL.flip + 0.4;
  return (<group position={p} rotation={[0, -0.35, 0]}>
    <mesh position={[0, 0.2, 0]} scale={[0.6, 0.4, 0.5]} castShadow><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#8a6238', {map: plank('#8a6238', 7, false)}, 'cr')} attach="material" /></mesh>
    <mesh position={[0, 0.72, 0]} scale={[0.5, 0.5, 0.16]} castShadow><boxGeometry args={[1, 1, 1]} /><meshToonMaterial attach="material" map={boxTex()} /></mesh>
    <mesh position={[0, 0.45, 0.04]} scale={[0.08, 0.1, 0.08]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#2a2a30')} attach="material" /></mesh>
    <group position={[0, 0.74, 0.12]} rotation={[0, 0, lever]}>
      <mesh position={[0, 0.2, 0]} scale={[0.045, 0.4, 0.045]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#c9a040', {}, 'lv')} attach="material" /></mesh>
      <mesh position={[0, 0.42, 0]} scale={[0.11, 0.11, 0.11]}><sphereGeometry args={[1, 10, 8]} /><primitive object={toon('#b2262c', {}, 'kn')} attach="material" /></mesh></group>
    {spark && <mesh position={[0, 0.76, 0.2]} scale={[1.2, 1.2, 1]} onUpdate={(m) => m.lookAt(0, 1, 40)}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={glowTex()} color="#fff0b0" transparent opacity={1 - (t - TL.flip) / 0.4} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh>}
  </group>);
};
export const Lamp: React.FC<{p: V3; on: number}> = ({p, on}) => (<group position={p}>
  <mesh position={[0, 1.1, 0]} scale={[0.07, 2.2, 0.07]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#2a2a34')} attach="material" /></mesh>
  <mesh position={[0, 2.3, 0]} scale={[0.26, 0.34, 0.26]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color={new THREE.Color('#ffcf80').multiplyScalar(0.3 + on * 2.4)} /></mesh>
  {on > 0.01 && <mesh position={[0, 2.3, 0.1]} scale={[2.2, 2.2, 1]} onUpdate={(m) => m.lookAt(0, 2, 40)}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={glowTex()} color="#ffb860" transparent opacity={0.6 * on} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh>}
</group>);
export const Crate: React.FC<{p: V3; s?: V3; ry?: number}> = ({p, s = [0.6, 0.5, 0.6], ry = 0}) => (<mesh position={[p[0], p[1] + s[1] / 2, p[2]]} rotation={[0, ry, 0]} scale={s} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#b58a4c', {map: plank('#b58a4c', 12)}, 'cr2')} attach="material" /></mesh>);
export const Smoke: React.FC<{p: V3; t: number; t0: number; n?: number; fire?: boolean; r?: number; cam: THREE.Vector3}> = ({p, t, t0, n = 7, fire = false, r = 1.2, cam}) => {
  if (t < t0) return null;
  return (<>{Array.from({length: n}, (_, k) => { const ph = ((t * 0.35 + k / n) % 1), a = k * 2.4, age = t - t0, grow = cl(age / 1.5);
    return <mesh key={k} position={[p[0] + Math.cos(a) * r * 0.5 * (0.4 + ph), p[1] + 0.3 + ph * 4.2, p[2] + Math.sin(a) * r * 0.4]} scale={[(1.4 + ph * 3.2) * grow, (1.4 + ph * 3.2) * grow, 1]} onUpdate={(m) => m.lookAt(cam)}>
      <planeGeometry args={[1, 1]} /><meshBasicMaterial map={puffTex('smoke')} color={t >= TL.morning ? '#5a5462' : '#c4bdd0'} transparent opacity={0.95 * (1 - ph) * grow} depthWrite={false} /></mesh>; })}
    {fire && Array.from({length: 3}, (_, k) => <mesh key={'f' + k} position={[p[0] + (k - 1) * 0.5, p[1] + 0.4 + Math.abs(Math.sin(t * 9 + k)) * 0.3, p[2]]} scale={[1.2, 1.5, 1]} onUpdate={(m) => m.lookAt(cam)}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={puffTex('fire')} color="#ff9a3a" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh>)}
  </>);
};
