import { pyramid } from "./pyramid.js";

/**
 * Layout modules are plain slot lists. Add another file and register it here;
 * the rules only care about x, y, z. Stage 2 can offer these as board shapes.
 */
export const layouts = [pyramid];

export function getLayout(id) {
  return layouts.find((layout) => layout.id === id) || layouts[0];
}
