// Dollhouse Man staging: who stands where, per shot (old frame = real frame: identity timeline).
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const mv = (lf: number, a: V3, b: V3, f0: number, f1: number): V3 => { const k = ease((lf - f0) / (f1 - f0)); return [a[0] + (b[0] - a[0]) * k, 0, a[2] + (b[2] - a[2]) * k]; };
const CITY: V3 = [0, 1.6, -6], BOX: V3 = [2.6, 0.7, 4.4], MODEL: V3 = [-160.9, 0.9, 0.05];
const RC: V3 = [-160, 0, 0], HC: V3 = [320, 0, 0], PC: V3 = [160, 0, 0];
const H_ENG: V3 = [HC[0] + 1.9, 0, 2.4];
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const w = (n: string) => W(s.name, n);
  switch (s.name) {
    case 'hook': P.push({who: 'engineer', p: [1.8, 0, 4.2], ...seq(lf, [[0, 'talk', 'smirk'], [w('wood'), 'present', 'happy'], [w('lit') - 4, 'point', 'grin'], [w('like'), 'proud', 'smug']]), gaze: lf < w('like') ? CITY : 'cam'}); break;
    case 'generals':
      P.push({who: 'general', p: [RC[0] - 2.7, 0, 0.3], ...seq(lf, [[0, 'idle', 'happy'], [w('nearly'), 'bounce', 'grin'], [w('are'), 'shrug', 'smirk'], [w('building'), 'bounce', 'grin']]), gaze: [RC[0], 1, -2.2]});
      P.push({who: 'general2', p: [RC[0] + 2.7, 0, 0.3], ...seq(lf, [[0, 'idle', 'happy'], [w('choked'), 'bounce', 'grin'], [w('are'), 'point', 'smug'], [w('building') + 4, 'talk', 'smug']]), gaze: lf >= w('are') ? MODEL : [RC[0], 1, -2.2]});
      P.push({who: 'engineer', p: [RC[0], 0, -2.2], ...seq(lf, [[0, 'cross', 'smirk'], [w('war'), 'cross', 'neutral'], [w('dollhouse'), 'cross', 'smug']]), gaze: 'cam'});
      break;
    case 'nick':
      P.push({who: 'engineer', p: [0.4, 0, 4.0], ...seq(lf, [[0, 'idle', 'neutral'], [w('everyone'), 'idle', 'smug'], [w('dollhouse'), 'proud', 'grin']]), gaze: 'cam'});
      P.push({who: 'soldier', p: mv(lf, [-9, 0, 4.2], [-1.8, 0, 4.1], 0, 44), ...(lf < 46 ? {act: 'walk' as const, expr: 'happy' as const} : seq(lf - 46, [[0, 'point', 'grin'], [w('dollhouse') - 46, 'cheer', 'grin']]))});
      P.push({who: 'soldier', p: mv(lf, [9, 0, 4.3], [2.6, 0, 4.2], 6, 50), ...(lf < 52 ? {act: 'walk' as const, expr: 'happy' as const} : seq(lf - 52, [[0, 'point', 'grin'], [w('dollhouse') - 52, 'cheer', 'grin']]))});
      break;
    case 'build':
      P.push({who: 'engineer', p: [2.0, 0, 4.6], ...seq(lf, [[0, 'shrug', 'smug'], [w('just'), 'present', 'proud'], [w('factories'), 'point', 'happy'], [w('trains'), 'present', 'happy'], [w('until'), 'proud', 'smug']]), gaze: 'cam'});
      P.push({who: 'soldier', p: mv(lf, [-11, 0, 3.2], [9, 0, 3.2], 0, s.len), act: 'walk', expr: 'happy'});
      break;
    case 'switch':
      P.push({who: 'engineer', p: [1.8, 0, 4.3], ...seq(lf, [[0, 'idle', 'smirk'], [w('flipped') - 8, 'eureka', 'grin'], [w('switch') + 8, 'proud', 'smug']]), gaze: lf < w('switch') ? BOX : 'cam'});
      break;
    case 'pilots': {
      const g: V3 = [PC[0] + 14, -22, 6];
      P.push({who: 'pilot', p: [PC[0] + 0.5, 0, 0], sit: true, ...seq(lf, [[0, 'talk', 'smug'], [w('spotted'), 'point', 'surprised'], [w('cheered'), 'cheer', 'grin']]), gaze: g});
      P.push({who: 'pilot2', p: [PC[0] - 0.75, 0, 0], sit: true, ...seq(lf, [[0, 'idle', 'smug'], [w('spotted') + 3, 'point', 'surprised'], [w('cheered'), 'cheer', 'grin']]), gaze: g});
      break; }
    case 'drop':
      P.push({who: 'engineer', p: [2.0, 0, 5.0], ...seq(lf, [[0, 'cross', 'smirk'], [w('wood'), 'proud', 'smug'], [w('splinters'), 'cheer', 'grin']]), gaze: lf < w('bombs') ? [2, 14, -2] : CITY});
      break;
    case 'flyhome':
      P.push({who: 'pilot', p: [PC[0] + 0.5, 0, 0], sit: true, ...seq(lf, [[0, 'cheer', 'grin'], [w('celebrating'), 'bounce', 'grin']]), gaze: 'cam'});
      P.push({who: 'pilot2', p: [PC[0] - 0.75, 0, 0], sit: true, ...seq(lf, [[0, 'wave', 'grin'], [w('celebrating'), 'cheer', 'grin']]), gaze: 'cam'});
      break;
    case 'moth':
      P.push({who: 'engineer', p: H_ENG, ...seq(lf, [[0, 'talk', 'happy'], [w('off'), 'point', 'smirk'], [w('porch') - 4, 'point', 'smug'], [w('moths'), 'wink', 'happy']]), gaze: lf < w('off') ? 'cam' : lf < w('left') ? [HC[0] - 2.1, 1.5, -2.6] : [HC[0] - 0.3, 2.2, -1.5]});
      break;
    case 'punch':
      P.push({who: 'engineer', p: H_ENG, ...seq(lf, [[0, 'talk', 'smirk'], [w('swarm'), 'shrug', 'smug'], [w('give'), 'present', 'smug']]), gaze: [HC[0] - 0.3, 2.2, -1.5]});
      break;
    case 'morning':
      P.push({who: 'general', p: [-1.0, 0, 3.6], ...seq(lf, [[0, 'idle', 'neutral'], [w('general'), 'slump', 'surprised'], [w('smoking'), 'idle', 'shock']]), gaze: lf < w('general') ? 'cam' : [1.5, 0.4, -5]});
      break;
    case 'end':
      P.push({who: 'engineer', p: [0.1, 0, 4.2], ...seq(lf, [[0, 'idle', 'smirk'], [w('smiled'), 'proud', 'grin'], [w('not'), 'talk', 'smug'], [w('dollhouse'), 'wink', 'smug']]), gaze: 'cam'});
      break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0};
}
