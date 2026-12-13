// Dollhouse Man set: four zones far apart on the x axis (field 0, war room -160, cockpit +160, house +320), picked by shot name.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {shotAt, T} from '../../engine/core/clock';
import {Sky, Ground, RealParis, Searchlights, FakeParis, Rails, Train, Factory, GateSign, SwitchBox, Lamp, Crate, Smoke, wstate, TL, BOMBS, ease, cl} from '../../engine/kits/dollhouse/field';
import {Plane, Bombers, FarBombers, Bombs, Explosions, BlastLight, CityGlow, Clouds, EarthBelow, Bulb, Moths} from '../../engine/kits/dollhouse/air';
import {Room, ToyDollhouse, House, BULB_P, ROOM_C, HOUSE_C} from '../../engine/kits/dollhouse/interior';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'dollhouse/master_audio.wav', bed: null};   // mastered by mix_audio.py (-14 LUFS)
export const useSetData = () => null as any;
type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const FIELD = ['hook', 'nick', 'bombers', 'build', 'switch', 'drop', 'punch2', 'morning', 'end'];
const PLANE_C: [number, number, number] = [160, 0, 0];

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const name = shotAt(f).name, t = f / 30, ws = wstate(t), night = !ws.day;
  if (name === 'generals') return <Room c={ROOM_C} t={t} />;
  if (name === 'pilots' || name === 'flyhome') return (<>
    <Sky cam={cam} night moon={[-0.6, 0.5, -0.6]} /><Clouds c={PLANE_C} t={t} /><EarthBelow c={PLANE_C} t={t} cam={cam} />
    <Plane p={PLANE_C} t={t} />
  </>);
  if (name === 'moth' || name === 'punch') {
    const n = t < 42.9 ? 0 : 4 + 52 * ease((t - 42.9) / 5);
    return (<>
      <Sky cam={cam} night moon={[0.5, 0.45, -0.7]} /><House c={HOUSE_C} t={t} />
      <Bulb p={BULB_P} on={1} cam={cam} t={t} /><Moths p={BULB_P} t={t} n={n} cam={cam} r={name === 'punch' ? 1.25 : 1} />
    </>);
  }
  if (!FIELD.includes(name)) return null;
  const streets = T('build', 'streets'), factories = T('build', 'factories'), trains = T('build', 'trains');
  const flyers = (t >= 33.0 && t < 41) || (t >= TL.punch2 && t < TL.morning);
  const ruinSmoke = t >= TL.firstBomb + 0.5 && !(t >= TL.punch2 && t < TL.morning);
  return (<>
    <Sky cam={cam} night={night} moon={[-0.42, 0.34, -0.8]} /><Ground night={night} />
    <RealParis st={ws} z={-48} /><Searchlights t={t} on={night && t < TL.black + 0.5 && t >= TL.bombers && t < TL.build + 12} />
    {name === 'bombers' && <FarBombers t={t} z={-40} />}
    <Rails z={-2.2} />
    <FakeParis st={ws} streets={streets} />
    <Factory st={ws} factories={factories} />
    <Train st={ws} trains={trains} />
    <GateSign t={t} />
    {(t >= TL.build - 6 && t < TL.firstBomb + 0.2) && <SwitchBox t={t} />}
    {[-7, 6.5].map((x, i) => <Lamp key={i} p={[x, 0, 1.4]} on={ws.fakeOn} />)}
    <Crate p={[-3.2, 0, 5.6]} /><Crate p={[-2.5, 0, 5.8]} s={[0.5, 0.4, 0.5]} ry={0.4} /><Crate p={[4.6, 0, 3.6]} s={[0.7, 0.6, 0.6]} ry={-0.3} />
    {name === 'end' && <><Crate p={[1.3, 0, 4.2]} s={[0.75, 0.5, 0.75]} /><ToyDollhouse p={[1.3, 0.5, 4.2]} s={0.95} lit={1.2} ry={-0.2} /></>}
    {flyers && <Bombers t={t} />}
    <Bombs t={t} /><Explosions t={t} cam={cam} /><BlastLight t={t} /><CityGlow on={ws.fakeOn} />
    {ruinSmoke && BOMBS.map((b, i) => <Smoke key={i} p={[b.tx, 0, b.tz]} t={t} t0={b.hit + 0.4} cam={cam} fire={t < TL.morning} n={7} r={1.6} />)}
    {ruinSmoke && <Smoke p={[-16.8, 0, -3.6]} t={t} t0={TL.firstBomb + 1.2} cam={cam} fire={t < TL.morning} n={5} r={1.8} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
void cl;
