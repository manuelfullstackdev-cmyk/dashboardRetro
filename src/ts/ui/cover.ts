import type { CoverTheme, Product } from '../types.js';
import { escapeHtml, formatMoney } from '../utils.js';
import { CAR, CRYSTAL, FIGHTER, HERO, KNIGHT, ROBOT, RUNNER, SHIP, SWORD, spriteGroup } from './sprites.js';

function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function uidFor(product: Product): string {
  return `cv${product.sku}${product.id.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`;
}

function stars(seed: number, count: number, width = 120, height = 48): string {
  const random = makeRng(seed);
  const colors = ['#ffffff', '#a9e9ff', '#ffe6a8', '#c7c6ff'];
  let output = '';
  for (let index = 0; index < count; index += 1) {
    const x = Math.floor(random() * width);
    const y = Math.floor(random() * height);
    const color = colors[Math.floor(random() * colors.length)] ?? '#fff';
    const size = random() > 0.86 ? 2 : 1;
    const opacity = (0.45 + random() * 0.55).toFixed(2);
    output += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${color}" opacity="${opacity}"/>`;
  }
  return output;
}

function cloud(x: number, y: number, scale = 1, color = '#ffffff'): string {
  const s = scale;
  return `<g fill="${color}" opacity="0.92" transform="translate(${x} ${y}) scale(${s})">
    <rect x="0" y="4" width="22" height="5"/>
    <rect x="3" y="1" width="8" height="3"/>
    <rect x="12" y="2" width="7" height="2"/>
    <rect x="7" y="0" width="4" height="1"/>
    <rect x="-3" y="5" width="5" height="3"/>
    <rect x="20" y="5" width="5" height="3"/>
  </g>`;
}

function grassHills(uid: string): string {
  return `
    <rect x="0" y="34" width="120" height="14" fill="#2c9e5e"/>
    <rect x="0" y="41" width="120" height="7" fill="#1d6d44"/>
    <circle cx="22" cy="36" r="17" fill="#37b56a"/>
    <circle cx="61" cy="39" r="23" fill="#2faa61"/>
    <circle cx="102" cy="35" r="19" fill="#3cc173"/>
    <g fill="#1f7f4c" opacity="0.7">
      <rect x="14" y="34" width="2" height="3"/><rect x="19" y="31" width="2" height="3"/>
      <rect x="52" y="33" width="2" height="3"/><rect x="58" y="30" width="2" height="3"/>
      <rect x="96" y="32" width="2" height="3"/><rect x="104" y="34" width="2" height="3"/>
    </g>
    <g stroke="#f4c95d" stroke-width="1" shape-rendering="crispEdges">
      <path d="M8 27h10M18 27v4" fill="none"/>
    </g>
    <rect x="7" y="24" width="12" height="3" fill="none" stroke="#f4c95d"/>
    <rect x="7" y="24" width="12" height="3" fill="${uid}" opacity="0"/>`;
}

function dungeonScene(uid: string): string {
  const random = makeRng(77);
  let bricks = '';
  for (let y = 0; y < 48; y += 6) {
    for (let x = (y / 6) % 2 === 0 ? 0 : -6; x < 120; x += 14) {
      const shade = 0.5 + random() * 0.5;
      bricks += `<rect x="${x}" y="${y}" width="13" height="5" fill="#2e2438" opacity="${shade.toFixed(2)}" stroke="#1a1422" stroke-width="0.6"/>`;
    }
  }
  return `
    <defs>
      <radialGradient id="${uid}-torch" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffca69" stop-opacity="0.85"/>
        <stop offset="55%" stop-color="#e8743b" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#e8743b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="120" height="48" fill="#171222"/>
    ${bricks}
    <path d="M36 48V25a24 20 0 0 1 48 0v23z" fill="#483323" stroke="#1a1110" stroke-width="2"/>
    <path d="M42 48V26a18 15 0 0 1 36 0v22z" fill="#0b0710"/>
    <path d="M42 48V26a18 15 0 0 1 36 0v22" fill="none" stroke="#7a5a35" stroke-width="1"/>
    <g fill="#241a12">
      <rect x="48" y="29" width="24" height="2"/>
      <rect x="48" y="37" width="24" height="2"/>
      <rect x="48" y="45" width="24" height="2"/>
    </g>
    <circle cx="49" cy="19" r="1.5" fill="#ffd166"/>
    <circle cx="95" cy="35" r="1.5" fill="#ffd166"/>
    <g>
      <rect x="28" y="26" width="2" height="12" fill="#5a3f27"/>
      <rect x="27" y="22" width="4" height="4" fill="#f4a24f"/>
      <rect x="28" y="21" width="2" height="2" fill="#ffe08a"/>
      <circle cx="29" cy="23" r="7" fill="url(#${uid}-torch)"/>
    </g>
    <g>
      <rect x="112" y="28" width="2" height="12" fill="#5a3f27"/>
      <rect x="111" y="24" width="4" height="4" fill="#f4a24f"/>
      <rect x="112" y="23" width="2" height="2" fill="#ffe08a"/>
      <circle cx="113" cy="25" r="7" fill="url(#${uid}-torch)"/>
    </g>
    ${spriteGroup(KNIGHT, 18, 34, 1.05)}
    <rect x="0" y="46" width="120" height="2" fill="#0a0710"/>
  `;
}

function castleScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#251b45"/>
        <stop offset="55%" stop-color="#542443"/>
        <stop offset="100%" stop-color="#1a0f22"/>
      </linearGradient>
      <radialGradient id="${uid}-moon" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff3c4"/>
        <stop offset="70%" stop-color="#e8c477"/>
        <stop offset="100%" stop-color="#c4944f"/>
      </radialGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    <circle cx="94" cy="13" r="9" fill="url(#${uid}-moon)"/>
    <circle cx="90" cy="10" r="1.5" fill="#d8ae63" opacity="0.7"/>
    <circle cx="97" cy="16" r="1" fill="#d8ae63" opacity="0.7"/>
    ${stars(19, 18)}
    <path d="M0 48V28h10V20h8v8h6V15h10v13h6v-7h9v7h8V17h12v11h5v-9h10v9h6v-7h8v7h12v20z" fill="#120a18"/>
    <g fill="#1d1024">
      <rect x="0" y="31" width="120" height="17"/>
      <rect x="10" y="15" width="2" height="8"/>
      <rect x="23" y="11" width="2" height="10"/>
      <rect x="47" y="12" width="2" height="10"/>
      <rect x="72" y="14" width="2" height="9"/>
      <rect x="94" y="10" width="2" height="10"/>
    </g>
    <g fill="#f2b95f" opacity="0.9">
      <rect x="12" y="34" width="1.5" height="2.5"/>
      <rect x="33" y="29" width="1.5" height="2.5"/>
      <rect x="55" y="35" width="1.5" height="2.5"/>
      <rect x="76" y="30" width="1.5" height="2.5"/>
      <rect x="100" y="35" width="1.5" height="2.5"/>
    </g>
    <g fill="#0b0710">
      <rect x="8" y="42" width="6" height="6"/>
      <rect x="0" y="39" width="120" height="9"/>
    </g>
    <g fill="#2a1a26" opacity="0.85">
      <polygon points="6,31 12,27 18,31 16,28 14,30 12,28 10,30 8,28"/>
      <polygon points="36,34 41,31 46,34 44,32 42,33 40,31 38,33"/>
    </g>
    ${spriteGroup(HERO, 84, 32, 1.05)}
  `;
}

function spaceScene(uid: string, seed: number): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#040619"/>
        <stop offset="55%" stop-color="#0b173c"/>
        <stop offset="100%" stop-color="#173d5f"/>
      </linearGradient>
      <radialGradient id="${uid}-planet" cx="38%" cy="32%" r="70%">
        <stop offset="0%" stop-color="#77d6e8"/>
        <stop offset="45%" stop-color="#2a7fb0"/>
        <stop offset="100%" stop-color="#0b2847"/>
      </radialGradient>
      <clipPath id="${uid}-clip"><circle cx="20" cy="53" r="21"/></clipPath>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    <ellipse cx="82" cy="20" rx="43" ry="24" fill="#3b6fb8" opacity="0.12"/>
    ${stars(seed, 32)}
    <circle cx="20" cy="53" r="21" fill="url(#${uid}-planet)"/>
    <g clip-path="url(#${uid}-clip)">
      <rect x="0" y="38" width="44" height="2" fill="#4ea9c8" opacity="0.55"/>
      <rect x="0" y="43" width="44" height="1.5" fill="#4ea9c8" opacity="0.4"/>
      <rect x="0" y="47" width="44" height="1" fill="#4ea9c8" opacity="0.35"/>
      <rect x="0" y="50" width="44" height="2" fill="#0a2038" opacity="0.35"/>
    </g>
    <circle cx="20" cy="53" r="21" fill="none" stroke="#82d9f0" stroke-width="0.8" opacity="0.55"/>
    <g transform="translate(69 11)">
      ${spriteGroup(SHIP, 0, 0, 2.5)}
      <rect x="11" y="23" width="10" height="2" fill="#ff8a5b" opacity="0.4"/>
      <rect x="13" y="25" width="6" height="1" fill="#ffd166" opacity="0.5"/>
    </g>
    <rect x="0" y="44" width="120" height="4" fill="#03040d" opacity="0.55"/>
  `;
}

