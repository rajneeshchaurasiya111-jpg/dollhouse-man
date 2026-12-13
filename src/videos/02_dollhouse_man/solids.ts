// solids for the checkers (camera must not enter them; people must not stand in them)
import {TL as _TL} from '../../engine/kits/dollhouse/tl';
type Box = [number, number, number, number, number, number, string];
void _TL;
const FAC: [number, number, number][] = [[-8.5, -7.4, 0], [-4.9, -7.4, 0], [-1.3, -7.4, 0], [2.3, -7.4, 0], [5.9, -7.4, 0], [9.5, -7.4, 0], [-12.4, -3.8, 1], [-12.4, -0.3, 1], [12.8, -3.8, 1], [12.8, -0.3, 1]];
const facades: Box[] = FAC.map(([x, z, r]) => r ? [x - 0.3, x + 0.3, 0, 5.4, z - 1.8, z + 1.8, 'bldg facade'] as Box : [x - 1.8, x + 1.8, 0, 5.4, z - 0.4, z + 0.4, 'bldg facade'] as Box);
const house: Box = [320 - 3.3, 320 + 3.3, 0, 4.2, -6.3, -1.0, 'bldg house'];
const table: Box = [-162.3, -157.7, 0, 0.78, -0.85, 0.85, 'table'];
const plane: Box[] = [[157.8, 162.4, -0.4, 0.62, -0.4, 0.4, 'plane fuselage'], [159.4, 161.6, 1.95, 2.2, -3.3, 3.3, 'plane upper wing'], [159.4, 161.4, -0.38, -0.2, -3.0, 3.0, 'plane lower wing']];
export const SOLIDS: Box[] = [...facades, table, ...plane];
export const LOGIC_SOLIDS: Box[] = [...facades, house, table];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'bombers0', kind: 'CROP', why: '1-frame settle at the cut on a prop-only skyline shot (no face in frame)'},
  {key: 'switch0', kind: 'CROP', why: '2-frame settle at the cut on a prop-only skyline shot (no face in frame)'},
  {key: 'morning0', kind: 'CROP', why: '2-frame settle at the cut on a prop-only skyline shot (no face in frame)'},
  {key: 'generals3', kind: 'CROP', why: '1 frame at the start of an arc move, cheek grazes the edge'},
];
