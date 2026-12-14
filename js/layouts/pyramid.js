/**
 * Pyramid: a 6×6 court with a temple stacked in the middle.
 * Coordinates are half-tile units. A tile covers x..x+2, y..y+2.
 * The outer ring is a single layer, so the open sides start free.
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
    ...slots(0, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10]),
    ...slots(1, [2, 4, 6, 8], [2, 4, 6, 8]),
    ...slots(2, [2, 4, 6, 8], [4, 6]),
    ...slots(2, [4, 6], [2]),
    ...slots(3, [4, 6], [4, 6]),
    ...slots(4, [4, 6], [4]),
  ],
};
