/** Inline holiday faces. Shapes and colors are meant to read at phone size. */

const RED = "#d21f2a";
const GREEN = "#1b7d3e";
const GREEN_DEEP = "#0f5c30";
const GOLD = "#e3a31a";
const CREAM = "#fff8ee";
const BROWN = "#8a4b2a";
const BROWN_DEEP = "#5c3018";
const BLUE = "#1c4e9e";
const WHITE = "#f7f4ee";
const INK = "#1c1915";
const ORANGE = "#f08a24";

function svg(body) {
  return `<svg viewBox="0 0 64 80" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body}</svg>`;
}

function star(cx, cy, r, color) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.42;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    points.push(`${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`);
  }
  return `<polygon points="${points.join(" ")}" fill="${color}"/>`;
}

const ICONS = {
  tree: () => `
    <polygon points="32,10 46,30 18,30" fill="${GREEN}"/>
    <polygon points="32,22 50,42 14,42" fill="${GREEN_DEEP}"/>
    <polygon points="32,34 54,56 10,56" fill="${GREEN}"/>
    <rect x="27" y="56" width="10" height="12" rx="1.5" fill="${BROWN}"/>
    ${star(32, 12, 6, GOLD)}`,
  snowflake: () => {
    const arms = [];
    for (let i = 0; i < 6; i += 1) {
      arms.push(`<g transform="rotate(${i * 60} 32 40)"><rect x="30.2" y="14" width="3.6" height="26" rx="1.8" fill="${BLUE}"/><rect x="24" y="24" width="16" height="3.2" rx="1.6" fill="${BLUE}"/></g>`);
    }
    return `${arms.join("")}<circle cx="32" cy="40" r="4.2" fill="#8ec0ff"/>`;
  },
  gift: () => `
    <rect x="12" y="30" width="40" height="34" rx="3" fill="${RED}"/>
    <rect x="28" y="30" width="8" height="34" fill="${GOLD}"/>
    <rect x="12" y="43" width="40" height="8" fill="${GOLD}"/>
    <ellipse cx="24" cy="26" rx="8" ry="6" fill="${GOLD}"/>
    <ellipse cx="40" cy="26" rx="8" ry="6" fill="${GOLD}"/>
    <rect x="29" y="18" width="6" height="14" rx="1" fill="${GOLD}"/>`,
  cane: () => `
    <path d="M24 68 V36 a14 14 0 0 1 28 0" fill="none" stroke="${RED}" stroke-width="11" stroke-linecap="round"/>
    <path d="M24 68 V36 a14 14 0 0 1 28 0" fill="none" stroke="${WHITE}" stroke-width="11" stroke-dasharray="8 8" stroke-linecap="butt"/>`,
  ornament: () => `
    <rect x="28" y="12" width="8" height="8" rx="1.5" fill="${GOLD}"/>
    <rect x="30.5" y="8" width="3" height="6" rx="1" fill="${GOLD}"/>
    <circle cx="32" cy="44" r="20" fill="${RED}"/>
    <circle cx="24" cy="36" r="6" fill="rgba(255,255,255,0.35)"/>
    <path d="M18 48 h28" stroke="${GOLD}" stroke-width="2.5" fill="none"/>`,
  stocking: () => `
    <path d="M22 14 h20 v30 l14 8 v12 a8 8 0 0 1-8 8 H24 a8 8 0 0 1-8-8 V48 Z" fill="${RED}"/>
    <rect x="20" y="12" width="24" height="12" rx="2" fill="${WHITE}"/>
    <path d="M24 18 h4 M32 18 h4 M40 18 h2" stroke="${RED}" stroke-width="1.4"/>`,
  snowman: () => `
    <circle cx="32" cy="54" r="14" fill="${WHITE}"/>
    <circle cx="32" cy="34" r="10" fill="${WHITE}"/>
    <circle cx="28.5" cy="32" r="1.4" fill="${INK}"/>
    <circle cx="35.5" cy="32" r="1.4" fill="${INK}"/>
    <polygon points="34,35 42,37 34,39" fill="${ORANGE}"/>
    <rect x="22" y="40" width="20" height="5" rx="2" fill="${RED}"/>
    <rect x="24" y="16" width="16" height="6" rx="1" fill="${INK}"/>
    <rect x="27" y="10" width="10" height="8" fill="${INK}"/>`,
  star: () => star(32, 40, 24, GOLD),
  bell: () => `
    <path d="M32 12 a3 3 0 0 1 3 3 v3 c10 2 16 10 16 20 v8 H13 v-8 c0-10 6-18 16-20 v-3 a3 3 0 0 1 3-3 z" fill="${GOLD}"/>
    <rect x="12" y="46" width="40" height="6" rx="2" fill="#c48a12"/>
    <circle cx="32" cy="58" r="5" fill="${GOLD}"/>
    <rect x="30" y="16" width="4" height="8" fill="#c48a12"/>`,
  reindeer: () => `
    <path d="M16 22 l6 10 M22 16 l2 14 M26 20 l2 8 M48 22 l-6 10 M42 16 l-2 14 M38 20 l-2 8" stroke="${BROWN_DEEP}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="32" cy="46" rx="14" ry="12" fill="${BROWN}"/>
    <ellipse cx="18" cy="44" rx="5" ry="4" fill="${BROWN}"/>
    <ellipse cx="46" cy="44" rx="5" ry="4" fill="${BROWN}"/>
    <circle cx="27" cy="44" r="1.6" fill="${INK}"/>
    <circle cx="37" cy="44" r="1.6" fill="${INK}"/>
    <circle cx="32" cy="50" r="3.2" fill="${RED}"/>`,
  gingerbread: () => `
    <circle cx="32" cy="22" r="9" fill="${BROWN}"/>
    <rect x="26" y="30" width="12" height="18" rx="5" fill="${BROWN}"/>
    <rect x="14" y="32" width="12" height="7" rx="3" transform="rotate(-20 20 35)" fill="${BROWN}"/>
    <rect x="38" y="32" width="12" height="7" rx="3" transform="rotate(20 44 35)" fill="${BROWN}"/>
    <rect x="24" y="46" width="6" height="16" rx="3" transform="rotate(12 27 54)" fill="${BROWN}"/>
    <rect x="34" y="46" width="6" height="16" rx="3" transform="rotate(-12 37 54)" fill="${BROWN}"/>
    <circle cx="29" cy="20" r="1.3" fill="${WHITE}"/>
    <circle cx="35" cy="20" r="1.3" fill="${WHITE}"/>
    <path d="M29 24 q3 3 6 0" stroke="${WHITE}" stroke-width="1.4" fill="none"/>
    <circle cx="32" cy="36" r="1.5" fill="${WHITE}"/>
    <circle cx="32" cy="42" r="1.5" fill="${WHITE}"/>`,
  holly: () => `
    <ellipse cx="22" cy="40" rx="14" ry="8" transform="rotate(-40 22 40)" fill="${GREEN}"/>
    <ellipse cx="42" cy="40" rx="14" ry="8" transform="rotate(40 42 40)" fill="${GREEN_DEEP}"/>
    <ellipse cx="32" cy="52" rx="14" ry="8" transform="rotate(0 32 52)" fill="${GREEN}"/>
    <circle cx="28" cy="36" r="4.5" fill="${RED}"/>
    <circle cx="38" cy="38" r="4.5" fill="${RED}"/>
    <circle cx="32" cy="46" r="4.5" fill="${RED}"/>`,
  candle: () => `
    <rect x="24" y="30" width="16" height="34" rx="2" fill="${CREAM}"/>
    <rect x="18" y="60" width="28" height="6" rx="2" fill="${GREEN}"/>
    <path d="M32 28 q6 8 0 16 q-6-8 0-16 z" fill="${ORANGE}"/>
    <path d="M32 32 q3 5 0 9 q-3-4 0-9 z" fill="${GOLD}"/>`,
  mitten: () => `
    <path d="M24 28 h18 a8 8 0 0 1 8 8 v18 a10 10 0 0 1-10 10 H26 a10 10 0 0 1-10-10 V46 l-4-2 a6 6 0 0 1-2-8 l6-4 v-4 z" fill="${RED}"/>
    <rect x="20" y="18" width="26" height="14" rx="3" fill="${WHITE}"/>
    <path d="M26 24 h4 M34 24 h4" stroke="${RED}" stroke-width="1.5"/>`,
  wreath: () => `
    <circle cx="32" cy="38" r="18" fill="none" stroke="${GREEN}" stroke-width="8"/>
    <circle cx="32" cy="38" r="18" fill="none" stroke="${GREEN_DEEP}" stroke-width="3" stroke-dasharray="4 6"/>
    <path d="M24 54 q8 10 16 0 q-4 8-8 8 q-4 0-8-8 z" fill="${RED}"/>
    <circle cx="32" cy="62" r="3" fill="${RED}"/>`,
  cocoa: () => `
    <path d="M16 32 h28 v22 a10 10 0 0 1-10 10 H26 a10 10 0 0 1-10-10 Z" fill="${BROWN}"/>
    <path d="M44 38 h4 a8 8 0 0 1 0 16 h-4" fill="none" stroke="${BROWN}" stroke-width="4"/>
    <ellipse cx="30" cy="32" rx="14" ry="5" fill="${BROWN_DEEP}"/>
    <circle cx="24" cy="28" r="4" fill="${WHITE}"/>
    <circle cx="32" cy="26" r="4.5" fill="${WHITE}"/>
    <circle cx="39" cy="29" r="3.5" fill="${WHITE}"/>`,
  hat: () => `
    <path d="M10 52 h44 a4 4 0 0 0 0-8 H36 L44 22 a12 12 0 0 0-22 2 L14 44 h-4 a4 4 0 0 0 0 8 z" fill="${RED}"/>
    <rect x="8" y="46" width="48" height="12" rx="6" fill="${WHITE}"/>
    <circle cx="46" cy="20" r="6" fill="${WHITE}"/>`,
  sleigh: () => `
    <path d="M12 36 h28 l8 10 H16 Z" fill="${RED}"/>
    <path d="M14 46 h40 a8 8 0 0 1 0 8 H18" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
    <rect x="20" y="26" width="12" height="10" rx="1.5" fill="${GREEN}"/>
    <rect x="25" y="26" width="2.5" height="10" fill="${GOLD}"/>
    <path d="M10 32 h8" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>`,
  bow: () => `
    <ellipse cx="20" cy="36" rx="12" ry="10" fill="${RED}"/>
    <ellipse cx="44" cy="36" rx="12" ry="10" fill="${RED}"/>
    <circle cx="32" cy="36" r="6" fill="#a81822"/>
    <path d="M28 40 l-6 18 h8 z" fill="${RED}"/>
    <path d="M36 40 l6 18 h-8 z" fill="#a81822"/>`,
  lights: () => `
    <path d="M8 28 q12 10 24 0 t24 0" fill="none" stroke="${GREEN_DEEP}" stroke-width="2.5"/>
    <circle cx="14" cy="34" r="6" fill="${RED}"/>
    <circle cx="28" cy="26" r="6" fill="${GOLD}"/>
    <circle cx="42" cy="34" r="6" fill="${BLUE}"/>
    <circle cx="54" cy="28" r="6" fill="${GREEN}"/>
    <rect x="12" y="28" width="4" height="4" fill="${INK}"/>
    <rect x="26" y="20" width="4" height="4" fill="${INK}"/>
    <rect x="40" y="28" width="4" height="4" fill="${INK}"/>
    <rect x="52" y="22" width="4" height="4" fill="${INK}"/>`,
};

export function renderHolidayFace(icon) {
  const draw = ICONS[icon];
  return svg(draw ? draw() : "");
}
