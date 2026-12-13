// ENGINE kit "dollhouse" - interiors/exteriors for the generals' war room, the toy dollhouse model, and the dark house with the porch bulb.
import React from 'react';
import * as THREE from 'three';
import {toon, G, V3, Ground} from './field';
import {facadeTex, mapTex, flagTex, windowNight, wallpaper, parquet, plank, glowTex, signTex, rnd, cv, tex} from './paint';
import {lookToon} from '../../look/look';

const B = (p: V3, s: V3, mat: THREE.Material | string, rot: V3 = [0, 0, 0], cast = true) =>
  <mesh position={p} scale={s} rotation={rot} castShadow={cast} receiveShadow><boxGeometry args={[1, 1, 1]} />{typeof mat === 'string' ? <primitive object={toon(mat)} attach="material" /> : <primitive object={mat} attach="material" />}</mesh>;
const add = (c: V3, p: V3): V3 => [c[0] + p[0], c[1] + p[1], c[2] + p[2]];
const sprite = (p: V3, s: number, col: string, op: number, k: string) => <mesh key={k} position={p} scale={[s, s, 1]} onUpdate={(m) => m.lookAt(p[0], p[1], p[2] + 40)}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={glowTex()} color={col} transparent opacity={op} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></mesh>;
const portrait = () => { const k = '__portrait'; const W = window as any; return (W[k] ??= (() => { const c = cv(160, 200), g = c.getContext('2d')!, r = rnd(9); g.fillStyle = '#3a3a52'; g.fillRect(0, 0, 160, 200); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * 160, r() * 200, 40, 3); }
  g.fillStyle = '#7088b0'; g.beginPath(); g.moveTo(20, 200); g.lineTo(30, 130); g.lineTo(130, 130); g.lineTo(140, 200); g.fill(); g.fillStyle = '#f0dcc4'; g.beginPath(); g.ellipse(80, 90, 32, 38, 0, 0, 7); g.fill(); g.fillStyle = '#b2262c'; g.fillRect(50, 44, 60, 22); g.fillStyle = '#d8b040'; g.fillRect(50, 58, 60, 6); g.fillStyle = '#d0c8d0'; g.beginPath(); g.ellipse(80, 108, 22, 8, 0, 0, 7); g.fill(); g.fillStyle = '#241726'; g.fillRect(66, 86, 6, 5); g.fillRect(88, 86, 6, 5); return tex(c); })()) as THREE.Texture; };

/** toy dollhouse: a plywood Haussmann house, front facade painted + glowing windows */
export const ToyDollhouse: React.FC<{p: V3; s?: number; lit?: number; ry?: number}> = ({p, s = 1, lit = 1, ry = 0}) => {
  const m = React.useMemo(() => { const side = toon('#b58a4c', {map: plank('#b58a4c', 3)}, 'tdh'); const front = lookToon({map: facadeTex(0), emissiveMap: facadeTex(0, true), emissive: new THREE.Color('#ffb04a'), emissiveIntensity: 0}); return [side, side, toon('#4c5870'), side, front, side]; }, []);
  (m[4] as THREE.MeshToonMaterial).emissiveIntensity = lit * 1.8;
  return (<group position={p} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.55, 0]} scale={[0.72, 1.08, 0.5]} castShadow material={m as any}><boxGeometry args={[1, 1, 1]} /></mesh>
    {B([0, 0.04, 0.02], [0.95, 0.08, 0.7], '#8a6232')}
    {B([-0.18, 1.2, 0], [0.1, 0.18, 0.1], '#8a5a46')}{B([0.16, 1.2, 0], [0.1, 0.18, 0.1], '#8a5a46')}
  </group>);
};

