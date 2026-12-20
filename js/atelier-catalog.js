import { CUTE_SVG_STICKERS } from "./cute-stickers.js";

/**
 * 纸艺工坊核心资产库：
 *  - 10 款 3D 雕塑立体火漆印章 + 7 色复古火漆蜡
 *  - 20 款高颜值手账图案信笺（涵盖圣诞、可爱马卡龙、法式手撕、复古盐系）
 *  - 34 款自由拖拽模切贴纸（可爱萌趣 + 圣诞限定 + 法式复古 + 手撕和纸胶带）
 */

export const WAX_SEALS = [
  {
    id: "fleur",
    name: "法式鸢尾",
    relief: `
      <path d="M50 15 C41 28 39 43 50 60 C61 43 59 28 50 15 Z"/>
      <path d="M47 58 C34 38 19 36 18 49 C17 59 27 63 36 56 C31 53 31 46 37 46 C42 46 45 52 46 59 Z"/>
      <path d="M53 58 C66 38 81 36 82 49 C83 59 73 63 64 56 C69 53 69 46 63 46 C58 46 55 52 54 59 Z"/>
      <rect x="29" y="59" width="42" height="7" rx="3.5"/>
      <path d="M44 67 L56 67 L53 82 L50 86 L47 82 Z"/>
      <path d="M38 67 C37 76 32 80 26 81 C34 83 41 77 44 67 Z"/>
      <path d="M62 67 C63 76 68 80 74 81 C66 83 59 77 56 67 Z"/>
    `
  },
  {
    id: "rose",
    name: "维多利亚玫瑰",
    relief: `
      <circle cx="50" cy="43" r="22" fill="none" stroke="currentColor" stroke-width="5.5"/>
      <path d="M50 27 C40 27 33 34 33 43 C33 52 41 59 50 59 C60 59 66 52 66 43 C66 35 60 30 52 30 C45 30 40 35 40 42 C40 48 45 53 51 53 C56 53 60 49 59 43 C58 39 54 36 49 38 C46 39 46 44 50 45" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M50 64 L50 86" stroke="currentColor" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M50 76 C37 76 28 70 24 62 C35 63 43 68 50 72 Z"/>
      <path d="M50 72 C63 72 72 66 76 58 C65 59 57 64 50 68 Z"/>
    `
  },
  {
    id: "laurel",
    name: "月桂冠冕",
    relief: `
      <path d="M44 82 C21 72 15 44 29 20" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M56 82 C79 72 85 44 71 20" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/>
      <ellipse cx="21" cy="48" rx="9" ry="4.5" transform="rotate(-24 21 48)"/>
      <ellipse cx="24" cy="34" rx="9" ry="4.5" transform="rotate(-48 24 34)"/>
      <ellipse cx="25" cy="62" rx="9" ry="4.5" transform="rotate(10 25 62)"/>
      <ellipse cx="34" cy="73" rx="8.5" ry="4.2" transform="rotate(34 34 73)"/>
      <ellipse cx="79" cy="48" rx="9" ry="4.5" transform="rotate(24 79 48)"/>
      <ellipse cx="76" cy="34" rx="9" ry="4.5" transform="rotate(48 76 34)"/>
      <ellipse cx="75" cy="62" rx="9" ry="4.5" transform="rotate(-10 75 62)"/>
      <ellipse cx="66" cy="73" rx="8.5" ry="4.2" transform="rotate(-34 66 73)"/>
      <polygon points="50,22 54.5,35 68,36 57.5,44.5 61,58 50,50 39,58 42.5,44.5 32,36 45.5,35"/>
      <circle cx="50" cy="69" r="5"/>
    `
  },
  {
    id: "celestial",
    name: "日月星辰",
    relief: `
      <path d="M55 18 A31 31 0 1 0 78 72 A23 23 0 1 1 55 18 Z"/>
      <polygon points="64,22 67.5,33 78.5,36.5 67.5,40 64,51 60.5,40 49.5,36.5 60.5,33"/>
      <polygon points="48,47 50.5,54 57.5,56.5 50.5,59 48,66 45.5,59 38.5,56.5 45.5,54"/>
      <circle cx="74" cy="54" r="4"/>
      <circle cx="38" cy="30" r="3.2"/>
      <circle cx="60" cy="70" r="3.4"/>
    `
  },
  {
    id: "bee",
    name: "拿破仑金蜂",
    relief: `
      <ellipse cx="50" cy="57" rx="12" ry="20"/>
      <circle cx="50" cy="31" r="8"/>
      <path d="M39 43 C19 30 13 47 25 57 C31 61 37 58 41 51 Z"/>
      <path d="M61 43 C81 30 87 47 75 57 C69 61 63 58 59 51 Z"/>
      <path d="M40 54 C25 58 23 69 33 71 C38 72 41 67 42 61 Z"/>
      <path d="M60 54 C75 58 77 69 67 71 C62 72 59 67 58 61 Z"/>
      <path d="M45 24 C42 17 36 15 31 17" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
      <path d="M55 24 C58 17 64 15 69 17" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    `
  },
  {
    id: "key",
    name: "巴洛克心钥",
    relief: `
      <circle cx="50" cy="32" r="14.5" fill="none" stroke="currentColor" stroke-width="6.5"/>
      <circle cx="50" cy="32" r="5" fill="currentColor"/>
      <circle cx="34" cy="32" r="5"/>
      <circle cx="66" cy="32" r="5"/>
      <circle cx="50" cy="17" r="4.8"/>
      <rect x="46" y="45" width="8" height="39" rx="3.5"/>
      <rect x="53" y="61" width="16" height="6.5" rx="2.5"/>
      <rect x="53" y="72" width="13" height="6.5" rx="2.5"/>
      <rect x="41" y="51" width="18" height="5.5" rx="2.5"/>
    `
  },
  {
    id: "sakura",
    name: "京都八重樱",
    relief: `
      <g transform="translate(50 50)">
        <path d="M0 -4 C-12 -17 -13 -32 -4 -35 L0 -27 L4 -35 C13 -32 12 -17 0 -4 Z" transform="rotate(0)"/>
        <path d="M0 -4 C-12 -17 -13 -32 -4 -35 L0 -27 L4 -35 C13 -32 12 -17 0 -4 Z" transform="rotate(72)"/>
        <path d="M0 -4 C-12 -17 -13 -32 -4 -35 L0 -27 L4 -35 C13 -32 12 -17 0 -4 Z" transform="rotate(144)"/>
        <path d="M0 -4 C-12 -17 -13 -32 -4 -35 L0 -27 L4 -35 C13 -32 12 -17 0 -4 Z" transform="rotate(216)"/>
        <path d="M0 -4 C-12 -17 -13 -32 -4 -35 L0 -27 L4 -35 C13 -32 12 -17 0 -4 Z" transform="rotate(288)"/>
        <circle cx="0" cy="0" r="8"/>
      </g>
    `
  },
  {
    id: "crane",
    name: "流云仙鹤",
    relief: `
      <path d="M16 57 C30 43 48 40 64 45 C73 47 80 39 85 31 C80 46 71 57 56 58 C42 59 29 60 16 57 Z"/>
      <path d="M46 47 C39 32 28 20 18 19 C25 30 31 39 37 49 Z"/>
      <path d="M54 45 C59 31 67 21 75 17 C71 28 66 38 61 46 Z"/>
      <path d="M20 71 C34 65 46 66 58 72 C69 77 77 75 84 69" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
      <circle cx="33" cy="79" r="3.8"/><circle cx="64" cy="80" r="3.2"/>
    `
  },
  {
    id: "compass",
    name: "航海罗盘",
    relief: `
      <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="4.2"/>
      <polygon points="50,15 57,43 85,50 57,57 50,85 43,57 15,50 43,43"/>
      <polygon points="28,28 47,43 72,28 57,47 72,72 53,57 28,72 43,53" opacity="0.82"/>
      <circle cx="50" cy="50" r="6.5"/>
    `
  },
  {
    id: "monogram",
    name: "古典单字母",
    relief: null
  }
];

