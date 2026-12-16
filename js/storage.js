export const SAVE_KEY = "mahjong.v1";
export const TILESET_KEY = "mahjong.tileset";

export function loadTileSetId(storage) {
  try {
    const id = storage.getItem(TILESET_KEY);
    return typeof id === "string" && id ? id : null;
  } catch {
    return null;
  }
}

export function saveTileSetId(id, storage) {
  try {
    storage.setItem(TILESET_KEY, id);
    return true;
  } catch {
    return false;
  }
}

export function loadGame(storage) {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.v !== 1) return null;
    return data;
  } catch {
    return null;
  }
}

export function saveGame(data, storage) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function isValidSave(saved, positions, faces) {
  if (!saved || saved.v !== 1) return false;
  if (!Array.isArray(saved.tiles) || !Array.isArray(saved.initialTiles)) return false;
  if (saved.tiles.length !== positions.length) return false;
  if (saved.initialTiles.length !== positions.length) return false;
  if (!Array.isArray(saved.bank) || saved.bank.length > 4) return false;
  if (!["playing", "won", "lost"].includes(saved.status)) return false;

  const posIds = new Set(positions.map((pos) => pos.id));
  const faceIds = new Set(faces.map((face) => face.id));
  const seen = new Set();
  for (const tile of saved.tiles) {
    if (!tile || seen.has(tile.id) || !posIds.has(tile.id)) return false;
    if (!faceIds.has(tile.faceId)) return false;
    if (tile.x == null || tile.y == null || tile.z == null) return false;
    seen.add(tile.id);
  }
  if (seen.size !== positions.length) return false;

  const held = new Set(saved.bank);
  if (held.size !== saved.bank.length) return false;
  for (const id of saved.bank) {
    const tile = saved.tiles.find((item) => item.id === id);
    if (!tile || !tile.inBank || tile.removed) return false;
  }
  const inBank = saved.tiles.filter((tile) => tile.inBank);
  if (inBank.length !== saved.bank.length) return false;
  return true;
}
