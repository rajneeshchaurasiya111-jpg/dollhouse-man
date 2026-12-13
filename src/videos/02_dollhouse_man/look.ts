// Dollhouse Man: night everywhere except the generals' lamp-lit room and the golden morning after.
import type {Tod} from '../../engine/look/look';
import {TL} from '../../engine/kits/dollhouse/tl';
export const TOD: [number, Tod][] = [[0, 'day'], [TL.morning, 'golden']];
export const ROOM_CENTRE: [number, number] = [-160, 0];
export const INTERIOR = {shots: ['generals'], centre: ROOM_CENTRE, pool: [-160, 0.7, 0] as [number, number, number],
  lamp: [-160, 3.2, 0] as [number, number, number], lampPt: [-160, 3.0, 0] as [number, number, number], cool: [-160, 2.2, -3.0] as [number, number, number], warm: [-160, 2.7, 0] as [number, number, number]};
/** the lights engine reads this: zones live far apart on the x axis */
export const WORLD = {x: 400, zMin: -6, zMax: 16};
/** night mood 0..1 (0 = warm interior / daylight) */
export const MOOD = (f: number) => { const t = f / 30; return t >= TL.generals && t < TL.nick ? 0 : t >= TL.morning ? 0 : 0.82; };
