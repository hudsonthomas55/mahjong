import { config } from "./config.js";
import { getLayout } from "./layouts/index.js";
import { getTileSet, tileSets } from "./tilesets/index.js";
import { createGame } from "./game.js";
import { fitBoard } from "./metrics.js";
import { renderBank, renderBoard, renderTileMenu } from "./render.js";
import { loadTileSetId, saveTileSetId } from "./storage.js";

const layout = getLayout(config.layoutId);
let tileSet = getTileSet(loadTileSetId(localStorage) || config.tileSetId);
let game = createGame({
  positions: layout.positions,
  faces: tileSet.faces,
  layoutId: layout.id,
  tileSetId: tileSet.id,
  storage: localStorage,
});
saveTileSetId(tileSet.id, localStorage);

const boardEl = document.getElementById("board");
const bankEl = document.getElementById("bank-slots");
const tableEl = document.querySelector(".table");
const overlayEl = document.getElementById("overlay");
const remainingEl = document.getElementById("remaining");
const announceEl = document.getElementById("announce");
const toastEl = document.getElementById("toast");
const newBtn = document.getElementById("btn-new");
const restartBtn = document.getElementById("btn-restart");
const undoBtn = document.getElementById("btn-undo");
const shuffleBtn = document.getElementById("btn-shuffle");
const tilesBtn = document.getElementById("btn-tiles");
const tileMenu = document.getElementById("tile-menu");
const tileMenuList = document.getElementById("tile-menu-list");

let popId = null;
let armed = null;
let armTimer = 0;
let toastTimer = 0;

function announce(message) {
  announceEl.textContent = "";
  announceEl.textContent = message;
}

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1600);
}

function clearArm() {
  armed = null;
  clearTimeout(armTimer);
  newBtn.textContent = "New";
  restartBtn.textContent = "Restart";
}

function openTileMenu() {
  renderTileMenu(tileMenuList, tileSets, tileSet.id);
  tileMenu.classList.add("open");
  tilesBtn.setAttribute("aria-expanded", "true");
}

function closeTileMenu() {
  tileMenu.classList.remove("open");
  tilesBtn.setAttribute("aria-expanded", "false");
}

function useTileSet(id) {
  const next = getTileSet(id);
  if (next.id === tileSet.id) {
    closeTileMenu();
    return;
  }
  tileSet = next;
  saveTileSetId(tileSet.id, localStorage);
  game = createGame({
    positions: layout.positions,
    faces: tileSet.faces,
    layoutId: layout.id,
    tileSetId: tileSet.id,
    storage: localStorage,
  });
  closeTileMenu();
  announce(`${tileSet.name} tiles.`);
  draw();
}

function draw() {
  const state = game.getState();
  const rect = tableEl.getBoundingClientRect();
  const metrics = fitBoard(layout.positions, rect.width - 2, Math.max(80, rect.height - 2));
  renderBoard(boardEl, state, metrics, tileSet);
  renderBank(bankEl, state, tileSet, popId);
  popId = null;
  const left = state.tiles.reduce((count, tile) => count + (tile.removed ? 0 : 1), 0);
  remainingEl.textContent = String(left);
  undoBtn.disabled = state.undo.length === 0;
  shuffleBtn.disabled = state.status !== "playing";
  renderOverlay(state);
}

function renderOverlay(state) {
  if (state.status === "playing") {
    overlayEl.classList.remove("open");
    overlayEl.innerHTML = "";
    return;
  }
  const won = state.status === "won";
  const title = won ? "Cleared" : state.loss === "bank" ? "Bank full" : "No moves";
  const body = won
    ? "The table is empty."
    : state.loss === "bank"
      ? "Four unmatched tiles filled the bank."
      : "Nothing left is free to take.";
  const actions = won
    ? `<button type="button" class="primary" data-act="new">New game</button>
       <button type="button" class="ghost" data-act="restart">Restart</button>`
    : `<button type="button" class="primary" data-act="undo">Undo</button>
       <button type="button" class="ghost" data-act="restart">Restart</button>
       <button type="button" class="ghost" data-act="new">New game</button>`;
  overlayEl.innerHTML = `<div class="card ${won ? "win" : "loss"}" role="dialog" aria-modal="true" aria-labelledby="end-title"><h2 id="end-title">${title}</h2><p>${body}</p><div class="card-actions">${actions}</div></div>`;
  overlayEl.classList.add("open");
  const primary = overlayEl.querySelector(".primary");
  if (primary) primary.focus();
}

