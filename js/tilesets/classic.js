function numbered(suit, label) {
  return Array.from({ length: 9 }, (_, index) => {
    const rank = index + 1;
    return { id: `${suit}-${rank}`, suit, rank, name: `${rank} ${label}` };
  });
}

/**
 * Illustrated classic faces. Matching is by id, so another set can reuse these
 * ids (or define its own) without changing the board rules.
 * renderer "image" faces would add a src; see js/tilesets/index.js.
 */
export const classic = {
  id: "classic",
  name: "Classic",
  renderer: "illustrated",
  faces: [
    ...numbered("dot", "Dot"),
    ...numbered("bam", "Bamboo"),
    ...numbered("char", "Character"),
    { id: "wind-e", suit: "wind", rank: "e", name: "East" },
    { id: "wind-s", suit: "wind", rank: "s", name: "South" },
    { id: "wind-w", suit: "wind", rank: "w", name: "West" },
    { id: "wind-n", suit: "wind", rank: "n", name: "North" },
    { id: "dragon-r", suit: "dragon", rank: "r", name: "Red Dragon" },
    { id: "dragon-g", suit: "dragon", rank: "g", name: "Green Dragon" },
    { id: "dragon-w", suit: "dragon", rank: "w", name: "White Dragon" },
  ],
};
