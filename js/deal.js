import { applyMove, isFreeAmong, covers, blocksSide } from "./rules.js";
import { mathRng } from "./rng.js";

/**
 * Build a face pool with even counts. Pairs come first so a layout sees as many
 * different faces as it can hold; leftover slots become a second pair of an
 * earlier face (four of a kind).
 */
export function buildPool(faces, count) {
  if (count % 2 !== 0) throw new Error("A layout needs an even number of tiles");
  const pool = [];
  for (const face of faces) {
    if (pool.length + 2 > count) break;
    pool.push(face.id, face.id);
  }
  let index = 0;
  while (pool.length + 2 <= count) {
    if (!faces.length) break;
    const face = faces[index % faces.length];
    pool.push(face.id, face.id);
    index += 1;
    if (index > faces.length * 4) break;
  }
  if (pool.length !== count) {
    throw new Error(`Not enough faces for this layout (${pool.length} of ${count})`);
  }
  return pool;
}

function unlockScore(pos, board) {
  let score = 0;
  for (const other of board) {
    if (other.id === pos.id) continue;
    if (covers(pos, other)) score += 4;
    if (blocksSide(pos, other, -1) || blocksSide(pos, other, 1)) score += 1;
  }
  return score;
}

function pickFree(free, board, rng) {
  let best = -1;
  const scored = free.map((pos) => {
    const score = unlockScore(pos, board);
    if (score > best) best = score;
    return { pos, score };
  });
  const top = scored.filter((item) => item.score === best).map((item) => item.pos);
  const pool = rng.next() < 0.82 ? top : free;
  return pool[rng.int(pool.length)];
}

/**
 * Removal order that uncovers a buried tile after each opening tile when it can.
 * That lets a deal hide most matches under the board instead of pairing the
 * tiles that are free at the start.
 */
function findOpeningOrder(positions, rng) {
  const occupied = new Map(positions.map((pos) => [pos.id, pos]));
  const initial = new Set(
    positions.filter((pos) => isFreeAmong(pos, positions)).map((pos) => pos.id),
  );
  const order = [];
  let wantBuried = false;
  while (occupied.size) {
    const board = [...occupied.values()];
    const free = board.filter((pos) => isFreeAmong(pos, board));
    if (!free.length) return null;
    const buried = free.filter((pos) => !initial.has(pos.id));
    const opening = free.filter((pos) => initial.has(pos.id));
    let pool = free;
    if (wantBuried && buried.length) pool = buried;
    else if (opening.length) pool = opening;
    const pick = pickFree(pool, board, rng);
    order.push(pick.id);
    occupied.delete(pick.id);
    wantBuried = initial.has(pick.id);
  }
  return order;
}

function assignHard(order, positions, faceIds, rng) {
  const initial = new Set(
    positions.filter((pos) => isFreeAmong(pos, positions)).map((pos) => pos.id),
  );
  const pool = new Map();
  for (const id of faceIds) pool.set(id, (pool.get(id) || 0) + 1);
  const bank = [];
  const assignment = new Map();

  const freshFaces = () => [...pool.entries()]
    .filter(([face, count]) => count >= 2 && !bank.some((held) => held.face === face))
    .map(([face]) => face);

  for (const posId of order) {
    const buriedHeld = bank.filter((held) => !held.fromFree && (pool.get(held.face) || 0) > 0);
    const openingHeld = bank.filter((held) => held.fromFree && (pool.get(held.face) || 0) > 0);
    const anyHeld = bank.filter((held) => (pool.get(held.face) || 0) > 0);
    const fresh = freshFaces();
    const onOpening = initial.has(posId);
    let face = null;
    let fromFree = false;

    if (onOpening) {
      if (bank.length < 3 && fresh.length) {
        face = fresh[rng.int(fresh.length)];
        fromFree = true;
      } else if (buriedHeld.length) {
        face = buriedHeld[rng.int(buriedHeld.length)].face;
      } else if (anyHeld.length) {
        face = anyHeld[rng.int(anyHeld.length)].face;
      } else {
        return null;
      }
    } else if (openingHeld.length && (bank.length >= 2 || rng.next() < 0.9)) {
      face = openingHeld[rng.int(openingHeld.length)].face;
    } else if (bank.length >= 3 || !fresh.length) {
      if (!anyHeld.length) return null;
      face = anyHeld[rng.int(anyHeld.length)].face;
    } else if (rng.next() < 0.65) {
      face = fresh[rng.int(fresh.length)];
    } else if (anyHeld.length) {
      face = anyHeld[rng.int(anyHeld.length)].face;
    } else {
      face = fresh[rng.int(fresh.length)];
    }

    assignment.set(posId, face);
    pool.set(face, (pool.get(face) || 0) - 1);
    const heldIndex = bank.findIndex((held) => held.face === face);
    if (heldIndex >= 0) bank.splice(heldIndex, 1);
    else bank.push({ face, fromFree });
  }

  if (bank.length !== 0) return null;
  for (const count of pool.values()) {
    if (count !== 0) return null;
  }
  return assignment;
}

