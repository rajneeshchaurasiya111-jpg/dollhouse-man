// ENGINE kit "dollhouse" - things in the air: toon biplane (cockpits for 2 seated characters), flying bombers, falling bombs, explosions,
// blast light, cloud / earth-below backdrop for the cockpit zone, porch bulb + moth swarm.
import React from 'react';
import * as THREE from 'three';
import {toon, cl, ease, V3, BOMBS, TL, wstate} from './field';
import {glowTex, puffTex, wingTex, fuselageTex, mothTex, rnd} from './paint';

const bx = (p: V3, s: V3, mat: THREE.Material | string, rot: V3 = [0, 0, 0], cast = true) =>
  <mesh position={p} scale={s} rotation={rot} castShadow={cast}><boxGeometry args={[1, 1, 1]} />{typeof mat === 'string' ? <primitive object={toon(mat)} attach="material" /> : <primitive object={mat} attach="material" />}</mesh>;
const GREY = '#4a4458', DARK = '#26222e', WOOD = '#8a5a30';

/** biplane facing +x. Cockpit floor y = 0 at x = 0.5 (front seat) and x = -0.75 (rear seat). Origin = cockpit floor level, centre line. */
export const Plane: React.FC<{p?: V3; ry?: number; rz?: number; t: number; s?: number; spin?: number}> = ({p = [0, 0, 0], ry = 0, rz = 0, t, s = 1, spin = 40}) => {
  const wm = React.useMemo(() => [toon(GREY), toon(GREY), toon('#6a6678', {map: wingTex()}, 'wt'), toon('#6a6678', {map: wingTex()}, 'wb'), toon(GREY), toon(GREY)], []);
  const fm = React.useMemo(() => [toon(GREY), toon(GREY), toon(GREY), toon(GREY), new THREE.MeshToonMaterial({map: fuselageTex()}), new THREE.MeshToonMaterial({map: fuselageTex()})], []);
  const a = t * spin;
  return (<group position={p} rotation={[0, ry, rz]} scale={s}>
    <mesh position={[-0.3, 0.1, 0]} scale={[4.6, 0.9, 0.74]} castShadow material={fm as any}><boxGeometry args={[1, 1, 1]} /></mesh>
    {bx([-3.6, 0.2, 0], [2.6, 0.55, 0.38], GREY)}
    {bx([-4.75, 0.95, 0], [0.8, 1.05, 0.08], '#c8282c')}
    {bx([-4.55, 0.38, 0], [0.9, 0.07, 1.9], GREY)}
    <mesh position={[2.35, 0.12, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.86, 0.85, 0.86]} castShadow><cylinderGeometry args={[0.5, 0.5, 1, 18]} /><primitive object={toon('#6a6678', {}, 'cow')} attach="material" /></mesh>
    <mesh position={[2.85, 0.12, 0]} scale={[0.22, 0.22, 0.22]}><sphereGeometry args={[1, 12, 10]} /><primitive object={toon('#d8b040', {}, 'hub')} attach="material" /></mesh>
    <group position={[2.9, 0.12, 0]} rotation={[a, 0, 0]}>{bx([0, 0, 0], [0.09, 0.2, 2.1], WOOD, [0, 0, 0], false)}</group>
    <mesh position={[2.88, 0.12, 0]} rotation={[0, Math.PI / 2, 0]} scale={[2.1, 2.1, 1]}><circleGeometry args={[0.5, 24]} /><meshBasicMaterial color="#cfd6ea" transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    {/* wings: upper + lower, struts */}
    <mesh position={[0.35, 2.05, 0]} scale={[1.35, 0.1, 6.4]} castShadow material={wm as any}><boxGeometry args={[1, 1, 1]} /></mesh>
    <mesh position={[0.3, -0.3, 0]} scale={[1.2, 0.1, 5.8]} castShadow material={wm as any}><boxGeometry args={[1, 1, 1]} /></mesh>
    {[-1.6, 1.6, -2.7, 2.7].map((z, i) => <React.Fragment key={i}>{bx([0.95, 0.88, z], [0.07, 2.35, 0.07], WOOD, [0, 0, 0], false)}{bx([-0.25, 0.88, z], [0.07, 2.35, 0.07], WOOD, [0, 0, 0], false)}</React.Fragment>)}
    {[-0.34, 0.34].map((z) => bx([0.55, 1.2, z], [0.07, 1.7, 0.07], WOOD, [0, 0, 0], false))}
    {/* undercarriage */}
    {[-0.55, 0.55].map((z) => <React.Fragment key={z}>
      <mesh position={[1.15, -0.95, z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.66, 0.1, 0.66]} castShadow><cylinderGeometry args={[0.5, 0.5, 1, 16]} /><primitive object={toon('#2a2a30', {}, 'wh')} attach="material" /></mesh>
      {bx([1.0, -0.5, z * 0.9], [0.06, 0.9, 0.06], DARK, [0, 0, 0.25], false)}</React.Fragment>)}
    {bx([1.15, -0.95, 0], [0.06, 0.06, 1.2], DARK, [0, 0, 0], false)}
    {/* cockpit rims + dark openings */}
    {[0.5, -0.75].map((x, i) => <React.Fragment key={i}>{bx([x, 0.58, 0], [0.82, 0.08, 0.8], '#3a2a1e', [0, 0, 0], false)}
      <mesh position={[x, 0.565, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.64, 0.6, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color="#16121c" /></mesh></React.Fragment>)}
    {bx([1.3, 0.85, 0], [0.06, 0.5, 0.7], '#9ac4d8', [0, 0, -0.5], false)}
  </group>);
};

/** a flock of bombers crossing the field at story time t (also orbiting as moths around the lit fake city in the punch2 metaphor) */
export const planeAt = (j: number, t: number): {p: V3; ry: number; rz: number} => {
  if (t >= TL.punch2 && t < TL.morning) { const k = (t - TL.punch2), a = k * 0.95 + j * (Math.PI * 2 / 7), r = 15 + (j % 3) * 2.2; return {p: [Math.cos(a) * r, 15 + (j % 3) * 2.2 + Math.sin(a * 2) * 0.8, -3 + Math.sin(a) * r * 0.7], ry: -a - Math.PI / 2 + Math.PI / 2, rz: 0.35}; }
  const off = [0, -14, -26][j % 3], z = [-3, 4, 0][j % 3], y = [17, 19, 15][j % 3];
  if (t >= TL.flyhome) return {p: [-26 + 17 * (t - 33.4) + off, y + (t - TL.flyhome) * 2, z], ry: 0, rz: 0.1};
  return {p: [-26 + 17 * (t - 33.4) + off, y, z], ry: 0, rz: 0};
};
export const Bombers: React.FC<{t: number; n?: number}> = ({t, n = 3}) => (<>{Array.from({length: n}, (_, j) => { const q = planeAt(j, t); return <Plane key={j} t={t} p={q.p} ry={q.ry} rz={q.rz} s={1} />; })}</>);
/** high flyers over real Paris, before the blackout (small, far) */
export const FarBombers: React.FC<{t: number; z?: number}> = ({t, z = -48}) => (<>{[0, 1, 2, 3].map((j) => { const x = -70 + ((t - 13.3) * 7 + j * 22) % 150; return <Plane key={j} t={t} p={[x, 21 + (j % 2) * 4, z - j * 3]} s={1.6} />; })}</>);

// ------------------------------------------------------------------ bombs + explosions
export const bombPos = (b: (typeof BOMBS)[number], t: number): V3 | null => {
  const k = (t - b.launch) / b.flight; if (k < 0 || k > 1) return null;
  const q = planeAt(b.plane, b.launch), y0 = q.p[1] - 0.6;
  return [q.p[0] + (b.tx - q.p[0]) * k, y0 * (1 - k * k), q.p[2] + (b.tz - q.p[2]) * k];
};
export const Bombs: React.FC<{t: number}> = ({t}) => (<>{BOMBS.map((b, i) => { const p = bombPos(b, t); if (!p) return null; const k = (t - b.launch) / b.flight;
  return <group key={i} position={p} rotation={[Math.PI * 0.5 * (0.2 + k * 0.8) * 0 + 0.25, 0, Math.PI / 2 - 0.3 - k * 1.1]}>
    <mesh scale={[0.7, 0.26, 0.26]} castShadow><sphereGeometry args={[1, 12, 8]} /><primitive object={toon('#26242c', {}, 'bomb')} attach="material" /></mesh>
    {bx([-0.6, 0, 0], [0.3, 0.04, 0.36], '#b2262c', [0, 0, 0], false)}{bx([-0.6, 0, 0], [0.3, 0.36, 0.04], '#b2262c', [0, 0, 0], false)}
    <mesh position={[-2.2, 0, 0]} scale={[3.4, 0.18, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color="#ffe0a0" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh>
  </group>; })}</>);
const Spr: React.FC<{p: V3; s: number; tex: THREE.Texture; col: string; op: number; cam: THREE.Vector3; add?: boolean}> = ({p, s, tex, col, op, cam, add = true}) => op <= 0.003 ? null :
  <mesh position={p} scale={[s, s, 1]} onUpdate={(m) => m.lookAt(cam)} renderOrder={3}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={tex} color={col} transparent opacity={op} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} depthWrite={false} fog={false} toneMapped={false} /></mesh>;
export const Explosions: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => (<>{BOMBS.map((b, i) => { const a = t - b.hit; if (a < 0 || a > 2.6) return null; const p: V3 = [b.tx, 0.6, b.tz];
  return <group key={i}>
    <Spr p={[p[0], 2, p[2] + 0.5]} s={18} tex={glowTex()} col="#fff6d0" op={Math.max(0, 1 - a / 0.2)} cam={cam} />
    <Spr p={[p[0], 1.6 + a * 2, p[2]]} s={3 + 8 * ease(a / 0.6)} tex={puffTex('fire')} col="#ff9a3a" op={1 - ease((a - 0.1) / 1.1)} cam={cam} />
    <Spr p={[p[0], 2.4 + a * 3.2, p[2]]} s={2 + 6 * ease(a / 0.9)} tex={puffTex('smoke')} col="#6a6470" op={0.8 * (1 - ease((a - 0.6) / 1.9))} cam={cam} add={false} />
    <mesh position={[p[0], 0.1, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[1 + a * 14, 1 + a * 14, 1]}><ringGeometry args={[0.8, 1, 40]} /><meshBasicMaterial color="#ffe0a0" transparent opacity={Math.max(0, 0.7 - a * 1.4)} depthWrite={false} side={THREE.DoubleSide} fog={false} /></mesh>
  </group>; })}</>);
/** the blast light: always mounted (no shader recompiles), intensity from the live explosions */
export const BlastLight: React.FC<{t: number}> = ({t}) => { let I = 0, x = 0, n = 0; for (const b of BOMBS) { const a = t - b.hit; if (a >= 0 && a < 1.2) { I += 120 * Math.exp(-a * 4); x += b.tx; n++; } }
  return <pointLight position={[n ? x / n : 0, 5, -3]} intensity={I} distance={46} decay={1.6} color="#ff9a50" />; };
/** lights of the fake city as real point lights (when lit) so the field around it glows warm */
export const CityGlow: React.FC<{on: number}> = ({on}) => <><pointLight position={[0, 3.2, -3]} intensity={26 * on} distance={30} decay={1.5} color="#ffb860" /><pointLight position={[-9, 3, -2]} intensity={12 * on} distance={18} decay={1.5} color="#ffa850" /><pointLight position={[9, 3, -2]} intensity={12 * on} distance={18} decay={1.5} color="#ffa850" /></>;

// ------------------------------------------------------------------ cockpit-zone backdrop: parallax clouds, wind streaks, the earth far below
export const Clouds: React.FC<{c: V3; t: number; speed?: number}> = ({c, t, speed = 26}) => {
  const r = React.useMemo(() => { const q = rnd(88); return Array.from({length: 38}, () => ({x: q() * 160 - 80, y: q() * 20 - 12, z: q() * 40 - 22, s: 3 + q() * 8, op: 0.25 + q() * 0.4, k: 0.6 + q() * 0.7})); }, []);
  return (<>
    {r.map((q, i) => { const x = ((q.x - t * speed * q.k + 80) % 160 + 160) % 160 - 80; return <mesh key={i} position={[c[0] + x, c[1] + q.y, c[2] + q.z]} scale={[q.s * 1.9, q.s, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={puffTex('cloud')} color="#aeb8e8" transparent opacity={q.op} depthWrite={false} fog={false} /></mesh>; })}
    {Array.from({length: 16}, (_, i) => { const q = rnd(i * 31 + 5), x = ((q() * 60 - t * speed * 1.6 * (0.8 + q() * 0.5)) % 60 + 60) % 60 - 30; return <mesh key={'w' + i} position={[c[0] + x, c[1] + q() * 4 - 1.5, c[2] + 2.5 + q() * 3]} scale={[1.8 + q() * 2.6, 0.03, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color="#e8ecff" transparent opacity={0.4} depthWrite={false} fog={false} /></mesh>; })}
  </>);
};
export const EarthBelow: React.FC<{c: V3; t: number; cam: THREE.Vector3}> = ({c, t, cam}) => {
  const st = wstate(t), burning = t >= TL.flyhome;
  const dots = React.useMemo(() => { const q = rnd(12); return Array.from({length: 90}, () => ({x: q() * 240 - 120, z: q() * 120 - 90, s: 0.4 + q() * 0.9})); }, []);
  const gx = ((-30 + t * 0) ), fire = burning ? 0.8 + 0.2 * Math.sin(t * 11) : 0;
  return (<>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[c[0], c[1] - 46, c[2] - 20]}><planeGeometry args={[520, 360]} /><meshBasicMaterial color="#0e1428" fog={false} toneMapped={false} /></mesh>
    {dots.map((d, i) => <mesh key={i} position={[c[0] + ((d.x + t * 0 + 120) % 240) - 120, c[1] - 45.5, c[2] + d.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[d.s, d.s, 1]}><circleGeometry args={[1, 8]} /><meshBasicMaterial color="#ffc070" transparent opacity={0.8 * (i % 3 ? 0.5 : 1)} fog={false} toneMapped={false} /></mesh>)}
    {(st.fakeOn > 0.01 || burning) && <>
      <Spr p={[c[0] + gx, c[1] - 44, c[2] + 6]} s={46} tex={glowTex()} col={burning ? '#ff6a28' : '#ffcf78'} op={burning ? fire : st.fakeOn} cam={cam} />
      <Spr p={[c[0] + gx, c[1] - 43, c[2] + 6]} s={20} tex={glowTex()} col="#fff0c0" op={(burning ? fire * 0.5 : st.fakeOn) * 0.9} cam={cam} /></>}
  </>);
};

// ------------------------------------------------------------------ porch bulb + moth swarm
export const Bulb: React.FC<{p: V3; on: number; cam: THREE.Vector3; t: number}> = ({p, on, cam, t}) => (<group position={p}>
  <mesh position={[0, 0.2, 0]} scale={[0.02, 0.4, 0.02]}><boxGeometry args={[1, 1, 1]} /><primitive object={toon('#1a1a22')} attach="material" /></mesh>
  <mesh scale={[0.2, 0.26, 0.2]}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color={new THREE.Color('#ffe0a0').multiplyScalar(0.4 + on * 2.8)} toneMapped={false} /></mesh>
  <mesh position={[0, 0.17, 0]} scale={[0.1, 0.1, 0.1]}><cylinderGeometry args={[1, 1, 1, 10]} /><primitive object={toon('#9aa2ad')} attach="material" /></mesh>
  <Spr p={[0, 0, 0.05]} s={(2.2 + 0.2 * Math.sin(t * 7)) * on} tex={glowTex()} col="#ffc060" op={0.85 * on} cam={cam} />
  <Spr p={[0, 0, 0.06]} s={0.9 * on} tex={glowTex()} col="#fff2c8" op={0.9 * on} cam={cam} />
  <pointLight intensity={16 * on} distance={9} decay={1.6} color="#ffbe68" />
</group>);
export const Moths: React.FC<{p: V3; t: number; n: number; cam: THREE.Vector3; r?: number}> = ({p, t, n, cam, r = 1}) => {
  const M = React.useMemo(() => { const q = rnd(404); return Array.from({length: 60}, () => ({r: 0.25 + q() * 1.3, w: 0.8 + q() * 2.2, ph: q() * 6.28, y: (q() - 0.5) * 1.3, tilt: q() * 1.2, sz: 0.16 + q() * 0.08, fl: 20 + q() * 10})); }, []);
  return (<>{M.slice(0, Math.floor(n)).map((m, i) => { const a = t * m.w + m.ph, rr = m.r * r * (0.85 + 0.15 * Math.sin(t * 2 + i));
    const pos: V3 = [p[0] + Math.cos(a) * rr, p[1] + m.y + Math.sin(a * 1.7 + m.tilt) * 0.22, p[2] + Math.sin(a) * rr * 0.6 + 0.2];
    const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * m.fl + i));
    return <mesh key={i} position={pos} rotation={[0, 0, Math.sin(a) * 0.4]} scale={[m.sz * 2 * flap, m.sz * 2, 1]} onUpdate={(o) => { o.lookAt(cam); o.rotateZ(Math.sin(a) * 0.4); }}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={mothTex()} transparent alphaTest={0.3} side={THREE.DoubleSide} /></mesh>; })}</>);
};
void cl;
