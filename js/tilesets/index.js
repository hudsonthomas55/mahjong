import { classic } from "./classic.js";

/**
 * Tile sets are data. The board matches face ids and asks the renderer to draw them.
 * An image set for stage 2 looks like:
 *   { id, name, renderer: "image", faces: [{ id, name, src }] }
 * Custom photos can be a set built at runtime and registered beside these.
 */
export const tileSets = [classic];

export function getTileSet(id) {
  return tileSets.find((set) => set.id === id) || tileSets[0];
}
