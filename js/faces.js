import { renderHolidayFace } from "./holiday-faces.js";

const FONT = "'Tile Serif', 'Songti SC', 'PingFang SC', 'Noto Serif SC', serif";

const GREEN = "#1b7d3e";
const GREEN_DEEP = "#146432";
const RED = "#d21f2a";
const BLUE = "#1c4e9e";
const INK = "#1c1915";
const GOLD = "#e3a31a";
const IVORY = "#f4efe2";

const NUMERALS = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];

const WINDS = {
  e: ["東", RED],
  s: ["南", GREEN_DEEP],
  w: ["西", INK],
  n: ["北", BLUE],
};

function svg(body) {
  return `<svg viewBox="0 0 64 80" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body}</svg>`;
}

function pip(cx, cy, r, color) {
  const hx = (cx - r * 0.28).toFixed(2);
  const hy = (cy - r * 0.32).toFixed(2);
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/><circle cx="${hx}" cy="${hy}" r="${(r * 0.28).toFixed(2)}" fill="rgba(255,255,255,0.55)"/>`;
}

function dotOne() {
  return `<circle cx="32" cy="40" r="17" fill="none" stroke="${BLUE}" stroke-width="3.2"/>
    <circle cx="32" cy="40" r="12.2" fill="${RED}"/>
    <circle cx="32" cy="40" r="6.2" fill="${IVORY}"/>
    <circle cx="32" cy="40" r="2.8" fill="${GREEN}"/>
    <circle cx="27.4" cy="34.6" r="2.3" fill="rgba(255,255,255,0.4)"/>`;
}

const DOTS = {
  2: { r: 7, color: GREEN, pts: [[22, 26], [42, 54]] },
  3: { r: 6.2, color: BLUE, pts: [[20, 22], [32, 40], [44, 58]] },
  4: { r: 6, color: GREEN, pts: [[20, 24], [44, 24], [20, 56], [44, 56]] },
  5: { r: 5.5, color: BLUE, accent: 2, accentColor: RED, pts: [[20, 22], [44, 22], [32, 40], [20, 58], [44, 58]] },
  6: { r: 5, color: BLUE, pts: [[22, 18], [42, 18], [22, 40], [42, 40], [22, 62], [42, 62]] },
  7: { r: 4.6, color: GREEN, accent: 3, accentColor: RED, pts: [[22, 18], [42, 18], [16, 40], [32, 40], [48, 40], [22, 62], [42, 62]] },
  8: { r: 4.3, color: BLUE, pts: [[22, 15], [42, 15], [22, 31], [42, 31], [22, 47], [42, 47], [22, 63], [42, 63]] },
  9: { r: 4.4, color: BLUE, accent: 4, accentColor: RED, pts: [[18, 18], [32, 18], [46, 18], [18, 40], [32, 40], [46, 40], [18, 62], [32, 62], [46, 62]] },
};

function dots(rank) {
  if (rank === 1) return dotOne();
  const spec = DOTS[rank];
  return spec.pts.map((pt, index) => {
    const color = spec.accent === index ? spec.accentColor : spec.color;
    return pip(pt[0], pt[1], spec.r, color);
  }).join("");
}

function vStick(cx, cy, h, color) {
  const w = 6.4;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const joint = color === RED ? "#f6d7a8" : "#e7f6d8";
  return `<g><rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w}" height="${h}" rx="3.1" fill="${color}"/><rect x="${(x + 2).toFixed(2)}" y="${(y + 1.5).toFixed(2)}" width="1.4" height="${Math.max(0, h - 3).toFixed(2)}" rx="0.7" fill="rgba(255,255,255,0.4)"/><rect x="${(x - 0.4).toFixed(2)}" y="${(cy - 1).toFixed(2)}" width="${(w + 0.8).toFixed(2)}" height="2" rx="1" fill="${joint}"/></g>`;
}

function hStick(cx, cy, w, color) {
  const h = 6.4;
  const x = cx - w / 2;
  const y = cy - h / 2;
  return `<g><rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w}" height="${h}" rx="3.1" fill="${color}"/><rect x="${(x + 1.6).toFixed(2)}" y="${(y + 1.8).toFixed(2)}" width="${Math.max(0, w - 3.2).toFixed(2)}" height="1.4" rx="0.7" fill="rgba(255,255,255,0.4)"/></g>`;
}

function sticks(list) {
  return list.map(([cx, cy, size, color, horizontal]) => (
    horizontal ? hStick(cx, cy, size, color) : vStick(cx, cy, size, color)
  )).join("");
}

function bird() {
  return `<path d="M21 49c-9-2-13-9-10-15 2 5 7 8 13 9-2 2-3 5-3 6z" fill="${GREEN_DEEP}"/>
    <path d="M18 44c-8-1-11-6-8-12 2 4 6 6 10 7z" fill="${GREEN}"/>
    <ellipse cx="33" cy="49" rx="14" ry="10" fill="${GREEN}"/>
    <path d="M24 47c7-9 16-8 19-1-7 1-13 3-19 1z" fill="${GREEN_DEEP}"/>
    <circle cx="46" cy="40" r="7" fill="#23924c"/>
    <path d="M51 39.5 59 36.2 51.4 43z" fill="${GOLD}"/>
    <circle cx="47.4" cy="38.2" r="1.25" fill="${INK}"/>
    <circle cx="47" cy="37.8" r="0.4" fill="#fff"/>
    <path d="M43 33.5c1.2-5 4.4-6.2 6.2-2.6" fill="none" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M29 58.2 27 66.5M29.2 58.2 32.4 66.5" fill="none" stroke="${GOLD}" stroke-width="1.35" stroke-linecap="round"/>`;
}

