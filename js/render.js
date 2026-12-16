import { isFree } from "./rules.js";
import { renderFace } from "./faces.js";

function faceOf(tileSet, faceId) {
  return tileSet.faces.find((face) => face.id === faceId);
}

function tileShell(faceId, tileSet) {
  return `<span class="tile-body"><span class="tile-face">${renderFace(faceId, tileSet)}</span></span>`;
}

export function renderBoard(board, state, metrics, tileSet) {
  board.style.width = `${metrics.boardW}px`;
  board.style.height = `${metrics.boardH}px`;
  const tiles = state.tiles
    .filter((tile) => !tile.removed && !tile.inBank)
    .slice()
    .sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
  board.innerHTML = tiles.map((tile) => {
    const free = isFree(tile, state.tiles);
    const face = faceOf(tileSet, tile.faceId);
    const name = face ? face.name : "Tile";
    const left = metrics.pad + ((tile.x - metrics.minX) / 2) * metrics.tileW + tile.z * metrics.liftX;
    const top = metrics.pad + metrics.maxZ * metrics.liftY + ((tile.y - metrics.minY) / 2) * metrics.tileH - tile.z * metrics.liftY;
    return `<button type="button" class="tile" data-id="${tile.id}" data-face="${tile.faceId}" data-free="${free ? "true" : "false"}" aria-label="${free ? name : `${name}, blocked`}" style="left:${left}px;top:${top}px;width:${metrics.tileW}px;height:${metrics.tileH}px;z-index:${tile.z * 100 + tile.y}">${tileShell(tile.faceId, tileSet)}</button>`;
  }).join("");
}

export function renderBank(slots, state, tileSet, popId) {
  slots.innerHTML = [0, 1, 2, 3].map((index) => {
    const id = state.bank[index];
    if (!id) {
      const next = index === state.bank.length && state.bank.length === 3 && state.status === "playing";
      return `<div class="slot empty${next ? " next" : ""}"></div>`;
    }
    const tile = state.tiles.find((item) => item.id === id);
    const face = faceOf(tileSet, tile.faceId);
    const pop = id === popId ? " pop" : "";
    const name = face ? face.name : "Tile";
    return `<div class="slot filled"><div class="mini${pop}" role="img" aria-label="${name}">${tileShell(tile.faceId, tileSet)}</div></div>`;
  }).join("");
  slots.parentElement.classList.toggle("warning", state.status === "playing" && state.bank.length === 3);
}

function escapeText(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Menu rows come from the tile-set registry. Each row previews the first few faces. */
export function renderTileMenu(list, sets, activeId) {
  list.innerHTML = sets.map((set) => {
    const preview = set.faces.slice(0, 4).map((face) => (
      `<span class="preview-tile">${tileShell(face.id, set)}</span>`
    )).join("");
    const current = set.id === activeId;
    return `<button type="button" class="set-option${current ? " current" : ""}" data-set="${escapeText(set.id)}" aria-current="${current ? "true" : "false"}"><span class="set-name">${escapeText(set.name)}</span><span class="set-preview">${preview}</span></button>`;
  }).join("");
}
