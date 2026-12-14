/** Tiles sit on a grid where each one is 2 units wide and 2 units tall. */

export const TILE_SPAN = 2;

export function xOverlap(a, b) {
  return a.x < b.x + TILE_SPAN && b.x < a.x + TILE_SPAN;
}

export function yOverlap(a, b) {
  return a.y < b.y + TILE_SPAN && b.y < a.y + TILE_SPAN;
}

/** A higher tile covers a lower one when their faces overlap. */
export function covers(above, below) {
  return above.z > below.z && xOverlap(above, below) && yOverlap(above, below);
}

/**
 * Same-layer neighbor blocks a side when the two tiles touch or overlap.
 * A gap of a full unit or more leaves that side open.
 * direction -1 is the left side, +1 is the right.
 */
export function blocksSide(neighbor, tile, direction) {
  if (neighbor.z !== tile.z || neighbor.id === tile.id) return false;
  if (!yOverlap(neighbor, tile)) return false;
  if (direction < 0) {
    if (neighbor.x >= tile.x) return false;
    const gap = tile.x - (neighbor.x + TILE_SPAN);
    return gap <= 0 && gap > -TILE_SPAN;
  }
  if (neighbor.x <= tile.x) return false;
  const gap = neighbor.x - (tile.x + TILE_SPAN);
  return gap <= 0 && gap > -TILE_SPAN;
}

/** Freedom among tiles that are still on the board. Covered, or blocked on both sides, means held. */
export function isFreeAmong(tile, board) {
  let covered = false;
  let left = false;
  let right = false;
  for (const other of board) {
    if (other.id === tile.id) continue;
    if (covers(other, tile)) covered = true;
    if (blocksSide(other, tile, -1)) left = true;
    if (blocksSide(other, tile, 1)) right = true;
  }
  if (covered) return false;
  return !left || !right;
}

export function boardTiles(tiles) {
  return tiles.filter((tile) => !tile.removed && !tile.inBank);
}

export function isFree(tile, tiles) {
  if (!tile || tile.removed || tile.inBank) return false;
  return isFreeAmong(tile, boardTiles(tiles));
}

/**
 * Move a free tile into the bank. A face that is already there clears both tiles.
 * Four unmatched tiles, or a board with nothing free left to take, loses.
 */
export function applyMove(state, id) {
  if (state.status !== "playing") return { ok: false, reason: "over" };
  const tiles = state.tiles.map((tile) => ({ ...tile }));
  const tile = tiles.find((item) => item.id === id);
  if (!tile || !isFree(tile, tiles)) return { ok: false, reason: "blocked" };

  const bank = state.bank.slice();
  const matchIndex = bank.findIndex((bankId) => {
    const held = tiles.find((item) => item.id === bankId);
    return held && held.faceId === tile.faceId;
  });

  let matched = false;
  if (matchIndex >= 0) {
    const held = tiles.find((item) => item.id === bank[matchIndex]);
    held.inBank = false;
    held.removed = true;
    tile.removed = true;
    bank.splice(matchIndex, 1);
    matched = true;
  } else {
    tile.inBank = true;
    bank.push(tile.id);
  }

  const board = boardTiles(tiles);
  let status = "playing";
  let loss = null;
  if (board.length === 0 && bank.length === 0) {
    status = "won";
  } else if (board.length === 0) {
    status = "lost";
    loss = "stuck";
  } else if (bank.length >= 4) {
    status = "lost";
    loss = "bank";
  } else if (!board.some((item) => isFree(item, tiles))) {
    status = "lost";
    loss = "stuck";
  }

  return {
    ok: true,
    matched,
    state: {
      tiles,
      bank,
      moves: state.moves + 1,
      status,
      loss,
    },
  };
}