function shooterScene(uid: string, seed: number): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0a1430"/>
        <stop offset="60%" stop-color="#102b3b"/>
        <stop offset="100%" stop-color="#1b0f2e"/>
      </linearGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    ${stars(seed, 26)}
    <g opacity="0.8">
      <polygon points="0,13 120,35 120,37 0,15" fill="#48e0c1" opacity="0.25"/>
      <polygon points="0,16 120,38 120,39 0,17" fill="#48e0c1" opacity="0.6"/>
      <polygon points="82,0 120,17 120,19 82,2" fill="#ef5b52" opacity="0.45"/>
      <polygon points="86,0 120,15 120,17 86,2" fill="#ffb199" opacity="0.6"/>
    </g>
    <g transform="translate(72 18)">${spriteGroup(SHIP, 0, 0, 2.2)}</g>
    <g fill="#f4c95d">
      <rect x="22" y="15" width="2" height="2"/>
      <rect x="30" y="25" width="3" height="2"/>
      <rect x="47" y="11" width="2" height="2"/>
      <rect x="14" y="31" width="2" height="2"/>
    </g>
    <g fill="#5ce0cf" opacity="0.9">
      <rect x="40" y="38" width="8" height="1"/>
      <rect x="44" y="34" width="1" height="8"/>
      <rect x="35" y="41" width="3" height="1"/>
    </g>
    <rect x="0" y="45" width="120" height="3" fill="#080711"/>
  `;
}

function adventureScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f6c46a"/>
        <stop offset="60%" stop-color="#f0a34e"/>
        <stop offset="100%" stop-color="#c56c3c"/>
      </linearGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    <circle cx="93" cy="12" r="9" fill="#fff3c4" opacity="0.85"/>
    <g fill="#d98d4b" opacity="0.85">
      <polygon points="0,34 18,17 36,34"/>
      <polygon points="24,34 46,12 68,34"/>
      <polygon points="58,34 80,19 102,34"/>
      <polygon points="86,34 106,21 120,34"/>
    </g>
    <g fill="#8c5430" opacity="0.75">
      <polygon points="18,34 30,24 42,34"/>
      <polygon points="70,34 84,24 98,34"/>
    </g>
    <rect x="0" y="33" width="120" height="15" fill="#6e8f45"/>
    <rect x="0" y="33" width="120" height="2" fill="#9ab55d"/>
    <g fill="#3d6a35">
      <rect x="9" y="38" width="2" height="3"/>
      <rect x="15" y="36" width="2" height="4"/>
      <rect x="89" y="39" width="2" height="3"/>
      <rect x="105" y="37" width="2" height="4"/>
    </g>
    ${spriteGroup(SWORD, 54, 14, 1.6)}
    <g fill="#ffe6a3">
      <rect x="78" y="8" width="2" height="2"/>
      <rect x="16" y="10" width="2" height="2"/>
      <rect x="86" y="25" width="1" height="1"/>
    </g>
    <g fill="#f4c95d" stroke="#8c5a1f" stroke-width="0.4">
      <polygon points="24,8 30,18 18,18"/>
      <polygon points="34,8 40,18 28,18"/>
      <polygon points="29,18 35,28 23,28"/>
    </g>
  `;
}

function platformScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4fb9ef"/>
        <stop offset="72%" stop-color="#9be7ff"/>
        <stop offset="100%" stop-color="#d8f7ff"/>
      </linearGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    ${cloud(6, 8, 1.2)}
    ${cloud(72, 5, 1.5)}
    ${cloud(96, 18, 0.9)}
    ${grassHills(uid)}
    <g fill="#e0a54b" stroke="#7b4a20" stroke-width="0.8">
      <rect x="18" y="20" width="8" height="8"/>
      <rect x="30" y="14" width="8" height="8"/>
      <rect x="84" y="16" width="8" height="8"/>
    </g>
    <g fill="#fff2bd">
      <rect x="21" y="22" width="2" height="2"/>
      <rect x="33" y="16" width="2" height="2"/>
      <rect x="87" y="18" width="2" height="2"/>
    </g>
    ${spriteGroup(HERO, 48, 22, 1.9)}
    <g fill="#f4c95d">
      <rect x="70" y="29" width="3" height="3"/>
      <rect x="76" y="25" width="3" height="3"/>
      <rect x="15" y="31" width="3" height="3"/>
    </g>
    <g fill="#2f8c56">
      <rect x="0" y="44" width="120" height="4"/>
    </g>
  `;
}

function knightScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2874b6"/>
        <stop offset="55%" stop-color="#6fc7e8"/>
        <stop offset="100%" stop-color="#c8f2f5"/>
      </linearGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    ${cloud(4, 7, 1.2)}
    ${cloud(76, 5, 1.5)}
    ${cloud(94, 16, 0.8)}
    <g fill="#3e8f62" opacity="0.85">
      <circle cx="18" cy="43" r="16"/>
      <circle cx="62" cy="46" r="21"/>
      <circle cx="105" cy="42" r="17"/>
    </g>
    <rect x="0" y="39" width="120" height="9" fill="#2f7f53"/>
    <g fill="#1f4d3c">
      <rect x="88" y="24" width="18" height="16"/>
      <rect x="84" y="20" width="5" height="20"/>
      <rect x="104" y="20" width="5" height="20"/>
      <rect x="84" y="18" width="5" height="2"/>
      <rect x="104" y="18" width="5" height="2"/>
      <rect x="92" y="27" width="3" height="4" fill="#f4c95d"/>
      <rect x="100" y="27" width="3" height="4" fill="#f4c95d"/>
      <rect x="95" y="34" width="5" height="6"/>
    </g>
    <g fill="#f4c95d">
      <rect x="24" y="22" width="3" height="3"/>
      <rect x="31" y="18" width="2" height="2"/>
      <rect x="74" y="27" width="2" height="2"/>
    </g>
    ${spriteGroup(KNIGHT, 47, 23, 1.9)}
    <g fill="#d7f3ff">
      <rect x="14" y="12" width="2" height="2"/>
      <rect x="70" y="9" width="1" height="1"/>
    </g>
  `;
}

function clockScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#081f2a"/>
        <stop offset="60%" stop-color="#0f3a42"/>
        <stop offset="100%" stop-color="#231c3d"/>
      </linearGradient>
      <radialGradient id="${uid}-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#7ef0dd" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#7ef0dd" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    <circle cx="86" cy="25" r="27" fill="url(#${uid}-glow)"/>
    <circle cx="86" cy="25" r="17" fill="#122c36" stroke="#4ea89a" stroke-width="1"/>
    <circle cx="86" cy="25" r="15" fill="#e9e3c9"/>
    <g fill="#17333d">
      <rect x="85" y="11" width="2" height="3"/>
      <rect x="85" y="36" width="2" height="3"/>
      <rect x="72" y="24" width="3" height="2"/>
      <rect x="97" y="24" width="3" height="2"/>
      <rect x="76" y="15" width="2" height="2"/>
      <rect x="94" y="15" width="2" height="2"/>
      <rect x="76" y="33" width="2" height="2"/>
      <rect x="94" y="33" width="2" height="2"/>
    </g>
    <rect x="85" y="18" width="1.5" height="8" fill="#17333d"/>
    <rect x="86" y="24" width="7" height="1.5" fill="#17333d"/>
    <circle cx="86" cy="25" r="1.5" fill="#d05a4d"/>
    <g fill="#3d7c74" opacity="0.8">
      <rect x="12" y="10" width="6" height="2"/>
      <rect x="22" y="37" width="8" height="2"/>
      <rect x="35" y="7" width="4" height="2"/>
      <rect x="106" y="8" width="7" height="2"/>
    </g>
    <g stroke="#f4c95d" stroke-width="0.8" opacity="0.8">
      <path d="M24 22h12M36 22v-6"/>
      <path d="M98 39h10"/>
    </g>
    <rect x="0" y="44" width="120" height="4" fill="#071018"/>
  `;
}

function fighterScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2a1640"/>
        <stop offset="45%" stop-color="#9a3f58"/>
        <stop offset="72%" stop-color="#ef8c54"/>
        <stop offset="100%" stop-color="#f6c26e"/>
      </linearGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    <circle cx="60" cy="30" r="14" fill="#ffd98b" opacity="0.85"/>
    <g fill="#3a2038">
      <rect x="0" y="31" width="9" height="17"/>
      <rect x="11" y="26" width="7" height="22"/>
      <rect x="20" y="34" width="12" height="14"/>
      <rect x="86" y="28" width="8" height="20"/>
      <rect x="97" y="34" width="10" height="14"/>
      <rect x="110" y="24" width="7" height="24"/>
    </g>
    <rect x="0" y="42" width="120" height="6" fill="#1b1220"/>
    <g opacity="0.5" fill="#ffe2a1">
      <rect x="0" y="36" width="120" height="1"/>
      <rect x="0" y="39" width="120" height="1"/>
    </g>
    ${spriteGroup(FIGHTER, 24, 27, 1.25)}
    ${spriteGroup(FIGHTER, 78, 27, 1.25, { flipX: true })}
    <g fill="#ffcf7a" opacity="0.9">
      <rect x="48" y="16" width="2" height="2"/>
      <rect x="70" y="12" width="2" height="2"/>
      <rect x="59" y="8" width="1" height="1"/>
    </g>
  `;
}

function speedScene(uid: string, seed: number): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1457c2"/>
        <stop offset="55%" stop-color="#3f9ada"/>
        <stop offset="100%" stop-color="#9fe9ff"/>
      </linearGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    ${cloud(6, 8, 1.1)}
    ${cloud(82, 6, 1.4)}
    ${cloud(52, 14, 0.7)}
    ${stars(seed, 8)}
    <g fill="#ffffff" opacity="0.55">
      <rect x="0" y="19" width="28" height="1"/>
      <rect x="14" y="23" width="34" height="1"/>
      <rect x="84" y="17" width="30" height="1"/>
      <rect x="94" y="22" width="20" height="1"/>
    </g>
    <circle cx="20" cy="40" r="9" fill="#37b56a"/>
    <circle cx="104" cy="41" r="12" fill="#2faa61"/>
    <rect x="0" y="37" width="120" height="11" fill="#2c9e5e"/>
    <rect x="0" y="43" width="120" height="5" fill="#1d6d44"/>
    <path d="M0 36h120v2H0z" fill="#83d477"/>
    <g fill="#e8c35c" stroke="#8c5a1f" stroke-width="0.5">
      <circle cx="34" cy="24" r="3" fill="none" stroke-width="1.2"/>
      <circle cx="42" cy="20" r="2.2" fill="none" stroke-width="1"/>
      <circle cx="78" cy="18" r="2.4" fill="none" stroke-width="1"/>
    </g>
    ${spriteGroup(RUNNER, 68, 23, 1.5)}
    <g fill="#ffffff" opacity="0.75">
      <rect x="28" y="30" width="12" height="1"/>
      <rect x="24" y="34" width="16" height="1"/>
      <rect x="66" y="31" width="14" height="1"/>
      <rect x="70" y="35" width="10" height="1"/>
    </g>
    <circle cx="78" cy="29" r="2.2" fill="none" stroke="#f4c95d" stroke-width="1"/>
    <g fill="#ffe6a1" opacity="0.9">
      <rect x="8" y="8" width="2" height="2"/>
      <rect x="68" y="5" width="1" height="1"/>
    </g>
  `;
}

function crystalScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#071226"/>
        <stop offset="55%" stop-color="#102848"/>
        <stop offset="100%" stop-color="#1e3b5e"/>
      </linearGradient>
      <radialGradient id="${uid}-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#65efff" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#65efff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    ${stars(33, 24)}
    <g fill="#0a1a30">
      <polygon points="0,40 18,20 40,40"/>
      <polygon points="28,40 54,14 82,40"/>
      <polygon points="70,40 94,22 120,40"/>
    </g>
    <g fill="#163252">
      <polygon points="0,40 18,27 36,40"/>
      <polygon points="52,40 68,26 86,40"/>
    </g>
    <rect x="0" y="38" width="120" height="10" fill="#0a1a2c"/>
    <circle cx="62" cy="25" r="18" fill="url(#${uid}-glow)"/>
    ${spriteGroup(CRYSTAL, 54, 7, 2.2)}
    <g fill="#c8fbff">
      <rect x="43" y="14" width="2" height="2"/>
      <rect x="79" y="20" width="1" height="1"/>
      <rect x="47" y="32" width="1" height="1"/>
      <rect x="86" y="9" width="2" height="2"/>
    </g>
    <g fill="#3f9fc5" opacity="0.7">
      <rect x="0" y="34" width="120" height="1"/>
      <rect x="12" y="43" width="22" height="1"/>
      <rect x="82" y="44" width="26" height="1"/>
    </g>
  `;
}

function robotScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0c2a4a"/>
        <stop offset="55%" stop-color="#155a80"/>
        <stop offset="100%" stop-color="#1e8e9a"/>
      </linearGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    ${stars(8, 14)}
    <g fill="#09233b" opacity="0.85">
      <rect x="0" y="22" width="12" height="26"/>
      <rect x="14" y="15" width="9" height="33"/>
      <rect x="26" y="25" width="13" height="23"/>
      <rect x="86" y="20" width="10" height="28"/>
      <rect x="98" y="12" width="8" height="36"/>
      <rect x="108" y="24" width="12" height="24"/>
    </g>
    <g fill="#5ce0cf" opacity="0.55">
      <rect x="16" y="19" width="2" height="2"/>
      <rect x="19" y="24" width="2" height="2"/>
      <rect x="100" y="17" width="2" height="2"/>
      <rect x="89" y="26" width="2" height="2"/>
    </g>
    <g stroke="#49c0d9" stroke-width="0.5" opacity="0.5">
      <path d="M0 40h120M0 44h120M20 40v8M44 40v8M68 40v8M92 40v8"/>
    </g>
    <rect x="0" y="43" width="120" height="5" fill="#071827"/>
    ${spriteGroup(ROBOT, 48, 16, 2)}
    <g fill="#f4c95d">
      <rect x="40" y="12" width="3" height="2"/>
      <rect x="76" y="9" width="2" height="2"/>
      <rect x="34" y="27" width="1" height="1"/>
    </g>
  `;
}

function forestScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#081c1a"/>
        <stop offset="55%" stop-color="#123b31"/>
        <stop offset="100%" stop-color="#1d4b34"/>
      </linearGradient>
      <radialGradient id="${uid}-moon" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#e9f7d2"/>
        <stop offset="100%" stop-color="#94c98c"/>
      </radialGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    <circle cx="91" cy="11" r="7" fill="url(#${uid}-moon)" opacity="0.85"/>
    <g fill="#163b2c">
      <polygon points="0,48 0,20 10,8 20,20 20,48"/>
      <polygon points="18,48 18,12 30,0 42,12 42,48"/>
      <polygon points="78,48 78,16 90,2 102,16 102,48"/>
      <polygon points="100,48 100,22 111,10 120,22 120,48"/>
    </g>
    <g fill="#0c241d">
      <rect x="9" y="28" width="2" height="20"/>
      <rect x="29" y="22" width="2" height="26"/>
      <rect x="90" y="20" width="2" height="28"/>
    </g>
    <g fill="#3f8b5f" opacity="0.55">
      <rect x="0" y="38" width="120" height="1"/>
      <rect x="8" y="42" width="90" height="1"/>
      <rect x="30" y="46" width="70" height="1"/>
    </g>
    <g fill="#c8f58a">
      <rect x="22" y="27" width="1.5" height="1.5"/>
      <rect x="56" y="18" width="1.5" height="1.5"/>
      <rect x="74" y="31" width="1.5" height="1.5"/>
      <rect x="44" y="40" width="1.5" height="1.5"/>
    </g>
    <path d="M22 27l10-4M56 18l-8 6M74 31l7 5" stroke="#c8f58a" stroke-width="0.3" opacity="0.5"/>
    ${spriteGroup(HERO, 52, 30, 1.25)}
    <g fill="#173a2b" opacity="0.8">
      <rect x="0" y="44" width="120" height="4"/>
      <rect x="0" y="44" width="30" height="1.5"/>
    </g>
  `;
}