function confirmOrRun(button, run) {
  const state = game.getState();
  const risky = state.status === "playing" && (state.moves > 0 || state.undo.length > 0);
  if (risky && armed !== button.id) {
    clearArm();
    armed = button.id;
    button.textContent = "Sure?";
    armTimer = setTimeout(clearArm, 1600);
    return;
  }
  clearArm();
  run();
}

boardEl.addEventListener("click", (event) => {
  const button = event.target.closest(".tile");
  if (!button) return;
  clearArm();
  const result = game.tap(button.dataset.id);
  if (!result.ok) {
    button.classList.remove("shake");
    void button.offsetWidth;
    button.classList.add("shake");
    announce("That tile is blocked. Uncover it, or open its left or right side.");
    return;
  }
  popId = result.matched ? null : button.dataset.id;
  if (result.matched) {
    tableEl.classList.add("flash");
    window.setTimeout(() => tableEl.classList.remove("flash"), 220);
    announce(result.status === "won" ? "Cleared." : "Pair cleared.");
  } else if (result.status === "lost") {
    announce(result.loss === "bank" ? "Bank full." : "No moves left.");
  } else {
    announce("In the bank.");
  }
  draw();
});

newBtn.addEventListener("click", () => {
  confirmOrRun(newBtn, () => {
    game.newGame();
    announce("New game.");
    draw();
  });
});

restartBtn.addEventListener("click", () => {
  confirmOrRun(restartBtn, () => {
    game.restart();
    announce("Deal restarted.");
    draw();
  });
});

undoBtn.addEventListener("click", () => {
  clearArm();
  if (!game.undo()) return;
  announce("Undid the last move.");
  draw();
});

tilesBtn.addEventListener("click", () => {
  clearArm();
  if (tileMenu.classList.contains("open")) closeTileMenu();
  else openTileMenu();
});

document.getElementById("tile-menu-close").addEventListener("click", () => {
  closeTileMenu();
});

tileMenu.addEventListener("click", (event) => {
  if (event.target === tileMenu) {
    closeTileMenu();
    return;
  }
  const option = event.target.closest("[data-set]");
  if (!option) return;
  useTileSet(option.dataset.set);
});

shuffleBtn.addEventListener("click", () => {
  clearArm();
  const result = game.shuffle();
  if (!result.ok) {
    toast(result.reason === "over" ? "The game is over." : "Couldn't shuffle this board.");
    return;
  }
  boardEl.classList.add("shuffling");
  window.setTimeout(() => boardEl.classList.remove("shuffling"), 200);
  announce("Tiles shuffled.");
  draw();
});

overlayEl.addEventListener("click", (event) => {
  const action = event.target.closest("[data-act]");
  if (!action) return;
  clearArm();
  if (action.dataset.act === "undo") {
    if (game.undo()) announce("Undid the last move.");
  } else if (action.dataset.act === "restart") {
    game.restart();
    announce("Deal restarted.");
  } else if (action.dataset.act === "new") {
    game.newGame();
    announce("New game.");
  }
  draw();
});

let resizeTimer = 0;
function scheduleDraw() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(draw, 60);
}
window.addEventListener("resize", scheduleDraw);
if (window.visualViewport) window.visualViewport.addEventListener("resize", scheduleDraw);

function start() {
  if (tableEl.getBoundingClientRect().height < 40) {
    requestAnimationFrame(start);
    return;
  }
  draw();
}
requestAnimationFrame(start);

if ("serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
    .then((reg) => reg.update())
    .catch(() => {});
}

window.__mahjong = {
  getState: () => game.getState(),
  tileSetId: () => tileSet.id,
  tap(id) {
    const result = game.tap(id);
    if (result.ok) popId = result.matched ? null : id;
    draw();
    return result;
  },
  playSolution() {
    const ok = game.playSolution();
    draw();
    return ok;
  },
  newGame() {
    game.newGame();
    draw();
  },
  restart() {
    game.restart();
    draw();
  },
  undo() {
    const ok = game.undo();
    draw();
    return ok;
  },
  shuffle() {
    const result = game.shuffle();
    draw();
    return result;
  },
  useTileSet(id) {
    useTileSet(id);
    return tileSet.id;
  },
};
