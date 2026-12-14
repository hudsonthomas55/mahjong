import { generateDeal, reshuffle } from "./deal.js";
import { applyMove } from "./rules.js";
import { isValidSave, loadGame, saveGame } from "./storage.js";

function copyTiles(tiles) {
  return tiles.map((tile) => ({ ...tile }));
}

/**
 * Rules state plus undo, the opening deal (for restart), and an in-memory
 * solution used only to check that a fresh deal can be cleared.
 */
export function createGame({ positions, faces, layoutId, tileSetId, storage }) {
  let state = null;

  function persist() {
    saveGame({
      v: 1,
      layoutId,
      tileSetId,
      tiles: state.tiles,
      bank: state.bank,
      moves: state.moves,
      status: state.status,
      loss: state.loss,
      undo: state.undo,
      initialTiles: state.initialTiles,
    }, storage);
  }

  function adopt(dealt) {
    const tiles = copyTiles(dealt.tiles);
    state = {
      layoutId,
      tileSetId,
      tiles,
      bank: [],
      moves: 0,
      status: "playing",
      loss: null,
      undo: [],
      initialTiles: copyTiles(dealt.tiles),
      solution: dealt.solution.slice(),
    };
    persist();
  }

  function restore(saved) {
    if (!saved || saved.layoutId !== layoutId || saved.tileSetId !== tileSetId) return false;
    if (!isValidSave(saved, positions, faces)) return false;
    state = {
      layoutId,
      tileSetId,
      tiles: copyTiles(saved.tiles),
      bank: saved.bank.slice(),
      moves: saved.moves || 0,
      status: saved.status,
      loss: saved.loss ?? null,
      undo: Array.isArray(saved.undo) ? saved.undo : [],
      initialTiles: copyTiles(saved.initialTiles),
      solution: null,
    };
    return true;
  }

  if (!restore(loadGame(storage))) adopt(generateDeal(positions, faces));

  function snapshot() {
    return {
      tiles: copyTiles(state.tiles),
      bank: state.bank.slice(),
      moves: state.moves,
      status: state.status,
      loss: state.loss,
    };
  }

  function atOpening() {
    if (state.moves !== 0 || state.bank.length !== 0 || state.status !== "playing") return false;
    const opening = new Map(state.initialTiles.map((tile) => [tile.id, tile.faceId]));
    return state.tiles.every((tile) => (
      !tile.removed && !tile.inBank && opening.get(tile.id) === tile.faceId
    ));
  }

  function tap(id) {
    if (state.status !== "playing") return { ok: false, reason: "over" };
    const before = snapshot();
    const result = applyMove({
      tiles: state.tiles,
      bank: state.bank,
      moves: state.moves,
      status: state.status,
      loss: state.loss,
    }, id);
    if (!result.ok) return result;
    state = {
      ...state,
      tiles: result.state.tiles,
      bank: result.state.bank,
      moves: result.state.moves,
      status: result.state.status,
      loss: result.state.loss,
      undo: [...state.undo, before],
    };
    persist();
    return {
      ok: true,
      matched: result.matched,
      status: state.status,
      loss: state.loss,
    };
  }

  function undo() {
    if (!state.undo.length) return false;
    const prev = state.undo[state.undo.length - 1];
    state = {
      ...state,
      tiles: copyTiles(prev.tiles),
      bank: prev.bank.slice(),
      moves: prev.moves,
      status: prev.status,
      loss: prev.loss,
      undo: state.undo.slice(0, -1),
    };
    persist();
    return true;
  }

  function restart() {
    state = {
      ...state,
      tiles: copyTiles(state.initialTiles),
      bank: [],
      moves: 0,
      status: "playing",
      loss: null,
      undo: [],
    };
    persist();
  }

  function newGame() {
    adopt(generateDeal(positions, faces));
  }

  function shuffle() {
    if (state.status !== "playing") return { ok: false, reason: "over" };
    const board = state.tiles.filter((tile) => !tile.removed && !tile.inBank);
    if (!board.length) return { ok: false, reason: "empty" };
    const bankFaces = state.bank.map((id) => state.tiles.find((tile) => tile.id === id).faceId);
    const dealt = reshuffle(board, bankFaces);
    if (!dealt) return { ok: false, reason: "failed" };
    const before = snapshot();
    state = {
      ...state,
      tiles: state.tiles.map((tile) => (
        dealt.assignment.has(tile.id)
          ? { ...tile, faceId: dealt.assignment.get(tile.id) }
          : tile
      )),
      undo: [...state.undo, before],
    };
    persist();
    return { ok: true };
  }

  function playSolution() {
    if (!state.solution || !atOpening()) return false;
    for (const id of state.solution) {
      const result = tap(id);
      if (!result.ok) return false;
    }
    return state.status === "won";
  }

  return {
    getState: () => state,
    tap,
    undo,
    restart,
    newGame,
    shuffle,
    playSolution,
  };
}