function racingScene(uid: string): string {
  return `
    <defs>
      <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2a0f2a"/>
        <stop offset="52%" stop-color="#a8303c"/>
        <stop offset="100%" stop-color="#f08a3c"/>
      </linearGradient>
    </defs>
    <rect width="120" height="48" fill="url(#${uid}-sky)"/>
    <circle cx="96" cy="14" r="8" fill="#ffd166" opacity="0.9"/>
    <g fill="#ffe0a0" opacity="0.25">
      <rect x="0" y="22" width="120" height="1"/>
      <rect x="0" y="27" width="120" height="1"/>
    </g>
    <g fill="#2a1722">
      <rect x="0" y="30" width="120" height="18"/>
      <rect x="0" y="30" width="120" height="2" fill="#f2d6a2" opacity="0.55"/>
    </g>
    <g fill="#0d0a12">
      <rect x="0" y="40" width="120" height="8"/>
    </g>
    <g fill="#f6efe2">
      <rect x="0" y="34" width="8" height="3"/>
      <rect x="16" y="34" width="8" height="3"/>
      <rect x="32" y="34" width="8" height="3"/>
      <rect x="48" y="34" width="8" height="3"/>
      <rect x="64" y="34" width="8" height="3"/>
      <rect x="80" y="34" width="8" height="3"/>
      <rect x="96" y="34" width="8" height="3"/>
      <rect x="112" y="34" width="8" height="3"/>
    </g>
    <g fill="#e04b45" opacity="0.7">
      <rect x="10" y="38" width="10" height="1"/>
      <rect x="42" y="38" width="10" height="1"/>
      <rect x="82" y="38" width="10" height="1"/>
    </g>
    ${spriteGroup(CAR, 34, 22, 2.3)}
    <g fill="#ffe6a1" opacity="0.75">
      <rect x="4" y="18" width="16" height="1"/>
      <rect x="30" y="12" width="8" height="1"/>
      <rect x="64" y="17" width="14" height="1"/>
    </g>
  `;
}

function sceneFor(theme: CoverTheme, uid: string, seed: number): string {
  switch (theme) {
    case 'space':
      return spaceScene(uid, seed);
    case 'knight':
      return knightScene(uid);
    case 'dungeon':
      return dungeonScene(uid);
    case 'shooter':
      return shooterScene(uid, seed);
    case 'adventure':
      return adventureScene(uid);
    case 'platform':
      return platformScene(uid);
    case 'clock':
      return clockScene(uid);
    case 'castle':
      return castleScene(uid);
    case 'fighter':
      return fighterScene(uid);
    case 'speed':
      return speedScene(uid, seed);
    case 'crystal':
      return crystalScene(uid);
    case 'robot':
      return robotScene(uid);
    case 'forest':
      return forestScene(uid);
    case 'racing':
      return racingScene(uid);
    default:
      return spaceScene(uid, seed);
  }
}

let coverInstance = 0;

export function coverSvg(product: Product): string {
  coverInstance += 1;
  const uid = `${uidFor(product)}x${coverInstance}`;
  const seed = Number(product.sku) * 97 + product.title.length * 13;
  return `<svg class="cover__art" viewBox="0 0 120 48" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${sceneFor(product.cover, uid, seed)}</svg>`;
}

export function coverLogo(product: Product): string {
  const logo = product.logo;
  const sizeClass = logo.size && logo.size !== 'md' ? ` cover__logo--${logo.size}` : '';
  return `<span class="cover__logo cover__logo--${logo.align} cover__logo--${logo.tone}${sizeClass}" aria-hidden="true">${logo.lines
    .map((line) => `<span>${escapeHtml(line)}</span>`)
    .join('')}</span>`;
}

export function renderCover(product: Product): string {
  return `<div class="cover">
    ${coverSvg(product)}
    <span class="cover__shine" aria-hidden="true"></span>
    ${coverLogo(product)}
    <span class="cover__price">${formatMoney(product.price)}</span>
  </div>`;
}