function bamboo(rank) {
  if (rank === 1) return bird();
  if (rank === 2) return sticks([[25, 40, 52, GREEN], [39, 40, 52, GREEN]]);
  if (rank === 3) return sticks([[18, 40, 52, GREEN], [32, 40, 52, BLUE], [46, 40, 52, GREEN]]);
  if (rank === 4) {
    return sticks([
      [24, 23, 28, GREEN], [42, 23, 28, GREEN],
      [24, 57, 28, GREEN], [42, 57, 28, GREEN],
    ]);
  }
  if (rank === 5) {
    return sticks([
      [20, 22, 24, GREEN], [44, 22, 24, GREEN],
      [32, 40, 30, RED, true],
      [20, 58, 24, GREEN], [44, 58, 24, GREEN],
    ]);
  }
  if (rank === 6) {
    const parts = [];
    for (const y of [18, 40, 62]) {
      parts.push([23, y, 15, GREEN], [41, y, 15, BLUE]);
    }
    return sticks(parts);
  }
  if (rank === 7) {
    return sticks([
      [18, 18, 16, GREEN], [32, 18, 16, GREEN], [46, 18, 16, GREEN],
      [32, 40, 34, RED, true],
      [18, 62, 16, GREEN], [32, 62, 16, GREEN], [46, 62, 16, GREEN],
    ]);
  }
  if (rank === 8) {
    const parts = [];
    for (const y of [14, 30, 46, 62]) parts.push([23, y, 13, GREEN], [41, y, 13, GREEN]);
    return sticks(parts);
  }
  const parts = [];
  for (const y of [18, 40, 62]) {
    for (const x of [17, 32, 47]) {
      const color = x === 32 && y === 40 ? RED : GREEN;
      parts.push([x, y, 14, color]);
    }
  }
  return sticks(parts);
}

function glyph(char, x, y, size, color) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="${size}" font-weight="700" fill="${color}">${char}</text>`;
}

function character(rank) {
  // The single stroke of 一 is easy to lose at tile size, so it is drawn as a bar.
  const numeral = rank === 1
    ? `<rect x="16" y="27" width="32" height="4.5" rx="1.4" fill="${INK}"/>`
    : glyph(NUMERALS[rank - 1], 32, 36, 28, INK);
  return `${numeral}${glyph("萬", 32, 66, 22, RED)}`;
}

function honor(char, color) {
  return `<rect x="13" y="14" width="38" height="52" rx="6" fill="none" stroke="${color}" stroke-width="2" opacity="0.4"/>${glyph(char, 32, 54, 36, color)}`;
}

function redDragon() {
  return `<circle cx="32" cy="40" r="20" fill="none" stroke="${RED}" stroke-width="3"/>${glyph("中", 32, 52, 34, RED)}`;
}

function greenDragon() {
  return `<circle cx="32" cy="40" r="20" fill="none" stroke="${GREEN}" stroke-width="3"/>${glyph("發", 32, 52, 32, GREEN)}`;
}

function whiteDragon() {
  return `<rect x="16" y="18" width="32" height="44" rx="3" fill="none" stroke="${BLUE}" stroke-width="3.5"/><rect x="21" y="23" width="22" height="34" rx="2" fill="none" stroke="${BLUE}" stroke-width="1.5"/>`;
}

function illustrated(face) {
  if (face.suit === "dot") return svg(dots(face.rank));
  if (face.suit === "bam") return svg(bamboo(face.rank));
  if (face.suit === "char") return svg(character(face.rank));
  if (face.suit === "wind") {
    const [char, color] = WINDS[face.rank];
    return svg(honor(char, color));
  }
  if (face.suit === "dragon" && face.rank === "r") return svg(redDragon());
  if (face.suit === "dragon" && face.rank === "g") return svg(greenDragon());
  if (face.suit === "dragon" && face.rank === "w") return svg(whiteDragon());
  return svg("");
}

function escapeAttr(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/**
 * Draw one face. Illustrated sets are painted here. An image set (stage 2)
 * supplies face.src and is drawn as a picture; anything else falls back to the name.
 */
export function renderFace(faceId, tileSet) {
  const face = tileSet.faces.find((item) => item.id === faceId);
  if (!face) return "";
  if (tileSet.renderer === "image" && face.src) {
    return `<img alt="" src="${escapeAttr(face.src)}" draggable="false">`;
  }
  if (tileSet.renderer === "illustrated") return illustrated(face);
  if (tileSet.renderer === "holiday") return renderHolidayFace(face.icon);
  return `<span class="face-fallback">${escapeAttr(face.name)}</span>`;
}