function findRemovalOrder(positions, rng) {
  const occupied = new Map(positions.map((pos) => [pos.id, pos]));
  const order = [];
  while (occupied.size) {
    const board = [...occupied.values()];
    const free = board.filter((pos) => isFreeAmong(pos, board));
    if (!free.length) return null;
    const pick = pickFree(free, board, rng);
    order.push(pick.id);
    occupied.delete(pick.id);
  }
  return order;
}

/**
 * Give faces to a known removal order so the existing bank still clears.
 * Geometry is already solved; this only has to keep the bank from reaching 4.
 */
function assignAlong(order, faceIds, bankFaceIds, rng) {
  const pool = new Map();
  for (const id of faceIds) pool.set(id, (pool.get(id) || 0) + 1);
  const bank = bankFaceIds.slice();
  const assignment = new Map();

  const intros = () => {
    const out = [];
    for (const [face, count] of pool) {
      if (count >= 2 && !bank.includes(face)) out.push(face);
    }
    return out;
  };
  const matches = () => bank.filter((face) => (pool.get(face) || 0) > 0);

  for (const posId of order) {
    const openIntros = intros();
    const openMatches = matches();
    const mustMatch = bank.length >= 3 || openIntros.length === 0;
    let face;
    let mode;
    if (mustMatch || (openMatches.length && rng.next() < 0.55)) {
      if (!openMatches.length) return null;
      const ranked = openMatches.slice().sort((a, b) => (pool.get(a) || 0) - (pool.get(b) || 0));
      const fewest = pool.get(ranked[0]) || 0;
      const tied = ranked.filter((item) => (pool.get(item) || 0) === fewest);
      face = tied[rng.int(tied.length)];
      mode = "match";
    } else {
      face = openIntros[rng.int(openIntros.length)];
      mode = "intro";
    }
    assignment.set(posId, face);
    pool.set(face, (pool.get(face) || 0) - 1);
    if (mode === "match") bank.splice(bank.indexOf(face), 1);
    else bank.push(face);
  }

  if (bank.length !== 0) return null;
  for (const count of pool.values()) {
    if (count !== 0) return null;
  }
  return assignment;
}

export function replayWins(tiles, solution, bank = []) {
  let state = {
    tiles: tiles.map((tile) => ({ ...tile })),
    bank: bank.slice(),
    moves: 0,
    status: "playing",
    loss: null,
  };
  for (const id of solution) {
    const result = applyMove(state, id);
    if (!result.ok) return false;
    state = result.state;
  }
  return state.status === "won";
}

export function generateDeal(positions, faces, rng = mathRng()) {
  const faceIds = buildPool(faces, positions.length);
  for (let attempt = 0; attempt < 250; attempt += 1) {
    const order = findOpeningOrder(positions, rng);
    if (!order) continue;
    const assignment = assignHard(order, positions, faceIds, rng);
    if (!assignment) continue;
    const tiles = positions.map((pos) => ({
      id: pos.id,
      x: pos.x,
      y: pos.y,
      z: pos.z,
      faceId: assignment.get(pos.id),
      removed: false,
      inBank: false,
    }));
    if (tiles.some((tile) => !tile.faceId)) continue;
    if (!replayWins(tiles, order)) {
      throw new Error("Deal builder disagreed with the rules");
    }
    return { tiles, solution: order };
  }
  throw new Error("Could not build a solvable deal");
}

/**
 * Reassign the faces still on the board. Tiles already in the bank stay put.
 * Returns null when this shape has no clearing order.
 */
export function reshuffle(boardTiles, bankFaceIds, rng = mathRng()) {
  if (!boardTiles.length) return null;
  const positions = boardTiles.map((tile) => ({
    id: tile.id,
    x: tile.x,
    y: tile.y,
    z: tile.z,
  }));
  const faceIds = boardTiles.map((tile) => tile.faceId);
  for (let attempt = 0; attempt < 300; attempt += 1) {
    const order = findRemovalOrder(positions, rng);
    if (!order) continue;
    const assignment = assignAlong(order, faceIds, bankFaceIds, rng);
    if (!assignment) continue;
    const dealt = faceIds.map((id, index) => assignment.get(positions[index].id)).sort();
    const original = faceIds.slice().sort();
    if (dealt.join("|") !== original.join("|")) continue;
    return { assignment, solution: order };
  }
  return null;
}