export const WAX_COLORS = [
  { id: "burgundy", name: "勃艮第酒红", light: "#c9443e", mid: "#8c1a19", dark: "#4f0b0c", ink: "#f6d9ae", spec: "#ffdfbe" },
  { id: "gold",     name: "古董鎏金",   light: "#ecd08a", mid: "#b98b38", dark: "#735016", ink: "#fff4d2", spec: "#fff8de" },
  { id: "rose",     name: "干枯玫瑰",   light: "#d69092", mid: "#a25a60", dark: "#663036", ink: "#fceee9", spec: "#ffeae6" },
  { id: "pine",     name: "松林墨绿",   light: "#4e7c63", mid: "#284e3a", dark: "#132a1d", ink: "#e8d2a2", spec: "#dff2e6" },
  { id: "navy",     name: "午夜普鲁士", light: "#4a658c", mid: "#263957", dark: "#111d30", ink: "#e4eefc", spec: "#dce9ff" },
  { id: "ivory",    name: "珍珠象牙",   light: "#fcf9f2", mid: "#dfd4c0", dark: "#b2a38a", ink: "#6f563a", spec: "#ffffff" },
  { id: "bronze",   name: "焦糖古铜",   light: "#cc8e5e", mid: "#8f562e", dark: "#542c12", ink: "#f9e0be", spec: "#ffe4c4" }
];

