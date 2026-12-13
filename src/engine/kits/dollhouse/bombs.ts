// pure data: the bomb schedule (no three / DOM) so camera, set and checkers agree
export const BOMBS = Array.from({length: 5}, (_, i) => ({launch: 34.9 + i * 0.28, flight: 1.1, tx: -8 + i * 4.2, tz: -6.2 + (i % 2) * 1.6, plane: i % 3, hit: 34.9 + i * 0.28 + 1.1}));