export const ROOM_C: V3 = [-160, 0, 0];
/** the generals' war room: wallpaper, window onto a moonlit Paris, flags, long map table with the toy dollhouse, chandelier, chairs */
export const Room: React.FC<{c?: V3; t: number}> = ({c = ROOM_C, t}) => {
  const wp = React.useMemo(() => toon('#ffffff', {map: wallpaper()}, 'wp'), []);
  const wood = toon('#6a4426', {map: plank('#6a4426', 17, false)}, 'rw');
  const chairs: V3[] = [[-1.6, 0, -1.25], [1.6, 0, -1.25]];
  const flick = 0.92 + 0.08 * Math.sin(t * 13) * Math.sin(t * 5.3);
  return (<group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={add(c, [0, 0, 0.5])} receiveShadow><planeGeometry args={[10.4, 9.2]} /><primitive object={toon('#ffffff', {map: parquet()}, 'pq')} attach="material" /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={add(c, [0, 3.8, 0.5])}><planeGeometry args={[10.4, 9.2]} /><primitive object={toon('#3a2616')} attach="material" /></mesh>
    {/* back wall around the window */}
    {B(add(c, [-3.35, 1.9, -3.7]), [3.7, 3.8, 0.2], wp)}{B(add(c, [3.35, 1.9, -3.7]), [3.7, 3.8, 0.2], wp)}{B(add(c, [0, 3.4, -3.7]), [3.0, 0.8, 0.2], wp)}{B(add(c, [0, 0.45, -3.7]), [3.0, 0.9, 0.2], wp)}
    <mesh position={add(c, [-5.1, 1.9, 0.5])} rotation={[0, Math.PI / 2, 0]} scale={[9.2, 3.8, 1]}><planeGeometry args={[1, 1]} /><primitive object={wp} attach="material" /></mesh>
    <mesh position={add(c, [5.1, 1.9, 0.5])} rotation={[0, -Math.PI / 2, 0]} scale={[9.2, 3.8, 1]}><planeGeometry args={[1, 1]} /><primitive object={wp} attach="material" /></mesh>
    <mesh position={add(c, [0, 0, 0])} scale={70} renderOrder={-30}><sphereGeometry args={[1, 16, 10]} /><meshBasicMaterial color="#1c1624" side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
    {/* wainscot + rail */ B(add(c, [0, 0.55, -3.58]), [10.2, 1.1, 0.08], wood)}{B(add(c, [-4.98, 0.55, 0.5]), [0.08, 1.1, 9.0], wood)}{B(add(c, [4.98, 0.55, 0.5]), [0.08, 1.1, 9.0], wood)}
    {/* window: night view + frame + muntins + curtains */}
    <mesh position={add(c, [0, 1.95, -3.82])} scale={[2.6, 2.3, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={windowNight()} toneMapped={false} /></mesh>
    {B(add(c, [0, 1.95, -3.62]), [0.07, 2.3, 0.06], '#efe6d0')}{B(add(c, [0, 1.95, -3.62]), [2.6, 0.07, 0.06], '#efe6d0')}{B(add(c, [-1.3, 1.95, -3.62]), [0.12, 2.4, 0.1], '#efe6d0')}{B(add(c, [1.3, 1.95, -3.62]), [0.12, 2.4, 0.1], '#efe6d0')}{B(add(c, [0, 3.12, -3.62]), [2.7, 0.12, 0.1], '#efe6d0')}{B(add(c, [0, 0.82, -3.58]), [2.7, 0.14, 0.18], '#efe6d0')}
    {[-1.75, 1.75].map((x) => <React.Fragment key={x}>{B(add(c, [x, 1.9, -3.5]), [0.62, 2.6, 0.14], '#8a1f2c')}{B(add(c, [x, 3.28, -3.45]), [0.7, 0.12, 0.2], '#d8b040')}</React.Fragment>)}
    {/* flags + portraits */}
    {[-3.6, 3.6].map((x) => <group key={x}>{B(add(c, [x, 1.9, -3.55]), [0.05, 2.6, 0.05], '#d8b040')}<mesh position={add(c, [x, 2.2, -3.5])} scale={[0.7, 1.3, 1]}><planeGeometry args={[1, 1]} /><meshToonMaterial map={flagTex()} side={THREE.DoubleSide} /></mesh></group>)}
    {[-3.0, 3.0].map((z, i) => <group key={z}>{B(add(c, [i ? 4.95 : -4.95, 2.1, z]), [0.08, 1.15, 0.9], '#d8b040')}<mesh position={add(c, [i ? 4.9 : -4.9, 2.1, z])} rotation={[0, i ? -Math.PI / 2 : Math.PI / 2, 0]} scale={[0.76, 0.98, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={portrait()} /></mesh></group>)}
    {/* the long map table */}
    {B(add(c, [0, 0.66, 0]), [4.6, 0.09, 1.6], '#5a381e')}
    {[[-2.15, -0.7], [2.15, -0.7], [-2.15, 0.7], [2.15, 0.7]].map(([x, z], i) => <React.Fragment key={i}>{B(add(c, [x, 0.31, z]), [0.14, 0.62, 0.14], '#4a2c16')}</React.Fragment>)}
    <mesh position={add(c, [0, 0.712, 0])} rotation={[-Math.PI / 2, 0, 0]} scale={[3.8, 1.3, 1]}><planeGeometry args={[1, 1]} /><meshToonMaterial map={mapTex()} /></mesh>
    <ToyDollhouse p={add(c, [-0.9, 0.71, 0.05])} s={0.82} lit={flick} ry={0.2} />
    {/* oil lamp, ink pot, pins */}
    {B(add(c, [1.55, 0.78, -0.2]), [0.16, 0.16, 0.16], '#c9a040')}<mesh position={add(c, [1.55, 0.95, -0.2])} scale={[0.14, 0.2, 0.14]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={new THREE.Color('#ffd890').multiplyScalar(2.4 * flick)} toneMapped={false} /></mesh>
    {sprite(add(c, [1.55, 0.98, -0.1]), 1.1, '#ffb860', 0.75 * flick, 'lamp')}
    {B(add(c, [0.9, 0.76, 0.5]), [0.1, 0.1, 0.1], '#1a1a22')}
    {chairs.map((p, i) => <group key={i} position={add(c, p)} rotation={[0, p[2] > 0 ? Math.PI : 0, 0]}>{B([0, 0.34, 0], [0.5, 0.07, 0.5], '#7a2430')}{B([0, 0.62, p[2] > 0 ? -0.22 : -0.22], [0.5, 0.55, 0.07], '#5a1c26')}{[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], k) => <React.Fragment key={k}>{B([x, 0.16, z], [0.06, 0.32, 0.06], '#3a2616', [0, 0, 0], false)}</React.Fragment>)}</group>)}
    {/* chandelier */}
    <group position={add(c, [0, 3.0, 0])}>
      {B([0, 0.4, 0], [0.04, 0.8, 0.04], '#3a2a1a', [0, 0, 0], false)}
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.7, 0.05, 8, 24]} /><primitive object={toon('#c9a040', {}, 'ch')} attach="material" /></mesh>
      {Array.from({length: 6}, (_, k) => { const a = k * Math.PI / 3; return <React.Fragment key={k}>{B([Math.cos(a) * 0.7, 0.14, Math.sin(a) * 0.7], [0.06, 0.24, 0.06], '#efe6d0', [0, 0, 0], false)}
        <mesh position={[Math.cos(a) * 0.7, 0.3, Math.sin(a) * 0.7]} scale={[0.07, 0.12, 0.07]}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color={new THREE.Color('#ffd890').multiplyScalar(2.6 * flick)} toneMapped={false} /></mesh></React.Fragment>; })}
      {sprite([0, 0.2, 0], 4.2, '#ffb860', 0.5 * flick, 'chg')}
    </group>
    <pointLight position={add(c, [0, 2.8, 0])} intensity={20 * flick} distance={12} decay={1.5} color="#ffc878" />
    <pointLight position={add(c, [0, 2.2, -3.0])} intensity={6} distance={7} decay={1.6} color="#7f9cff" />
  </group>);
};

/** the dark suburban house: windows lit until the lights go out, porch with a bulb, picket fence, yard */
export const HOUSE_C: V3 = [320, 0, 0];
export const lightsInside = (t: number) => (t < 40.83 ? 1 - (t > 40.76 ? (t - 40.76) / 0.07 : 0) : 0);
export const House: React.FC<{c?: V3; t: number}> = ({c = HOUSE_C, t}) => {
  const lit = lightsInside(t);
  const cl = toon('#d9c9a0', {map: plank('#d9c9a0', 6, false)}, 'hw'), roof = toon('#4a4e66', {}, 'hr');
  const win = (x: number, k: string) => <group key={k} position={add(c, [x, 1.5, -2.62])}>
    {B([0, 0, 0], [1.0, 1.2, 0.06], '#f2ead6')}
    <mesh position={[0, 0, 0.04]} scale={[0.82, 1.02, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color={new THREE.Color(lit > 0.01 ? '#ffc874' : '#0e1226').multiplyScalar(lit > 0.01 ? 0.5 + lit * 1.6 : 1)} toneMapped={false} /></mesh>
    {B([0, 0, 0.06], [0.05, 1.02, 0.03], '#f2ead6')}{B([0, 0, 0.06], [0.82, 0.05, 0.03], '#f2ead6')}
    {B([-0.62, 0, 0.04], [0.26, 1.2, 0.05], '#3c5c78')}{B([0.62, 0, 0.04], [0.26, 1.2, 0.05], '#3c5c78')}
  </group>;
  return (<group>
    <Ground c={c} night road={false} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={add(c, [0, 0.01, 1.2])}><planeGeometry args={[60, 2.4]} /><primitive object={toon('#7a6a52')} attach="material" /></mesh>
    {B(add(c, [0, 1.5, -4.4]), [6.4, 3.0, 3.6], cl)}
    {B(add(c, [-1.6, 3.55, -4.4]), [3.9, 0.12, 4.0], roof, [0, 0, 0.62])}{B(add(c, [1.6, 3.55, -4.4]), [3.9, 0.12, 4.0], roof, [0, 0, -0.62])}
    {B(add(c, [0, 3.03, -2.58]), [6.0, 1.3, 0.1], cl)}
    {B(add(c, [2.1, 4.2, -5.2]), [0.5, 1.2, 0.5], '#8a4a3a')}
    {win(-2.1, 'w1')}{win(2.1, 'w2')}
    {/* door + porch */}
    {B(add(c, [-0.3, 1.0, -2.6]), [0.95, 2.0, 0.08], '#6a3a2a')}{B(add(c, [-0.3, 1.0, -2.55]), [1.1, 2.1, 0.05], '#f2ead6')}
    <mesh position={add(c, [-0.02, 1.0, -2.5])} scale={[0.07, 0.07, 0.07]}><sphereGeometry args={[1, 8, 6]} /><primitive object={toon('#d8b040')} attach="material" /></mesh>
    {B(add(c, [-0.3, 0.1, -1.7]), [2.6, 0.2, 1.7], '#9a8a70')}{B(add(c, [-0.3, 2.35, -1.7]), [2.8, 0.12, 1.9], roof, [0.12, 0, 0])}
    {[-1.5, 0.9].map((x) => <React.Fragment key={x}>{B(add(c, [x, 1.2, -0.92]), [0.14, 2.3, 0.14], '#f2ead6')}</React.Fragment>)}
    {/* picket fence + bushes + mailbox */}
    {Array.from({length: 27}, (_, k) => <React.Fragment key={k}>{Math.abs(-6.5 + k * 0.5) > 0.7 || true ? B(add(c, [-6.5 + k * 0.5, 0.4, 0.5]), [0.14, 0.8, 0.05], '#f2ead6', [0, 0, 0], false) : null}</React.Fragment>)}
    {B(add(c, [0, 0.6, 0.5]), [13.4, 0.07, 0.05], '#f2ead6', [0, 0, 0], false)}{B(add(c, [0, 0.25, 0.5]), [13.4, 0.07, 0.05], '#f2ead6', [0, 0, 0], false)}
    {[[-3.2, 0.5], [3.4, 0.5], [-4.6, -0.5], [4.8, -0.6]].map(([x, z], i) => <mesh key={i} position={add(c, [x, 0.4, z - 1.2])} scale={[0.9, 0.8, 0.8]} castShadow><sphereGeometry args={[1, 10, 8]} /><primitive object={toon('#35603a')} attach="material" /></mesh>)}
    {B(add(c, [4.4, 0.9, 0.9]), [0.08, 1.2, 0.08], '#5a3a22')}{B(add(c, [4.4, 1.5, 0.9]), [0.5, 0.3, 0.3], '#b2262c')}
    {sprite(add(c, [-0.3, 2.0, -1.9]), 0, '#000', 0, 'x')}
  </group>);
};
export const BULB_P: V3 = [HOUSE_C[0] - 0.3, 2.15, HOUSE_C[2] - 1.5];
void G; void signTex;