export function buildSculptedWaxSealSVG(seal, wax, fallbackChar = "N", uid = "main") {
  const filterId = `wax-emboss-${uid}`;
  const gradId = `wax-grad-${uid}`;
  const innerContent = seal.relief
    ? `<g fill="${wax.ink}" color="${wax.ink}">${seal.relief}</g>`
    : `<text x="50" y="64" text-anchor="middle" fill="${wax.ink}" font-family="Cormorant Garamond, Noto Serif SC, serif" font-size="42" font-weight="600">${fallbackChar}</text>`;

  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="sculpted-wax-svg">
      <defs>
        <radialGradient id="${gradId}" cx="34%" cy="28%" r="72%">
          <stop offset="0%" stop-color="${wax.light}"/>
          <stop offset="56%" stop-color="${wax.mid}"/>
          <stop offset="100%" stop-color="${wax.dark}"/>
        </radialGradient>
        <filter id="${filterId}" x="-18%" y="-18%" width="136%" height="136%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.35" result="blur"/>
          <feSpecularLighting in="blur" surfaceScale="4.5" specularConstant="1.05" specularExponent="22" lighting-color="${wax.spec}" result="spec">
            <feDistantLight azimuth="225" elevation="52"/>
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip"/>
          <feDropShadow dx="1" dy="1.8" stdDeviation="1.2" flood-color="#1a0505" flood-opacity="0.58" result="shadowed"/>
          <feMerge>
            <feMergeNode in="shadowed"/>
            <feMergeNode in="specClip"/>
          </feMerge>
        </filter>
      </defs>
      <path d="M50 3 C64 2 79 8 88 20 C97 32 98 48 94 63 C90 78 78 91 63 95 C48 99 30 96 18 85 C6 74 2 57 5 41 C8 25 18 11 33 5 C39 3 44 3 50 3 Z"
            fill="url(#${gradId})" stroke="${wax.dark}" stroke-width="1.2"/>
      <path d="M50 8 C63 7 75 13 83 23 C91 34 92 48 89 61 C85 74 75 86 62 90 C48 93 32 90 22 81 C11 71 8 56 10 42 C13 28 22 15 35 10 C40 8 45 8 50 8 Z"
            fill="none" stroke="${wax.light}" stroke-width="2.2" opacity="0.45"/>
      <circle cx="50" cy="50" r="37" fill="${wax.mid}" stroke="${wax.dark}" stroke-width="2.6"/>
      <circle cx="50" cy="50" r="34.2" fill="none" stroke="${wax.ink}" stroke-width="1.35" stroke-dasharray="1.8 2.4" opacity="0.72"/>
      <g filter="url(#${filterId})" transform="translate(50 50) scale(0.92) translate(-50 -50)">
        ${innerContent}
      </g>
    </svg>
  `;
}

/* ==========================================================================
   A 部分：8 款一眼可辨的手账图案信笺（彻底告别“只换颜色”）
   ========================================================================== */
export const PAPER_STOCKS = [
  {
    id: "amalfi-cotton",
    name: "留白棉纸",
    bgTop: "#faf6ec",
    bgBot: "#efe6d4",
    textMain: "#2c2018",
    textBody: "#3d3026",
    textMuted: "#867665",
    accent: "#a67c3c",
    borderColor: "rgba(166, 124, 60, 0.34)",
    patternMode: "cotton"
  },
  {
    id: "french-collage",
    name: "法式手撕干花笺",
    bgTop: "#faf4ea",
    bgBot: "#efe4d2",
    textMain: "#2d231d",
    textBody: "#42342c",
    textMuted: "#847366",
    accent: "#9e6b5e",
    borderColor: "rgba(158, 107, 94, 0.22)",
    patternMode: "image",
    imageUrl: "assets/papers/paper-french-collage.jpg"
  },
  {
    id: "xmas-holly",
    name: "圣诞松枝冬青笺",
    bgTop: "#fbf6ec",
    bgBot: "#f1e5d2",
    textMain: "#2a201a",
    textBody: "#3e2f26",
    textMuted: "#846d5b",
    accent: "#9a3438",
    borderColor: "rgba(154, 52, 56, 0.28)",
    patternMode: "xmas-holly"
  },
  {
    id: "xmas-tartan",
    name: "圣诞苏格兰格纹",
    bgTop: "#fbf6ee",
    bgBot: "#f2e7d6",
    textMain: "#2a1e18",
    textBody: "#3f2e24",
    textMuted: "#806856",
    accent: "#8f2c32",
    borderColor: "rgba(143, 44, 50, 0.34)",
    patternMode: "xmas-tartan"
  },
  {
    id: "xmas-lights-bright",
    name: "缤纷圣诞彩灯笺",
    bgTop: "#fffaf2",
    bgBot: "#f9eedc",
    textMain: "#2b1d18",
    textBody: "#422e26",
    textMuted: "#856a5a",
    accent: "#e63946",
    borderColor: "rgba(230, 57, 70, 0.32)",
    patternMode: "xmas-lights"
  },
  {
    id: "strawberry-gingham",
    name: "草莓马卡龙格纹",
    bgTop: "#fff7fa",
    bgBot: "#ffeaf2",
    textMain: "#3d222c",
    textBody: "#543240",
    textMuted: "#996b7d",
    accent: "#ff4d79",
    borderColor: "rgba(255, 77, 121, 0.34)",
    patternMode: "strawberry-gingham"
  },
  {
    id: "sky-clouds-cute",
    name: "晴空云朵手账纸",
    bgTop: "#f5fbff",
    bgBot: "#e6f4ff",
    textMain: "#1f3042",
    textBody: "#334960",
    textMuted: "#6c87a3",
    accent: "#38a3f1",
    borderColor: "rgba(56, 163, 241, 0.32)",
    patternMode: "sky-clouds"
  },
  {
    id: "lemon-polka",
    name: "奶油柠檬波点",
    bgTop: "#fffdf2",
    bgBot: "#fff5cf",
    textMain: "#382c18",
    textBody: "#4f3f24",
    textMuted: "#8c7852",
    accent: "#f59f00",
    borderColor: "rgba(245, 159, 0, 0.35)",
    patternMode: "lemon-polka"
  },
  {
    id: "vintage-lined",
    name: "复古信稿横线",
    bgTop: "#faf5e9",
    bgBot: "#f0e5d1",
    textMain: "#2b2119",
    textBody: "#3e3127",
    textMuted: "#857564",
    accent: "#9c6d42",
    borderColor: "rgba(156, 109, 66, 0.35)",
    patternMode: "lined"
  },
  {
    id: "airmail",
    name: "航空邮笺",
    bgTop: "#f9f6ee",
    bgBot: "#eee7d8",
    textMain: "#222938",
    textBody: "#353e4f",
    textMuted: "#748094",
    accent: "#b03d3c",
    borderColor: "rgba(56, 86, 132, 0.32)",
    patternMode: "airmail"
  },
  {
    id: "french-lace",
    name: "法式蕾丝边",
    bgTop: "#fcf6f2",
    bgBot: "#f2e5df",
    textMain: "#3a2428",
    textBody: "#51353a",
    textMuted: "#96767b",
    accent: "#b06a74",
    borderColor: "rgba(176, 106, 116, 0.34)",
    patternMode: "lace"
  },
  {
    id: "sheet-music",
    name: "古典五线谱",
    bgTop: "#f5ebd8",
    bgBot: "#e5d3b5",
    textMain: "#342317",
    textBody: "#4a3424",
    textMuted: "#7c6148",
    accent: "#8f5e32",
    borderColor: "rgba(128, 86, 46, 0.38)",
    patternMode: "music"
  },
  {
    id: "gingham-grid",
    name: "奶油手账格纹",
    bgTop: "#fdf9f1",
    bgBot: "#f6ecd9",
    textMain: "#362a20",
    textBody: "#4a3c2f",
    textMuted: "#8c7a68",
    accent: "#b58552",
    borderColor: "rgba(181, 133, 82, 0.35)",
    patternMode: "gingham"
  },
  {
    id: "marbled",
    name: "古书大理石纹",
    bgTop: "#f6f2ea",
    bgBot: "#e8dfd2",
    textMain: "#252329",
    textBody: "#3c3842",
    textMuted: "#7c7682",
    accent: "#9e7b47",
    borderColor: "rgba(158, 123, 71, 0.38)",
    patternMode: "marbled"
  },
  {
    id: "obsidian-star",
    name: "黑金星轨纸",
    bgTop: "#222128",
    bgBot: "#121116",
    textMain: "#f5dea2",
    textBody: "#e8dac0",
    textMuted: "#9e8f77",
    accent: "#dcb464",
    borderColor: "rgba(220, 180, 100, 0.45)",
    patternMode: "star-dark"
  },
  {
    id: "kraft-aged",
    name: "牛皮纸做旧",
    bgTop: "#dfcaab",
    bgBot: "#caa87c",
    textMain: "#2b1b10",
    textBody: "#422a19",
    textMuted: "#6f4e32",
    accent: "#7a3b26",
    borderColor: "rgba(104, 68, 38, 0.42)",
    patternMode: "kraft"
  },
  {
    id: "french-news",
    name: "法文旧报纸",
    bgTop: "#f3ebd9",
    bgBot: "#e4d6bb",
    textMain: "#231d17",
    textBody: "#372e25",
    textMuted: "#736553",
    accent: "#8c4a32",
    borderColor: "rgba(96, 78, 56, 0.36)",
    patternMode: "newspaper"
  },
  {
    id: "salt-dotgrid",
    name: "盐系点阵纸",
    bgTop: "#f9f8f4",
    bgBot: "#f0eee6",
    textMain: "#262825",
    textBody: "#3f433e",
    textMuted: "#7c827a",
    accent: "#6e826e",
    borderColor: "rgba(110, 130, 110, 0.32)",
    patternMode: "dotgrid"
  },
  {
    id: "jp-genkou",
    name: "日系方格原稿",
    bgTop: "#fbf6ea",
    bgBot: "#f2e7d2",
    textMain: "#2d241c",
    textBody: "#43362a",
    textMuted: "#847360",
    accent: "#5d7a5c",
    borderColor: "rgba(93, 122, 92, 0.36)",
    patternMode: "genkou"
  },
  {
    id: "vintage-map",
    name: "复古航海图",
    bgTop: "#f4e9d3",
    bgBot: "#e0cca8",
    textMain: "#2d2117",
    textBody: "#443222",
    textMuted: "#7a6147",
    accent: "#8e5932",
    borderColor: "rgba(130, 90, 50, 0.42)",
    patternMode: "vintagemap"
  }
];

/* ==========================================================================
   手账贴纸库：18 款手绘水彩模切 PNG 贴纸（圣诞限定 + 法式复古）+ 4 款半透明手撕和纸胶带
   ========================================================================== */
export const STICKER_CATEGORIES = [
  { id: "all",       name: "全部" },
  { id: "cute",      name: "可爱萌趣" },
  { id: "christmas", name: "圣诞限定" },
  { id: "french",    name: "法式复古" },
  { id: "washi",     name: "和纸胶带" }
];

export const STICKER_LIBRARY = [
  // 0. 鲜艳可爱萌趣 & 亮色圣诞模切贴纸（12 款高饱和糖果色）
  ...CUTE_SVG_STICKERS,

  // 1. 圣诞限定手绘水彩模切贴纸（9 款）
  { id: "xmas-tree",        name: "复古圣诞树",   category: "christmas", w: 122, h: 162, defaultRot: -0.05, image: "assets/stickers/xmas-tree.png" },
  { id: "xmas-snowglobe",   name: "雪屋水晶球",   category: "christmas", w: 126, h: 156, defaultRot: 0.04,  image: "assets/stickers/xmas-snowglobe.png" },
  { id: "xmas-wreath",      name: "冬青丝带花环", category: "christmas", w: 146, h: 150, defaultRot: -0.06, image: "assets/stickers/xmas-wreath.png" },
  { id: "xmas-gingerbread", name: "糖霜姜饼人",   category: "christmas", w: 118, h: 148, defaultRot: 0.08,  image: "assets/stickers/xmas-gingerbread.png" },
  { id: "xmas-cocoa",       name: "棉花糖热可可", category: "christmas", w: 136, h: 142, defaultRot: -0.05, image: "assets/stickers/xmas-cocoa.png" },
  { id: "xmas-candycane",   name: "红丝带拐杖糖", category: "christmas", w: 128, h: 148, defaultRot: 0.06,  image: "assets/stickers/xmas-candycane.png" },
  { id: "xmas-bells",       name: "古董圣诞铃铛", category: "christmas", w: 148, h: 140, defaultRot: -0.07, image: "assets/stickers/xmas-bells.png" },
  { id: "xmas-gift",        name: "火漆圣诞礼盒", category: "christmas", w: 142, h: 144, defaultRot: 0.05,  image: "assets/stickers/xmas-gift.png" },
  { id: "xmas-fawn",        name: "红围巾小鹿",   category: "christmas", w: 124, h: 156, defaultRot: -0.04, image: "assets/stickers/xmas-fawn.png" },

  // 2. 法式复古手绘水彩模切贴纸（9 款）
  { id: "fr-rose",          name: "干花玫瑰束",   category: "french",    w: 132, h: 152, defaultRot: -0.08, image: "assets/stickers/fr-rose.png" },
  { id: "fr-cafe",          name: "巴黎拿铁可颂", category: "french",    w: 152, h: 122, defaultRot: 0.05,  image: "assets/stickers/fr-cafe.png" },
  { id: "fr-camera",        name: "古董胶片相机", category: "french",    w: 152, h: 102, defaultRot: -0.06, image: "assets/stickers/fr-camera.png" },
  { id: "fr-letter",        name: "火漆小情书",   category: "french",    w: 144, h: 112, defaultRot: 0.07,  image: "assets/stickers/fr-letter.png" },
  { id: "fr-key",           name: "丝带黄铜钥匙", category: "french",    w: 114, h: 150, defaultRot: 0.14,  image: "assets/stickers/fr-key.png" },
  { id: "fr-butterfly",     name: "凤尾蝶标本",   category: "french",    w: 148, h: 120, defaultRot: -0.12, image: "assets/stickers/fr-butterfly.png" },
  { id: "fr-suitcase",      name: "复古皮旅行箱", category: "french",    w: 148, h: 128, defaultRot: -0.04, image: "assets/stickers/fr-suitcase.png" },
  { id: "fr-watch",         name: "金链古董怀表", category: "french",    w: 142, h: 148, defaultRot: 0.06,  image: "assets/stickers/fr-watch.png" },
  { id: "fr-moon",          name: "云端金箔新月", category: "french",    w: 146, h: 132, defaultRot: -0.05, image: "assets/stickers/fr-moon.png" },

  // 3. 半透明手撕和纸胶带（4 款）
  { id: "washi-gingham",    name: "奶油格纹胶带", category: "washi",     w: 172, h: 38,  defaultRot: -0.16 },
  { id: "washi-crimson",    name: "圣诞金点胶带", category: "washi",     w: 172, h: 38,  defaultRot: 0.14 },
  { id: "washi-sage",       name: "松绿斜纹胶带", category: "washi",     w: 172, h: 38,  defaultRot: -0.12 },
  { id: "washi-kraft",      name: "手撕牛皮胶带", category: "washi",     w: 174, h: 40,  defaultRot: 0.18 }
];

/* 预加载所有手绘 PNG 贴纸与插画卡纸，加载完成后自动通知刷新画布 */
const assetImageMap = new Map();
const assetListeners = new Set();

export function onAtelierAssetsLoaded(cb) {
  assetListeners.add(cb);
}

function preloadImageAsset(url) {
  if (!url || assetImageMap.has(url)) return assetImageMap.get(url);
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    textureCache.clear();
    assetListeners.forEach((fn) => {
      try { fn(url); } catch {}
    });
  };
  img.src = url;
  assetImageMap.set(url, img);
  return img;
}

STICKER_LIBRARY.forEach((s) => { if (s.image) preloadImageAsset(s.image); });
PAPER_STOCKS.forEach((p) => { if (p.imageUrl) preloadImageAsset(p.imageUrl); });

/** 注册用户上传的自定义图片为可复用手账贴纸（自动加入贴纸托盘顶部） */
export function registerCustomSticker({ name, dataUrl, width, height }) {
  const maxSide = 148;
  const ratio = width && height ? width / height : 1;
  const w = ratio >= 1 ? maxSide : Math.round(maxSide * ratio);
  const h = ratio >= 1 ? Math.round(maxSide / ratio) : maxSide;
  const id = `custom_${Date.now()}_${Math.floor(Math.random() * 999)}`;
  const def = {
    id,
    name: (name || "我的贴纸").slice(0, 8),
    category: "custom",
    w: Math.max(64, w),
    h: Math.max(64, h),
    defaultRot: 0,
    image: dataUrl
  };
  STICKER_LIBRARY.unshift(def);
  preloadImageAsset(dataUrl);
  return def;
}

/* ==========================================================================
   图案信笺高精度生成器（带缓存，侧边预览与内页 100% 同步）
   ========================================================================== */
const textureCache = new Map();

export function getPaperTextureCanvas(stock) {
  if (textureCache.has(stock.id)) {
    return textureCache.get(stock.id);
  }

  const W = 720;
  const H = 1080;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");

  // 1. 柔和底纸渐变
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, stock.bgTop);
  grad.addColorStop(1, stock.bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // 极细微纸张颗粒
  let seed = 7919;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  ctx.fillStyle = stock.patternMode === "star-dark" ? "rgba(255,240,210,0.03)" : "rgba(116,92,66,0.035)";
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(rand() * W, rand() * H, 2, 2);
  }

  // 2. 绘制各款鲜明独特的手账素材纸图案！
  if (stock.patternMode === "image" && stock.imageUrl) {
    const img = preloadImageAsset(stock.imageUrl);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, W, H);
    }
  } else if (stock.patternMode === "xmas-holly") {
    // 圣诞松枝冬青信笺：四角精致手绘松枝红果 + 金箔小星芒，中间纯净留白便于书写
    ctx.save();
    const drawCornerHolly = (cx, cy, sx, sy) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);
      // 松针枝条
      ctx.strokeStyle = "#3f5d42";
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(16, 18); ctx.quadraticCurveTo(82, 24, 152, 42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, 18); ctx.quadraticCurveTo(26, 84, 44, 154); ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "rgba(56, 88, 58, 0.85)";
      for (let t = 28; t <= 140; t += 12) {
        ctx.beginPath(); ctx.moveTo(t, 20 + t * 0.14); ctx.lineTo(t + 10, 6 + t * 0.14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(t, 20 + t * 0.14); ctx.lineTo(t + 8, 36 + t * 0.14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(20 + t * 0.14, t); ctx.lineTo(6 + t * 0.14, t + 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(20 + t * 0.14, t); ctx.lineTo(36 + t * 0.14, t + 8); ctx.stroke();
      }
      // 复古冬青红果簇
      const berries = [[34, 34, 7.5], [48, 28, 6.2], [30, 49, 6.2], [68, 34, 5.2], [36, 70, 5.2]];
      berries.forEach(([bx, by, br]) => {
        ctx.fillStyle = "#9c2d34";
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255, 224, 214, 0.65)";
        ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.28, 0, Math.PI * 2); ctx.fill();
      });
      // 金箔点缀小星
      ctx.fillStyle = "rgba(206, 162, 74, 0.72)";
      [[112, 56, 3], [58, 114, 2.8], [88, 76, 2.2]].forEach(([gx, gy, gr]) => {
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    };
    drawCornerHolly(22, 22, 1, 1);
    drawCornerHolly(W - 22, 22, -1, 1);
    drawCornerHolly(22, H - 22, 1, -1);
    drawCornerHolly(W - 22, H - 22, -1, -1);
    ctx.restore();
  } else if (stock.patternMode === "xmas-tartan") {
    // 圣诞苏格兰格纹外框 + 暖象牙手账内芯（既有浓厚圣诞仪式感，又丝毫不影响读字）
    ctx.save();
    ctx.fillStyle = "#7a242a";
    ctx.fillRect(0, 0, W, H);
    // 松绿宽条纹
    ctx.fillStyle = "rgba(38, 76, 54, 0.72)";
    for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 26, H);
    for (let y = 0; y < H; y += 64) ctx.fillRect(0, y, W, 26);
    // 暖金细格线
    ctx.strokeStyle = "rgba(224, 184, 102, 0.58)";
    ctx.lineWidth = 2;
    for (let x = 13; x < W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 13; y < H; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // 奶油手账内纸页（带柔和落影贴在苏格兰格纹底卡上）
    ctx.shadowColor = "rgba(32, 14, 10, 0.25)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#fbf6ec";
    ctx.fillRect(42, 42, W - 84, H - 84);
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(182, 142, 76, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(52, 52, W - 104, H - 104);
    ctx.restore();
  } else if (stock.patternMode === "xmas-lights") {
    // 缤纷圣诞彩灯手账笺：顶部与底部挂满红/黄/绿/天蓝/粉彩色小灯泡与星芒
    ctx.save();
    const bulbColors = ["#ff2e4c", "#ffd43b", "#2ecc71", "#38bdf8", "#ff6b9d"];
    const drawGarland = (yBase, flip = 1) => {
      ctx.strokeStyle = "#3a5a40";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(28, yBase);
      ctx.quadraticCurveTo(W * 0.25, yBase + 34 * flip, W * 0.5, yBase + 10 * flip);
      ctx.quadraticCurveTo(W * 0.75, yBase + 34 * flip, W - 28, yBase);
      ctx.stroke();

      for (let i = 0; i < 11; i++) {
        const t = (i + 0.5) / 11;
        const bx = 34 + t * (W - 68);
        const by = yBase + Math.sin(t * Math.PI * 2) * 10 * flip + 16 * flip;
        const col = bulbColors[i % bulbColors.length];
        // 彩灯微光晕
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.22;
        ctx.beginPath(); ctx.arc(bx, by + 10 * flip, 16, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        // 灯泡本体
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(bx, by + 10 * flip, 7.5, 10.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath(); ctx.arc(bx - 2.2, by + 7 * flip, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    };
    drawGarland(40, 1);
    drawGarland(H - 40, -1);
    ctx.restore();
  } else if (stock.patternMode === "strawberry-gingham") {
    // 草莓马卡龙粉嫩格纹 + 奶油圆角内页卡片（Dribbble Kawaii 手账经典版式）
    const cell = 34;
    ctx.fillStyle = "rgba(255, 138, 174, 0.22)";
    for (let x = 0; x < W; x += cell * 2) ctx.fillRect(x, 0, cell, H);
    ctx.fillStyle = "rgba(255, 138, 174, 0.2)";
    for (let y = 0; y < H; y += cell * 2) ctx.fillRect(0, y, W, cell);

    // 中间纯净奶油手账页，保证文字清晰可读
    ctx.save();
    ctx.shadowColor = "rgba(220, 100, 140, 0.14)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#fffdf9";
    ctx.fillRect(46, 46, W - 92, H - 92);
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(255, 117, 158, 0.45)";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(56, 56, W - 112, H - 112);
    ctx.setLineDash([]);
    ctx.restore();
  } else if (stock.patternMode === "sky-clouds") {
    // 晴空云朵手账纸：柔和天蓝波点 + 四角蓬松小白云与金色小星星
    ctx.save();
    ctx.fillStyle = "rgba(92, 184, 255, 0.18)";
    for (let y = 52; y < H - 40; y += 54) {
      for (let x = 48; x < W - 40; x += 54) {
        ctx.beginPath(); ctx.arc(x + ((y / 54) % 2) * 24, y, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    const drawCloud = (cx, cy, s) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.arc(-26, 6, 20, 0, Math.PI * 2);
      ctx.arc(0, -4, 26, 0, Math.PI * 2);
      ctx.arc(28, 6, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawCloud(112, 86, 1.05);
    drawCloud(W - 118, 104, 0.92);
    drawCloud(116, H - 84, 0.95);
    drawCloud(W - 108, H - 92, 1.1);
    ctx.restore();
  } else if (stock.patternMode === "lemon-polka") {
    // 奶油柠檬波点手账纸：明快鹅黄波点 + 暖橙细框
    ctx.save();
    ctx.fillStyle = "rgba(255, 196, 46, 0.28)";
    for (let y = 44; y < H; y += 48) {
      for (let x = 40; x < W; x += 48) {
        ctx.beginPath(); ctx.arc(x + ((y / 48) % 2) * 24, y, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = "rgba(255, 253, 245, 0.88)";
    ctx.fillRect(46, 46, W - 92, H - 92);
    ctx.strokeStyle = "rgba(245, 159, 0, 0.42)";
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.restore();
  } else if (stock.patternMode === "lined") {
    // 复古横线信稿纸：温暖淡棕横线 + 左侧红色装订细线
    ctx.strokeStyle = "rgba(176, 98, 86, 0.24)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(78, 56);
    ctx.lineTo(78, H - 56);
    ctx.stroke();

    ctx.strokeStyle = "rgba(146, 114, 78, 0.22)";
    ctx.lineWidth = 1.2;
    for (let y = 164; y < H - 80; y += 54) {
      ctx.beginPath();
      ctx.moveTo(56, y);
      ctx.lineTo(W - 56, y);
      ctx.stroke();
    }
    // 页眉复古编号横杠
    ctx.fillStyle = "rgba(146, 114, 78, 0.35)";
    ctx.font = '500 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("NO. _______", W - 180, 96);
  } else if (stock.patternMode === "airmail") {
    // 经典法式航空邮笺：红蓝斜纹边框 + 淡雅波浪邮戳
    const bw = 18;
    const stripeW = 24;
    ctx.save();
    // 上下左右裁切出边框带
    ctx.beginPath();
    ctx.rect(18, 18, W - 36, H - 36);
    ctx.rect(18 + bw, 18 + bw, W - 36 - bw * 2, H - 36 - bw * 2);
    ctx.clip("evenodd");

    for (let d = -H; d < W + H; d += stripeW * 2) {
      ctx.fillStyle = "rgba(182, 58, 58, 0.72)";
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + stripeW * 0.72, 0);
      ctx.lineTo(d + stripeW * 0.72 - H, H);
      ctx.lineTo(d - H, H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(56, 86, 138, 0.72)";
      ctx.beginPath();
      ctx.moveTo(d + stripeW, 0);
      ctx.lineTo(d + stripeW * 1.72, 0);
      ctx.lineTo(d + stripeW * 1.72 - H, H);
      ctx.lineTo(d + stripeW - H, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 右上角淡雅波浪邮戳水印
    ctx.save();
    ctx.strokeStyle = "rgba(56, 86, 138, 0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(W - 140, 148, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W - 140, 148, 36, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const wy = 132 + k * 12;
      ctx.beginPath();
      ctx.moveTo(W - 260, wy);
      ctx.bezierCurveTo(W - 235, wy - 7, W - 210, wy + 7, W - 188, wy);
      ctx.stroke();
    }
    ctx.restore();
  } else if (stock.patternMode === "lace") {
    // 法式古典蕾丝花边纸：精致扇贝镂空蕾丝与珍珠圆点环绕四周
    ctx.save();
    ctx.strokeStyle = "rgba(176, 114, 122, 0.34)";
    ctx.fillStyle = "rgba(255, 252, 249, 0.72)";
    ctx.lineWidth = 1.6;
    const step = 36;
    const margin = 44;
    // 上下蕾丝扇贝
    for (let x = margin; x <= W - margin; x += step) {
      ctx.beginPath();
      ctx.arc(x, margin, 16, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, margin + 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, H - margin, 16, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, H - margin - 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // 左右蕾丝扇贝
    for (let y = margin + step; y <= H - margin - step; y += step) {
      ctx.beginPath();
      ctx.arc(margin, y, 16, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(margin + 6, y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(W - margin, y, 16, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W - margin - 6, y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (stock.patternMode === "music") {
    // 古典五线谱手稿暗纹 + 复古焦边
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.25, W * 0.5, H * 0.5, H * 0.72);
    vig.addColorStop(0, "rgba(138, 96, 52, 0)");
    vig.addColorStop(1, "rgba(122, 82, 42, 0.22)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(124, 86, 48, 0.16)";
    ctx.fillStyle = "rgba(124, 86, 48, 0.18)";
    ctx.lineWidth = 1.2;
    for (let groupY = 120; groupY < H - 100; groupY += 132) {
      for (let l = 0; l < 5; l++) {
        const y = groupY + l * 11;
        ctx.beginPath();
        ctx.moveTo(58, y);
        ctx.lineTo(W - 58, y);
        ctx.stroke();
      }
      // 淡雅装饰音符点与符干
      for (let nx = 110; nx < W - 90; nx += 78) {
        const ny = groupY + Math.floor(rand() * 5) * 11;
        ctx.beginPath();
        ctx.ellipse(nx, ny, 6.5, 4.5, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(nx + 5.5, ny);
        ctx.lineTo(nx + 5.5, ny - 34);
        ctx.stroke();
      }
    }
  } else if (stock.patternMode === "gingham") {
    // 奶油手账格纹（温柔浅杏交叉细格）
    const cell = 38;
    ctx.fillStyle = "rgba(216, 182, 138, 0.14)";
    for (let x = 0; x < W; x += cell * 2) {
      ctx.fillRect(x, 0, cell, H);
    }
    ctx.fillStyle = "rgba(216, 182, 138, 0.13)";
    for (let y = 0; y < H; y += cell * 2) {
      ctx.fillRect(0, y, W, cell);
    }
    // 细密小方格手账线
    ctx.strokeStyle = "rgba(176, 138, 94, 0.13)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += cell) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += cell) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  } else if (stock.patternMode === "marbled") {
    // 欧洲精装古书大理石环衬流云纹 + 金丝脉络
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const yBase = (i / 24) * H;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= W; x += 40) {
        const wave = Math.sin(x * 0.009 + i * 0.7) * 34 + Math.cos(x * 0.018 - i * 0.4) * 18;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.strokeStyle = i % 3 === 0
        ? "rgba(184, 146, 82, 0.22)"
        : (i % 2 === 0 ? "rgba(126, 142, 162, 0.16)" : "rgba(168, 138, 126, 0.14)");
      ctx.lineWidth = i % 3 === 0 ? 2.2 : 12;
      ctx.stroke();
    }
    ctx.restore();
  } else if (stock.patternMode === "star-dark") {
    // 巴黎黑金星轨特种纸：烫金天体弧线 + 四角星芒
    ctx.save();
    ctx.strokeStyle = "rgba(220, 180, 100, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 290, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([4, 8]);
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 240, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(244, 212, 136, 0.55)";
    for (let i = 0; i < 42; i++) {
      const sx = 54 + rand() * (W - 108);
      const sy = 54 + rand() * (H - 108);
      const r = 1.2 + rand() * 2.2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (stock.patternMode === "kraft") {
    // 焦糖牛皮纸做旧：复古擦色暗角 + 有机木浆短纤维
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.22, W * 0.5, H * 0.5, H * 0.7);
    vig.addColorStop(0, "rgba(120, 74, 34, 0)");
    vig.addColorStop(1, "rgba(86, 48, 20, 0.28)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(92, 56, 26, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 420; i++) {
      const fx = rand() * W;
      const fy = rand() * H;
      const ang = rand() * Math.PI * 2;
      const fl = 4 + rand() * 14;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(ang) * fl, fy + Math.sin(ang) * fl);
      ctx.stroke();
    }
  } else if (stock.patternMode === "newspaper") {
    // 法文旧报纸：复古双栏排印暗纹 + 报头双线（低对比度保证文字清晰可读）
    ctx.save();
    ctx.strokeStyle = "rgba(96, 78, 56, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(52, 86); ctx.lineTo(W - 52, 86); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(52, 92); ctx.lineTo(W - 52, 92); ctx.stroke();

    ctx.fillStyle = "rgba(96, 78, 56, 0.16)";
    ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText("LE JOURNAL D'HIVER · PARIS", W / 2, 76);

    // 淡雅双栏排印纹理线
    ctx.strokeStyle = "rgba(96, 78, 56, 0.12)";
    ctx.beginPath(); ctx.moveTo(W / 2, 112); ctx.lineTo(W / 2, H - 64); ctx.stroke();

    ctx.fillStyle = "rgba(96, 78, 56, 0.085)";
    for (let col = 0; col < 2; col++) {
      const cx = col === 0 ? 58 : W / 2 + 22;
      const cw = W / 2 - 80;
      for (let y = 124; y < H - 78; y += 22) {
        if ((y / 22) % 9 === 0) continue;
        const lw = cw * (0.68 + rand() * 0.32);
        ctx.fillRect(cx, y, lw, 4);
      }
    }
    ctx.restore();
  } else if (stock.patternMode === "dotgrid") {
    // 盐系极简点阵纸（经典手账 5mm 点阵手感）
    ctx.fillStyle = "rgba(110, 124, 108, 0.32)";
    const step = 36;
    for (let y = 68; y <= H - 68; y += step) {
      for (let x = 64; x <= W - 64; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (stock.patternMode === "genkou") {
    // 日系原稿方格纸：淡抹茶绿细方格 + 双竖缝
    ctx.save();
    ctx.strokeStyle = "rgba(93, 122, 92, 0.22)";
    ctx.lineWidth = 1;
    const cell = 42;
    const startX = 64;
    const startY = 84;
    const cols = 14;
    const rows = 21;
    const gridW = cols * cell;
    const gridH = rows * cell;
    ctx.strokeRect(startX, startY, gridW, gridH);
    for (let cIdx = 1; cIdx < cols; cIdx++) {
      const x = startX + cIdx * cell;
      ctx.beginPath(); ctx.moveTo(x, startY); ctx.lineTo(x, startY + gridH); ctx.stroke();
    }
    for (let rIdx = 1; rIdx < rows; rIdx++) {
      const y = startY + rIdx * cell;
      ctx.beginPath(); ctx.moveTo(startX, y); ctx.lineTo(startX + gridW, y); ctx.stroke();
    }
    ctx.restore();
  } else if (stock.patternMode === "vintagemap") {
    // 复古航海图：羊皮经纬弧线 + 淡雅罗盘玫瑰水印
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.22, W * 0.5, H * 0.5, H * 0.72);
    vig.addColorStop(0, "rgba(130, 88, 44, 0)");
    vig.addColorStop(1, "rgba(110, 72, 34, 0.24)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = "rgba(126, 86, 46, 0.16)";
    ctx.lineWidth = 1.1;
    // 经纬线
    for (let x = 90; x < W; x += 110) {
      ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, H - 44); ctx.stroke();
    }
    for (let y = 110; y < H; y += 120) {
      ctx.beginPath(); ctx.moveTo(44, y); ctx.lineTo(W - 44, y); ctx.stroke();
    }
    // 航向射线与罗盘玫瑰
    const rx = W * 0.74;
    const ry = H * 0.24;
    for (let a = 0; a < 16; a++) {
      const ang = (a * Math.PI) / 8;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(ang) * 420, ry + Math.sin(ang) * 420);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(126, 86, 46, 0.28)";
    ctx.beginPath(); ctx.arc(rx, ry, 54, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, ry, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  textureCache.set(stock.id, c);
  return c;
}

export function paintPaperTexture(ctx, w, h, stock) {
  const texCanvas = getPaperTextureCanvas(stock);
  ctx.drawImage(texCanvas, 0, 0, w, h);
}

/* ==========================================================================
   独立可拖拽手账贴纸图形绘制（中心为 0,0，同时服务于侧边缩略图与内页画布）
   ========================================================================== */
export function drawStickerGraphic(ctx, stickerId) {
  const def = STICKER_LIBRARY.find((s) => s.id === stickerId);
  if (!def) return;
  const { w, h } = def;

  ctx.save();

  // 1. 高精手绘水彩模切 PNG 贴纸（圣诞限定 + 法式复古）
  if (def.image) {
    const img = preloadImageAsset(def.image);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    }
    ctx.restore();
    return;
  }

  // Helper: 手撕锯齿和纸胶带轮廓
  const drawTornTape = (fill, stripeColor, style = "stripe") => {
    const hw = w / 2;
    const hh = h / 2;
    ctx.beginPath();
    ctx.moveTo(-hw + 4, -hh);
    ctx.lineTo(hw - 4, -hh);
    // 右侧手撕锯齿
    for (let y = -hh; y <= hh; y += 7) {
      ctx.lineTo(hw - ((Math.round(y) % 2 === 0) ? 0 : 5), y);
    }
    ctx.lineTo(-hw + 4, hh);
    // 左侧手撕锯齿
    for (let y = hh; y >= -hh; y -= 7) {
      ctx.lineTo(-hw + ((Math.round(y) % 2 === 0) ? 0 : 5), y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (style === "gingham") {
      ctx.fillStyle = stripeColor;
      for (let x = -hw; x < hw; x += 18) ctx.fillRect(x, -hh, 9, h);
      ctx.fillStyle = "rgba(255, 252, 245, 0.36)";
      ctx.fillRect(-hw, -hh + 8, w, 10);
      ctx.fillRect(-hw, hh - 14, w, 6);
    } else if (style === "gold-dots") {
      ctx.fillStyle = stripeColor;
      for (let x = -hw + 12; x < hw; x += 18) {
        ctx.beginPath(); ctx.arc(x, -5, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 9, 6, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === "stripe") {
      ctx.strokeStyle = stripeColor;
      ctx.lineWidth = 2;
      for (let x = -hw; x < hw + h; x += 14) {
        ctx.beginPath(); ctx.moveTo(x, -hh); ctx.lineTo(x - h * 0.6, hh); ctx.stroke();
      }
    } else if (style === "kraft") {
      ctx.strokeStyle = stripeColor;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-hw + 8, -hh + 6, w - 16, h - 12);
    }
    ctx.restore();
  };

  if (stickerId === "washi-gingham") {
    drawTornTape("rgba(222, 184, 142, 0.64)", "rgba(182, 134, 88, 0.25)", "gingham");
  } else if (stickerId === "washi-crimson") {
    drawTornTape("rgba(154, 48, 56, 0.68)", "rgba(244, 212, 134, 0.85)", "gold-dots");
  } else if (stickerId === "washi-sage") {
    drawTornTape("rgba(138, 166, 140, 0.62)", "rgba(255, 252, 244, 0.48)", "stripe");
  } else if (stickerId === "washi-kraft") {
    drawTornTape("rgba(194, 152, 104, 0.72)", "rgba(104, 68, 34, 0.35)", "kraft");
  }

  ctx.restore();
}

const stickerThumbCache = new Map();
export function getStickerPreviewDataUrl(stickerId) {
  const def = STICKER_LIBRARY.find((s) => s.id === stickerId);
  if (!def) return "";
  if (def.image) return def.image;
  if (stickerThumbCache.has(stickerId)) return stickerThumbCache.get(stickerId);

  const size = 120;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const scale = Math.min((size - 16) / def.w, (size - 16) / def.h);

  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, scale);
  ctx.shadowColor = "rgba(42, 30, 18, 0.18)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  drawStickerGraphic(ctx, stickerId);
  ctx.restore();

  const url = c.toDataURL("image/png");
  stickerThumbCache.set(stickerId, url);
  return url;
}

/** 在指定页面（left / right）绘制用户贴上的所有可移动贴纸 */
export function paintPlacedStickers(ctx, stickers, side, draggingUid = null) {
  if (!stickers || !stickers.length) return;
  for (const st of stickers) {
    if (st.side !== side) continue;
    const isLifted = st.uid === draggingUid;
    ctx.save();
    ctx.translate(st.x, st.y);
    ctx.rotate(st.rotation || 0);
    const s = (st.scale || 1) * (isLifted ? 1.06 : 1);
    ctx.scale(s, s);
    ctx.shadowColor = isLifted ? "rgba(38, 24, 14, 0.3)" : "rgba(38, 24, 14, 0.16)";
    ctx.shadowBlur = isLifted ? 18 : 8;
    ctx.shadowOffsetY = isLifted ? 9 : 3;
    drawStickerGraphic(ctx, st.typeId);
    ctx.restore();
  }
}
