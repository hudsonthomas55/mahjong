import { classic } from "./classic.js";
import { holiday } from "./holiday.js";

/**
 * Tile sets are data. The board matches face ids and asks the renderer to draw them.
 * The in-game Tiles menu lists this array, so a new set shows up when it is registered.
 * An image set looks like:
 *   { id, name, renderer: "image", faces: [{ id, name, src }] }
 */
export const tileSets = [classic, holiday];

export function getTileSet(id) {
  return tileSets.find((set) => set.id === id) || tileSets[0];
}
