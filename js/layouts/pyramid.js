/**
 * Vita-style cross: a 7-wide by 8-tall diamond, with three higher layers
 * shifted by half a tile so the lower rows stay visible at the edges.
 * 40 + 20 + 16 + 4 = 80 tiles.
 * Coordinates are half-tile units. A tile covers x..x+2, y..y+2.
 */

function slots(z, xs, ys) {
  const out = [];
  for (const y of ys) {
    for (const x of xs) {
      out.push({ id: `${x},${y},${z}`, x, y, z });
    }
  }
  return out;
}

export const pyramid = {
  id: "pyramid",
  name: "Pyramid",
  positions: [
    ...slots(0, [4, 6, 8], [0]),
    ...slots(0, [2, 4, 6, 8, 10], [2]),
    ...slots(0, [0, 2, 4, 6, 8, 10, 12], [4, 6, 8]),
    ...slots(0, [2, 4, 6, 8, 10], [10]),
    ...slots(0, [4, 6, 8], [12, 14]),
    ...slots(1, [5, 7], [1, 11]),
    ...slots(1, [3, 5, 7, 9], [3, 5, 7, 9]),
    ...slots(2, [4, 6, 8], [4, 10]),
    ...slots(2, [2, 4, 6, 8, 10], [6, 8]),
    ...slots(3, [5, 7], [5, 7]),
  ],
};
