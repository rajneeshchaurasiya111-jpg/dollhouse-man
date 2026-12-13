// Dollhouse Man camera: continuous takes per beat. Keys name a subject + size + angle; the engine solves the framing.
// Rules (03_CAMERA_GRAMMAR / 09_V2): no static shot > 3.5 s, push-in on every punch word, travel instead of cutting where it can,
// mix wide establishing / insert / tight close-up, impact kicks only on the bomb hits.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {BOMBS} from '../../engine/kits/dollhouse/bombs';

export const PROPS: Props = {
  fake_paris: [[0, 2.8, -6], [9, 3, 3]], street_row: [[0, 2.6, -7], [8, 2.8, 1]], ruins: [[0, 0.7, -5.5], [7, 1.2, 3]],
  train: [[-2, 0.9, -2.2], [7, 1.2, 1.5]], factory_fake: [[-16.8, 2, -3.6], [3.4, 2.4, 1.8]], nick_group: [[0.4, 0.9, 4.1], [3.6, 1, 0.6]],
  paris_real: [[2, 10, -48], [12, 8, 2]], paris_mid: [[-6, 9, -50], [12, 8, 2]], factory_real: [[-15.6, 6, -60], [8, 7, 2]], eiffel: [[7.6, 11, -60], [7, 14, 2]], far_bombers: [[0, 22, -42], [12, 5, 3]],
  sky_bombers: [[0, 14, -3], [10, 4, 4]], plane_zone: [[160.2, 0.6, 0], [3.6, 1.9, 3.4]],
  dollhouse_model: [[-160.9, 0.95, 0.05], 0.55], room_all: [[-160, 1.4, -0.5], [3.6, 1.6, 2.2]],
  house: [[320, 1.8, -4], [3.6, 2.4, 2.2]], bulb: [[319.7, 2.15, -1.5], 0.9], moths: [[319.7, 2.15, -1.5], 1.7],
  city_orbit: [[0, 10, -4], [12, 8, 6]], dollhouse_end: [[1.3, 0.9, 4.2], 0.6],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'establish the wooden city + engineer, push on "lit it up like a target"', keys: [
    K(R.hook, 'engineer', 'FS', 14, 5, 40, {push: 1.05}),
    K(T('hook', 'canvas'), 'arms:engineer', 'MS', 10, 4, 40, {move: 'dolly', dur: 1.1, push: 1.04}),
    K(T('hook', 'lit'), 'engineer', 'MCU', -10, 2, 38, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.08})]},
  {name: 'generals', why: 'war room: wide, laugh, mock, the dollhouse model insert, engineer deadpan', keys: [
    K(R.generals, ['general', 'general2', 'engineer'], 'FS', 0, 9, 56, {push: 1.05}),
    K(T('generals', 'nearly'), 'general', 'MCU', 14, 3, 38, {push: 1.06}),
    K(T('generals', 'laughing'), 'general2', 'MCU', -14, 3, 38, {push: 1.06}),
    K(T('generals', 'are'), 'general2', 'MCU', 10, 2, 38, {move: 'arc', lead: 0.15, dur: 0.7, push: 1.07}),
    K(T('generals', 'building'), 'prop:dollhouse_model', 'CU', -8, 16, 34, {move: 'pullpush', dur: 0.5, push: 1.08}),
    K(T('generals', 'dollhouse') + 0.28, 'engineer', 'MCU', 0, 2, 38, {push: 1.08})]},
  {name: 'nick', why: 'soldiers arrive, the DOLLHOUSE MAN sign pops, push to the engineer', keys: [
    K(R.nick, 'prop:nick_group', 'WS', 0, 5, 40, {push: 1.04}),
    K(T('nick', 'called'), ['engineer', 'soldier'], 'MS', 8, 3, 40, {move: 'dolly', dur: 0.9, push: 1.05}),
    K(T('nick', 'dollhouse'), 'engineer', 'MCU', -6, 2, 38, {move: 'arc', lead: 0.1, dur: 0.8, push: 1.09})]},
  {name: 'bombers', why: 'real Paris at night, bombers hunt, glowing factories', keys: [
    K(R.bombers, 'prop:paris_real', 'FS', 0, 6, 38, {push: 1.04}),
    K(T('bombers', 'enemy'), 'prop:far_bombers', 'FS', 6, 8, 38, {move: 'pan', dur: 0.8, push: 1.04}),
    K(T('bombers', 'every'), 'prop:paris_real', 'FS', -8, 5, 38, {move: 'dolly', dur: 1.0, push: 1.05}),
    K(T('bombers', 'glowing'), 'prop:factory_real', 'MS', 8, 4, 38, {move: 'dolly', dur: 1.2, push: 1.07})]},
  {name: 'build', why: 'time-lapse build: engineer, street row, factory, train, wide reveal', keys: [
    K(R.build, 'engineer', 'MCU', 6, 2, 38, {push: 1.05}),
    K(T('build', 'streets') - 0.3, 'prop:street_row', 'FS', 12, 6, 40, {move: 'dolly', dur: 1.0, push: 1.05}),
    K(T('build', 'factories') - 0.2, 'prop:factory_fake', 'MS', -14, 5, 40, {move: 'dolly', dur: 0.9, push: 1.06}),
    K(T('build', 'trains') - 0.3, 'prop:train', 'MS', 10, 4, 40, {move: 'dolly', dur: 0.9, push: 1.05}),
    K(T('build', 'until'), 'prop:fake_paris', 'FS', -6, 7, 42, {move: 'pullpush', dur: 1.3, push: 1.04})]},
  {name: 'switch', why: 'real city goes black, hand on the switch, fake city ignites', keys: [
    K(R.switch, 'prop:paris_mid', 'FS', 0, 5, 38, {push: 1.04}),
    K(T('switch', 'pitch'), 'prop:paris_mid', 'FS', 4, 4, 36, {move: 'dolly', dur: 1.0, push: 1.08}),
    K(T('switch', 'flipped') - 0.45, 'arms:engineer', 'MCU', 18, 3, 36, {move: 'arc', dur: 0.4, push: 1.05}),
    K(T('switch', 'switch') + 0.05, 'prop:fake_paris', 'FS', -8, 6, 42, {move: 'pullpush', dur: 0.7, push: 1.05})]},
  {name: 'pilots', why: 'cockpit: pilots spot the glow and cheer', keys: [
    K(R.pilots, 'prop:plane_zone', 'WS', 8, 10, 40, {push: 1.05}),
    K(T('pilots', 'enemy'), ['pilot', 'pilot2'], 'MS', -6, 4, 38, {move: 'dolly', dur: 0.8, push: 1.06}),
    K(T('pilots', 'spotted'), 'pilot2', 'MCU', -14, 3, 36, {move: 'arc', dur: 0.7, push: 1.07}),
    K(T('pilots', 'cheered'), ['pilot', 'pilot2'], 'MCU', 0, 2, 36, {push: 1.08})]},
  {name: 'drop', why: 'bombers overhead, bombs fall, wooden Paris blows apart', keys: [
    K(R.drop, 'prop:sky_bombers', 'FS', 0, -6, 44, {push: 1.04}),
    K(T('drop', 'expensive'), 'prop:sky_bombers', 'FS', 14, -3, 44, {move: 'pan', dur: 0.6, push: 1.03}),
    K(T('drop', 'bombs'), 'prop:fake_paris', 'FS', 6, 3, 42, {push: 1.06}),
    K(T('drop', 'blew') + 0.1, 'prop:ruins', 'FS', -10, 3, 40, {move: 'dolly', dur: 0.7, push: 1.1}),
    K(T('drop', 'splinters'), 'prop:ruins', 'FS', 8, 6, 44, {push: 1.08})]},
  {name: 'flyhome', why: 'pilots celebrate, plane pulls away', keys: [
    K(R.flyhome, ['pilot', 'pilot2'], 'MS', 0, 4, 38, {push: 1.04}),
    K(T('flyhome', 'home'), 'prop:plane_zone', 'WS', -14, 8, 42, {move: 'pullpush', dur: 1.2, push: 1.04})]},
  {name: 'moth', why: 'dark house, lights off, porch bulb, moths gather', keys: [
    K(R.moth, 'prop:house', 'WS', 6, 5, 40, {push: 1.04}),
    K(T('moth', 'off'), 'prop:house', 'MS', -6, 4, 38, {move: 'dolly', dur: 0.8, push: 1.06}),
    K(T('moth', 'porch'), 'prop:bulb', 'MS', 8, 3, 36, {move: 'dolly', dur: 0.9, push: 1.1}),
    K(T('moth', 'moths'), ['engineer', 'prop:bulb'], 'MS', -10, 3, 38, {move: 'arc', dur: 0.8, push: 1.05})]},
  {name: 'punch', why: 'swarm tightens on the bulb; you give it a brighter target', keys: [
    K(R.punch, 'prop:moths', 'MS', 0, 3, 36, {push: 1.06}),
    K(T('punch', 'swarm'), 'engineer', 'MCU', 10, 2, 38, {move: 'arc', dur: 0.8, push: 1.06}),
    K(T('punch', 'give') - 0.2, 'prop:bulb', 'CU', -6, 3, 34, {move: 'dolly', dur: 0.8, push: 1.12})]},
  {name: 'punch2', why: 'metaphor: bombers circle the lit fake Paris like moths', keys: [
    K(R.punch2, 'prop:city_orbit', 'FS', 0, 8, 44, {push: 1.0}),
    K(T('punch2', 'target'), 'prop:city_orbit', 'FS', 12, 14, 44, {move: 'arc', dur: 1.1, push: 1.04})]},
  {name: 'morning', why: 'real Paris untouched at dawn, then the general in shock at the smoking wood', keys: [
    K(R.morning, 'prop:paris_real', 'FS', 0, 4, 38, {push: 1.04}),
    K(T('morning', 'real'), 'prop:eiffel', 'MS', -6, 4, 38, {move: 'dolly', dur: 1.0, push: 1.05}),
    K(T('morning', 'scratch') + 0.3, 'prop:ruins', 'FS', 6, 6, 40, {move: 'pan', dur: 0.8, push: 1.03}),
    K(T('morning', 'general'), 'general', 'MCU', 10, 2, 36, {move: 'arc', dur: 0.8, push: 1.06}),
    K(T('morning', 'smoking'), ['general', 'prop:ruins'], 'MS', -8, 3, 38, {push: 1.07}),
    K(T('morning', 'shock') - 0.1, 'general', 'CU', 0, 2, 34, {move: 'dolly', dur: 0.4, push: 1.1})]},
  {name: 'end', why: 'the engineer smiles; toy dollhouse glows on the crate', keys: [
    K(R.end, ['engineer', 'prop:dollhouse_end'], 'MS', -10, 3, 38, {push: 1.04}),
    K(T('end', 'smiled'), 'engineer', 'MCU', 8, 2, 36, {move: 'arc', dur: 0.8, push: 1.08}),
    K(T('end', 'dollhouse') - 0.1, 'engineer', 'CU', 0, 2, 34, {move: 'dolly', dur: 0.5, push: 1.1})]},
];
export const KICKS: Kick[] = BOMBS.map((b) => ({t: b.hit, a: 2.2, z: 0.03}));
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: T('hook', 'lit') + 0.1, a: 0.35}, {t: 29.9, a: 0.6}, {t: BOMBS[0].hit, a: 0.7}, {t: BOMBS[2].hit, a: 0.5}, {t: BOMBS[4].hit, a: 0.6}];
