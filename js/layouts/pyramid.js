/**
 * Pyramid: a 4×4 footprint so tiles stay large on a phone, with five full
 * stories and a stepped cap. 16×4 + 12 + 4 = 80 tiles.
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

const cols = [0, 2, 4, 6];
const rows = [0, 2, 4, 6];

export const pyramid = {
  id: "pyramid",
  name: "Pyramid",
  positions: [
    ...slots(0, cols, rows),
    ...slots(1, cols, rows),
    ...slots(2, cols, rows),
    ...slots(3, cols, rows),
    ...slots(4, cols, [0, 2, 4]),
    ...slots(5, [2, 4], [2, 4]),
  ],
};
