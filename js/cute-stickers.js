/**
 * 高饱和可爱萌趣 & 鲜艳圣诞风模切贴纸库（Dribbble Kawaii Vinyl Sticker 风格）
 * 每枚贴纸均使用 SVG feMorphology 真实生成厚实纯白模切描边 + 粉嫩腮红 + 糖果色高光
 */

function wrapDieCutSvg(innerSvg, viewBox = "0 0 140 140") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">
    <defs>
      <filter id="diecut" x="-22%" y="-22%" width="144%" height="144%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="6.5" result="thick"/>
        <feFlood flood-color="#fffdf9" result="white"/>
        <feComposite in="white" in2="thick" operator="in" result="border"/>
        <feMerge>
          <feMergeNode in="border"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#diecut)">${innerSvg}</g>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const CUTE_SVG_STICKERS = [
  // ================= 可爱萌物与甜品（8 款鲜艳糖果色） =================
  {
    id: "cute-kitty",
    name: "蝴蝶结小猫咪",
    category: "cute",
    w: 136,
    h: 136,
    defaultRot: -0.06,
    image: wrapDieCutSvg(`
      <path d="M38 56 L30 24 L56 38 Z" fill="#fff8ef" stroke="#4a312c" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M102 56 L110 24 L84 38 Z" fill="#fff8ef" stroke="#4a312c" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M40 48 L36 31 L51 40 Z" fill="#ff9eb5"/>
      <path d="M100 48 L104 31 L89 40 Z" fill="#ff9eb5"/>
      <ellipse cx="70" cy="76" rx="42" ry="36" fill="#fff8ef" stroke="#4a312c" stroke-width="3.4"/>
      <circle cx="52" cy="74" r="5" fill="#4a312c"/>
      <circle cx="50.5" cy="72.2" r="1.8" fill="#ffffff"/>
      <circle cx="88" cy="74" r="5" fill="#4a312c"/>
      <circle cx="86.5" cy="72.2" r="1.8" fill="#ffffff"/>
      <ellipse cx="42" cy="83" rx="7.5" ry="4.5" fill="#ff8fab" opacity="0.72"/>
      <ellipse cx="98" cy="83" rx="7.5" ry="4.5" fill="#ff8fab" opacity="0.72"/>
      <polygon points="70,79 65,75 75,75" fill="#ff6b8b"/>
      <path d="M62 84 Q66 89 70 84 Q74 89 78 84" fill="none" stroke="#4a312c" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M24 74 L37 76 M23 82 L37 82 M116 74 L103 76 M117 82 L103 82" stroke="#4a312c" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="translate(96,42) rotate(18)">
        <path d="M0 0 C-14 -12 -18 10 0 4 C18 10 14 -12 0 0 Z" fill="#ff4d79" stroke="#4a312c" stroke-width="2.6"/>
        <circle cx="0" cy="1" r="4.5" fill="#ff85a2" stroke="#4a312c" stroke-width="2.2"/>
      </g>
    `)
  },
  {
    id: "cute-bunny",
    name: "草莓垂耳兔",
    category: "cute",
    w: 132,
    h: 146,
    defaultRot: 0.05,
    image: wrapDieCutSvg(`
      <ellipse cx="52" cy="36" rx="11" ry="26" transform="rotate(-10 52 36)" fill="#fff7fb" stroke="#4a312c" stroke-width="3.2"/>
      <ellipse cx="88" cy="36" rx="11" ry="26" transform="rotate(10 88 36)" fill="#fff7fb" stroke="#4a312c" stroke-width="3.2"/>
      <ellipse cx="52" cy="38" rx="5.5" ry="17" transform="rotate(-10 52 38)" fill="#ffa6c1"/>
      <ellipse cx="88" cy="38" rx="5.5" ry="17" transform="rotate(10 88 38)" fill="#ffa6c1"/>
      <ellipse cx="70" cy="82" rx="38" ry="34" fill="#fff7fb" stroke="#4a312c" stroke-width="3.4"/>
      <circle cx="55" cy="78" r="4.6" fill="#4a312c"/>
      <circle cx="53.6" cy="76.5" r="1.6" fill="#fff"/>
      <circle cx="85" cy="78" r="4.6" fill="#4a312c"/>
      <circle cx="83.6" cy="76.5" r="1.6" fill="#fff"/>
      <ellipse cx="45" cy="86" rx="7" ry="4" fill="#ff85a2" opacity="0.72"/>
      <ellipse cx="95" cy="86" rx="7" ry="4" fill="#ff85a2" opacity="0.72"/>
      <path d="M64 85 Q70 90 76 85" fill="none" stroke="#4a312c" stroke-width="2.5" stroke-linecap="round"/>
      <g transform="translate(70,111)">
        <path d="M0 -13 C12 -13 15 0 0 15 C-15 0 -12 -13 0 -13 Z" fill="#ff3b5c" stroke="#4a312c" stroke-width="2.6"/>
        <path d="M-8 -11 Q0 -18 8 -11 Q0 -8 -8 -11 Z" fill="#38c172" stroke="#4a312c" stroke-width="2"/>
        <circle cx="-4" cy="-2" r="1.3" fill="#ffe66d"/>
        <circle cx="4" cy="0" r="1.3" fill="#ffe66d"/>
        <circle cx="0" cy="6" r="1.3" fill="#ffe66d"/>
      </g>
    `, "0 0 140 148")
  },
  {
    id: "cute-cake",
    name: "奶油草莓蛋糕",
    category: "cute",
    w: 138,
    h: 134,
    defaultRot: -0.05,
    image: wrapDieCutSvg(`
      <path d="M26 70 L114 58 L114 106 L26 112 Z" fill="#ffe89e" stroke="#4a312c" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M26 88 L114 78 L114 90 L26 98 Z" fill="#ff8fab"/>
      <path d="M24 70 L74 42 L116 58 Q106 70 96 64 Q84 74 72 66 Q58 76 46 68 Q34 76 24 70 Z" fill="#fffdf7" stroke="#4a312c" stroke-width="3.2" stroke-linejoin="round"/>
      <g transform="translate(72,42)">
        <path d="M0 -16 C14 -16 17 2 0 16 C-17 2 -14 -16 0 -16 Z" fill="#ff2e55" stroke="#4a312c" stroke-width="2.8"/>
        <path d="M-10 -12 Q0 -22 10 -12 Q0 -8 -10 -12 Z" fill="#2ecc71" stroke="#4a312c" stroke-width="2.2"/>
        <circle cx="-5" cy="-2" r="1.5" fill="#fff3b0"/>
        <circle cx="5" cy="1" r="1.5" fill="#fff3b0"/>
        <circle cx="0" cy="7" r="1.5" fill="#fff3b0"/>
      </g>
      <circle cx="46" cy="56" r="4" fill="#ff5d8f"/>
      <circle cx="96" cy="54" r="3.8" fill="#56ccf2"/>
    `)
  },
  {
    id: "cute-rainbow",
    name: "微笑彩虹云",
    category: "cute",
    w: 152,
    h: 112,
    defaultRot: 0.04,
    image: wrapDieCutSvg(`
      <path d="M26 88 A48 48 0 0 1 122 88" fill="none" stroke="#ff5c77" stroke-width="11" stroke-linecap="round"/>
      <path d="M36 88 A38 38 0 0 1 112 88" fill="none" stroke="#ffb703" stroke-width="10" stroke-linecap="round"/>
      <path d="M46 88 A28 28 0 0 1 102 88" fill="none" stroke="#52d681" stroke-width="9" stroke-linecap="round"/>
      <path d="M56 88 A18 18 0 0 1 92 88" fill="none" stroke="#4cc9f0" stroke-width="8" stroke-linecap="round"/>
      <g fill="#ffffff" stroke="#4a312c" stroke-width="3">
        <circle cx="28" cy="88" r="14"/>
        <circle cx="44" cy="84" r="16"/>
        <circle cx="56" cy="90" r="12"/>
        <circle cx="94" cy="90" r="12"/>
        <circle cx="106" cy="84" r="16"/>
        <circle cx="122" cy="88" r="14"/>
      </g>
      <g fill="#ffffff">
        <rect x="24" y="84" width="34" height="16" rx="8"/>
        <rect x="92" y="84" width="34" height="16" rx="8"/>
      </g>
      <circle cx="38" cy="87" r="2.2" fill="#4a312c"/>
      <circle cx="48" cy="87" r="2.2" fill="#4a312c"/>
      <path d="M41 91 Q43 94 45 91" fill="none" stroke="#4a312c" stroke-width="2" stroke-linecap="round"/>
      <circle cx="102" cy="87" r="2.2" fill="#4a312c"/>
      <circle cx="112" cy="87" r="2.2" fill="#4a312c"/>
      <path d="M105 91 Q107 94 109 91" fill="none" stroke="#4a312c" stroke-width="2" stroke-linecap="round"/>
    `, "0 0 150 116")
  },
  {
    id: "cute-daisy",
    name: "开心太阳花",
    category: "cute",
    w: 132,
    h: 132,
    defaultRot: -0.08,
    image: wrapDieCutSvg(`
      <g transform="translate(70,70)">
        <g fill="#ffda3d" stroke="#4a312c" stroke-width="3">
          <ellipse cx="0" cy="-34" rx="13" ry="20"/>
          <ellipse cx="0" cy="34" rx="13" ry="20"/>
          <ellipse cx="-34" cy="0" rx="20" ry="13"/>
          <ellipse cx="34" cy="0" rx="20" ry="13"/>
          <ellipse cx="-24" cy="-24" rx="13" ry="20" transform="rotate(-45 -24 -24)"/>
          <ellipse cx="24" cy="-24" rx="13" ry="20" transform="rotate(45 24 -24)"/>
          <ellipse cx="-24" cy="24" rx="13" ry="20" transform="rotate(45 -24 24)"/>
          <ellipse cx="24" cy="24" rx="13" ry="20" transform="rotate(-45 24 24)"/>
        </g>
        <circle cx="0" cy="0" r="24" fill="#ff8c42" stroke="#4a312c" stroke-width="3.2"/>
        <circle cx="-8" cy="-3" r="3.4" fill="#4a312c"/>
        <circle cx="8" cy="-3" r="3.4" fill="#4a312c"/>
        <ellipse cx="-13" cy="4" rx="4.5" ry="2.8" fill="#ff4d6d" opacity="0.72"/>
        <ellipse cx="13" cy="4" rx="4.5" ry="2.8" fill="#ff4d6d" opacity="0.72"/>
        <path d="M-6 5 Q0 12 6 5" fill="none" stroke="#4a312c" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    `)
  },
  {
    id: "cute-cherry",
    name: "樱桃马卡龙",
    category: "cute",
    w: 140,
    h: 132,
    defaultRot: 0.06,
    image: wrapDieCutSvg(`
      <path d="M48 76 Q58 34 86 24" fill="none" stroke="#2ecc71" stroke-width="4" stroke-linecap="round"/>
      <path d="M88 78 Q86 44 86 24" fill="none" stroke="#2ecc71" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="101" cy="31" rx="15" ry="8" transform="rotate(24 101 31)" fill="#4cd964" stroke="#4a312c" stroke-width="2.6"/>
      <circle cx="46" cy="88" r="22" fill="#ff2a55" stroke="#4a312c" stroke-width="3.2"/>
      <ellipse cx="38" cy="79" rx="6" ry="3.5" transform="rotate(-30 38 79)" fill="#ffffff" opacity="0.78"/>
      <circle cx="92" cy="92" r="22" fill="#ff3b6b" stroke="#4a312c" stroke-width="3.2"/>
      <ellipse cx="84" cy="83" rx="6" ry="3.5" transform="rotate(-30 84 83)" fill="#ffffff" opacity="0.78"/>
      <g transform="translate(70,106)">
        <rect x="-24" y="-12" width="48" height="10" rx="5" fill="#72efdd" stroke="#4a312c" stroke-width="2.6"/>
        <rect x="-22" y="-3" width="44" height="6" rx="3" fill="#fffdf7" stroke="#4a312c" stroke-width="2"/>
        <rect x="-24" y="2" width="48" height="10" rx="5" fill="#72efdd" stroke="#4a312c" stroke-width="2.6"/>
      </g>
    `)
  },
  {
    id: "cute-polaroid-cam",
    name: "樱花粉拍立得",
    category: "cute",
    w: 144,
    h: 124,
    defaultRot: -0.05,
    image: wrapDieCutSvg(`
      <rect x="20" y="34" width="100" height="78" rx="18" fill="#ff9ebb" stroke="#4a312c" stroke-width="3.4"/>
      <rect x="20" y="64" width="100" height="18" fill="#ff6b9d"/>
      <rect x="34" y="24" width="22" height="12" rx="4" fill="#ffe066" stroke="#4a312c" stroke-width="2.8"/>
      <rect x="88" y="44" width="18" height="12" rx="4" fill="#ffffff" stroke="#4a312c" stroke-width="2.4"/>
      <circle cx="64" cy="73" r="22" fill="#ffffff" stroke="#4a312c" stroke-width="3.2"/>
      <circle cx="64" cy="73" r="14" fill="#4cc9f0" stroke="#4a312c" stroke-width="2.8"/>
      <circle cx="64" cy="73" r="7" fill="#2b2d42"/>
      <circle cx="59" cy="68" r="3.2" fill="#ffffff"/>
      <path d="M104 94 C98 88 98 82 103 82 C105 82 106 84 106 84 C106 84 107 82 109 82 C114 82 114 88 106 94 Z" fill="#ff2e55"/>
    `)
  },
  {
    id: "cute-hearts-stars",
    name: "糖果爱心星",
    category: "cute",
    w: 136,
    h: 126,
    defaultRot: 0.08,
    image: wrapDieCutSvg(`
      <path d="M56 106 C18 76 18 42 42 42 C52 42 56 50 56 50 C56 50 60 42 70 42 C94 42 94 76 56 106 Z" fill="#ff4d79" stroke="#4a312c" stroke-width="3.4" stroke-linejoin="round"/>
      <ellipse cx="38" cy="58" rx="6" ry="3.5" transform="rotate(-35 38 58)" fill="#ffffff" opacity="0.72"/>
      <polygon points="104,24 110,40 126,42 113,52 117,68 104,59 91,68 95,52 82,42 98,40" fill="#ffd43b" stroke="#4a312c" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="104" cy="92" r="11" fill="#56ccf2" stroke="#4a312c" stroke-width="2.8"/>
      <path d="M104 85 L106 90 L111 92 L106 94 L104 99 L102 94 L97 92 L102 90 Z" fill="#ffffff"/>
    `)
  },

  // ================= 鲜艳可爱圣诞萌物（4 款高饱和圣诞） =================
  {
    id: "xmas-snowman-cute",
    name: "微笑蓝围巾雪人",
    category: "christmas",
    w: 130,
    h: 146,
    defaultRot: -0.05,
    image: wrapDieCutSvg(`
      <circle cx="70" cy="98" r="32" fill="#ffffff" stroke="#4a312c" stroke-width="3.2"/>
      <circle cx="70" cy="54" r="24" fill="#ffffff" stroke="#4a312c" stroke-width="3.2"/>
      <rect x="48" y="70" width="44" height="12" rx="6" fill="#38bdf8" stroke="#4a312c" stroke-width="2.8"/>
      <rect x="78" y="78" width="12" height="24" rx="5" fill="#38bdf8" stroke="#4a312c" stroke-width="2.8"/>
      <path d="M48 40 C52 18 88 18 92 40 Z" fill="#ff3b5c" stroke="#4a312c" stroke-width="3"/>
      <circle cx="70" cy="20" r="7" fill="#ffffff" stroke="#4a312c" stroke-width="2.6"/>
      <circle cx="60" cy="52" r="3.4" fill="#4a312c"/>
      <circle cx="80" cy="52" r="3.4" fill="#4a312c"/>
      <ellipse cx="53" cy="58" rx="4.8" ry="3" fill="#ff85a2" opacity="0.75"/>
      <ellipse cx="87" cy="58" rx="4.8" ry="3" fill="#ff85a2" opacity="0.75"/>
      <polygon points="70,54 88,58 70,61" fill="#ff7b00" stroke="#4a312c" stroke-width="2"/>
      <circle cx="70" cy="96" r="3.2" fill="#ff3b5c"/>
      <circle cx="70" cy="108" r="3.2" fill="#2ecc71"/>
    `, "0 0 140 146")
  },
  {
    id: "xmas-stocking-cute",
    name: "糖果红圣诞袜",
    category: "christmas",
    w: 132,
    h: 146,
    defaultRot: 0.08,
    image: wrapDieCutSvg(`
      <path d="M74 22 C84 12 96 18 94 30 L84 54" fill="none" stroke="#ff2e55" stroke-width="10" stroke-linecap="round"/>
      <path d="M74 22 C84 12 96 18 94 30 L84 54" fill="none" stroke="#ffffff" stroke-width="10" stroke-dasharray="6 8" stroke-linecap="round"/>
      <path d="M46 46 L94 46 L94 90 C94 114 78 124 56 124 C36 124 28 112 30 98 C32 86 44 82 46 78 Z" fill="#ff2e4c" stroke="#4a312c" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="40" y="34" width="60" height="20" rx="9" fill="#ffffff" stroke="#4a312c" stroke-width="3.2"/>
      <ellipse cx="38" cy="104" rx="10" ry="12" fill="#ff758f"/>
      <polygon points="72,70 75,78 84,79 77,84 79,92 72,88 65,92 67,84 60,79 69,78" fill="#ffd43b" stroke="#4a312c" stroke-width="2"/>
    `, "0 0 140 146")
  },
  {
    id: "xmas-bear-cute",
    name: "圣诞帽小熊",
    category: "christmas",
    w: 136,
    h: 142,
    defaultRot: -0.06,
    image: wrapDieCutSvg(`
      <circle cx="40" cy="48" r="14" fill="#d98a4e" stroke="#4a312c" stroke-width="3.2"/>
      <circle cx="100" cy="48" r="14" fill="#d98a4e" stroke="#4a312c" stroke-width="3.2"/>
      <circle cx="40" cy="48" r="7" fill="#ffd6a5"/>
      <circle cx="100" cy="48" r="7" fill="#ffd6a5"/>
      <ellipse cx="70" cy="78" rx="38" ry="34" fill="#d98a4e" stroke="#4a312c" stroke-width="3.4"/>
      <ellipse cx="70" cy="86" rx="17" ry="13" fill="#ffe5c4"/>
      <circle cx="54" cy="74" r="4.5" fill="#4a312c"/>
      <circle cx="86" cy="74" r="4.5" fill="#4a312c"/>
      <ellipse cx="44" cy="82" rx="6.5" ry="4" fill="#ff6b8b" opacity="0.72"/>
      <ellipse cx="96" cy="82" rx="6.5" ry="4" fill="#ff6b8b" opacity="0.72"/>
      <ellipse cx="70" cy="82" rx="5.5" ry="4" fill="#4a312c"/>
      <path d="M64 89 Q70 94 76 89" fill="none" stroke="#4a312c" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M46 48 Q70 10 104 40 L92 50 Z" fill="#ff2e4c" stroke="#4a312c" stroke-width="3" stroke-linejoin="round"/>
      <rect x="44" y="42" width="52" height="13" rx="6.5" fill="#ffffff" stroke="#4a312c" stroke-width="2.8"/>
      <circle cx="106" cy="36" r="8" fill="#ffffff" stroke="#4a312c" stroke-width="2.6"/>
    `, "0 0 140 142")
  },
  {
    id: "xmas-badge-bright",
    name: "缤纷圣诞徽章",
    category: "christmas",
    w: 138,
    h: 138,
    defaultRot: 0.05,
    image: wrapDieCutSvg(`
      <circle cx="70" cy="70" r="48" fill="#ff2e4c" stroke="#4a312c" stroke-width="3.4"/>
      <circle cx="70" cy="70" r="39" fill="none" stroke="#ffd43b" stroke-width="3" stroke-dasharray="6 5"/>
      <polygon points="70,34 77,52 96,54 81,66 86,84 70,74 54,84 59,66 44,54 63,52" fill="#ffd43b" stroke="#4a312c" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="48" cy="96" r="8" fill="#2ecc71" stroke="#4a312c" stroke-width="2.4"/>
      <circle cx="92" cy="96" r="8" fill="#38bdf8" stroke="#4a312c" stroke-width="2.4"/>
      <circle cx="70" cy="98" r="9" fill="#ffffff" stroke="#4a312c" stroke-width="2.4"/>
      <circle cx="70" cy="98" r="4" fill="#ff2e4c"/>
    `)
  }
];
