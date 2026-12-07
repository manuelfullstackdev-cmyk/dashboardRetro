/** Sprites pixel-art originales dibujados como mapas de caracteres. */
export const SHIP = {
    palette: { w: '#e8f3ff', o: '#ff8a5b', f: '#ffd166', c: '#7fdcff' },
    rows: [
        '......w......',
        '.....www.....',
        '....wwwww....',
        '...wwcwwww...',
        '..wwwwwwwww..',
        '.wwwwwwwwwww.',
        '..o..o..o..o.',
        '...o..o..o...',
        '....f...f....'
    ]
};
export const KNIGHT = {
    palette: { r: '#d94a44', w: '#d8dee9', f: '#f2c8a0', e: '#2a1c2a', b: '#3f6fc4', s: '#9aa3b2' },
    rows: [
        '....rrr....',
        '...rwwwr...',
        '...wfffw...',
        '...wfefw...',
        '...wfffw...',
        '..bbbbbbb..',
        '.bbbbbbbbb.',
        '.bb.bbb.bb.',
        '.b..bbb..b.',
        '....bbb....',
        '...bb.bb...',
        '...s...s...',
        '..ss...ss..'
    ]
};
export const HERO = {
    palette: { g: '#45b84f', f: '#f6c89f', e: '#2a1b22', b: '#7b4a2d' },
    rows: [
        '.....gg.....',
        '....gggg....',
        '...gggggg...',
        '..ggffffgg..',
        '..ggfeffgg..',
        '..ggffffgg..',
        '...gggggg...',
        '..gggggggg..',
        '.gggggggggg.',
        '.gg.gggg.gg.',
        '.g..gggg..g.',
        '....gggg....',
        '...gg..gg...',
        '..bbb..bbb..'
    ]
};
export const RUNNER = {
    palette: { b: '#2f63d8', w: '#ffffff', r: '#e84545', s: '#f2c8a0' },
    rows: [
        '....bbbb....',
        '...bbbbbb...',
        '..bbbbbbbb..',
        '..bwbbbbwb..',
        '..bbbbbbbb..',
        '...bbbbbb...',
        '..bbbbbbbb..',
        '.bbbbbbbbbb.',
        '.bbbbbbbbbb.',
        '..bbbbbbbb..',
        '..rr....rr..',
        '.rrrr..rrrr.',
        '.rrrr..rrrr.'
    ]
};
export const CAR = {
    palette: { r: '#e04b45', w: '#bfe9ff', d: '#1b1724', b: '#ffd166' },
    rows: [
        '.....rrrrrr.....',
        '...rrrrrrrrrr...',
        '..rrwwrrrrwwrr..',
        '.rrrrrrrrrrrrrr.',
        'rrrrrbrrrrrbrrrr',
        '.dd..dddddd..dd.',
        '..dd..dd..dd....',
        '..dd..dd..dd....'
    ]
};
export const FIGHTER = {
    palette: { r: '#d9413b', f: '#f2c195', e: '#2a1720', b: '#3f7fd8', s: '#d8dee9' },
    rows: [
        '...rrr....',
        '..rrrrr...',
        '..rfffr...',
        '..rfefr...',
        '..rfffr...',
        '...rrr....',
        '.bbbbbbb..',
        'bbbbbbbbb.',
        'bb.bbb.bb.',
        '...bbb....',
        '...b.b....',
        '..bb.bb...',
        '..s...s...',
        '.ss...ss..'
    ]
};
export const ROBOT = {
    palette: { a: '#66e6f2', e: '#122a3a', b: '#2d6bc4', s: '#c6d4e4' },
    rows: [
        '.....aa.....',
        '....aaaa....',
        '...aaaaaa...',
        '...aeaeaa...',
        '...aaaaaa...',
        '....a..a....',
        '..bbbbbbbb..',
        '.b.bbbbbb.b.',
        '.b.bbbbbb.b.',
        '...bbbbbb...',
        '...b....b...',
        '..bb....bb..',
        '..bb....bb..',
        '..ss....ss..'
    ]
};
export const CRYSTAL = {
    palette: { c: '#54dff2', w: '#ffffff', d: '#2b8fbd' },
    rows: [
        '.....c....',
        '....ccc...',
        '...ccccc..',
        '..ccwcccc.',
        '..ccwcccc.',
        '.ccccccccc',
        '.ccccccccc',
        '..ccccccc.',
        '..cccdccc.',
        '...ccccc..',
        '...ccccc..',
        '....ccc...',
        '.....c....',
        '.....c....'
    ]
};
export const SWORD = {
    palette: { s: '#dfe7f2', g: '#f4c95d', b: '#7b4a2d' },
    rows: [
        '....s....',
        '...sss...',
        '....s....',
        '....s....',
        '....s....',
        '....s....',
        '....s....',
        '....s....',
        '....s....',
        '....s....',
        '..g.g.g..',
        '...ggg...',
        '..g.g.g..',
        '....b....',
        '....b....',
        '...bbb...'
    ]
};
export const ELF = {
    palette: {
        g: '#3e9e4a',
        G: '#2c7136',
        s: '#f1c59a',
        e: '#26151b',
        b: '#6b3f27',
        y: '#e8b75c'
    },
    rows: [
        '.....gggggg.....',
        '....gggggggg....',
        '...gggggggggg...',
        '..gggggggggggg..',
        '..gggssssssggg..',
        '..ggsseessssgg..',
        '..ggssssssssgg..',
        '..ggGssssssGgg..',
        '...ggssssssgg...',
        '....gggggggg....',
        '...gggggggggg...',
        '..gggggygggggg..',
        '..gggggggggggg..',
        '..ggg.gggg.ggg..',
        '..gg..gggg..gg..',
        '......gggg......',
        '.....gggggg.....',
        '.....gg..gg.....',
        '.....gg..gg.....',
        '....ggg..ggg....',
        '....bbb..bbb....',
        '...bbbb..bbbb...',
        '..bbbbb..bbbbb..',
        '................'
    ]
};
function spriteRects(def) {
    const width = Math.max(...def.rows.map((row) => row.length));
    const height = def.rows.length;
    const parts = [];
    def.rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x += 1) {
            const key = row[x];
            if (!key || key === '.' || key === ' ')
                continue;
            const color = def.palette[key];
            if (!color)
                continue;
            parts.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`);
        }
    });
    return { width, height, rects: parts.join('') };
}
export function spriteGroup(def, x, y, scale, options = {}) {
    const { width, height, rects } = spriteRects(def);
    const transform = options.flipX
        ? `translate(${x + width * scale} ${y}) scale(${-scale} ${scale})`
        : `translate(${x} ${y}) scale(${scale})`;
    const opacity = options.opacity ?? 1;
    return `<g transform="${transform}" opacity="${opacity}" shape-rendering="crispEdges">${rects}<rect width="${width}" height="${height}" fill="none"/></g>`;
}
export function spriteSvg(def, className = 'elf__sprite') {
    const { width, height, rects } = spriteRects(def);
    return `<svg class="${className}" viewBox="0 0 ${width} ${height}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects}</svg>`;
}
const KEY_ROWS = [
    [
        { label: 'esc', width: 1, tone: 'red' },
        { label: 'F1', width: 1, tone: 'dark' },
        { label: 'F2', width: 1, tone: 'dark' },
        { label: 'F3', width: 1, tone: 'dark' },
        { label: 'F4', width: 1, tone: 'dark' },
        { label: 'F5', width: 1, tone: 'dark' },
        { label: 'F6', width: 1, tone: 'dark' },
        { label: 'F7', width: 1, tone: 'dark' },
        { label: 'F8', width: 1, tone: 'dark' },
        { label: 'F9', width: 1, tone: 'dark' },
        { label: 'F10', width: 1, tone: 'dark' },
        { label: 'F11', width: 1, tone: 'dark' },
        { label: 'F12', width: 1, tone: 'dark' },
        { label: 'prt', width: 1, tone: 'teal' },
        { label: 'scr', width: 1, tone: 'teal' },
        { label: 'pause', width: 1, tone: 'teal' }
    ],
    [
        { label: '`', width: 1 },
        { label: '1', width: 1 },
        { label: '2', width: 1 },
        { label: '3', width: 1 },
        { label: '4', width: 1 },
        { label: '5', width: 1 },
        { label: '6', width: 1 },
        { label: '7', width: 1 },
        { label: '8', width: 1 },
        { label: '9', width: 1 },
        { label: '0', width: 1 },
        { label: '-', width: 1 },
        { label: '=', width: 1 },
        { label: 'backspace', width: 2, tone: 'dark' },
        { label: 'ins', width: 1, tone: 'teal' },
        { label: 'home', width: 1, tone: 'teal' },
        { label: 'pgup', width: 1, tone: 'teal' }
    ],
    [
        { label: 'tab', width: 1.5, tone: 'teal' },
        { label: 'Q', width: 1 },
        { label: 'W', width: 1 },
        { label: 'E', width: 1 },
        { label: 'R', width: 1, tone: 'teal' },
        { label: 'T', width: 1 },
        { label: 'Y', width: 1 },
        { label: 'U', width: 1 },
        { label: 'I', width: 1 },
        { label: 'O', width: 1 },
        { label: 'P', width: 1 },
        { label: '[', width: 1 },
        { label: ']', width: 1 },
        { label: '\\', width: 1.5, tone: 'dark' },
        { label: 'del', width: 1, tone: 'teal' },
        { label: 'end', width: 1, tone: 'teal' },
        { label: 'pgdn', width: 1, tone: 'teal' }
    ],
    [
        { label: 'caps', width: 1.75, tone: 'dark' },
        { label: 'A', width: 1 },
        { label: 'S', width: 1 },
        { label: 'D', width: 1, tone: 'teal' },
        { label: 'F', width: 1 },
        { label: 'G', width: 1 },
        { label: 'H', width: 1 },
        { label: 'J', width: 1 },
        { label: 'K', width: 1 },
        { label: 'L', width: 1 },
        { label: ';', width: 1 },
        { label: "'", width: 1 },
        { label: 'enter', width: 2.25, tone: 'teal' },
        { label: '4', width: 1, tone: 'dark' },
        { label: '5', width: 1, tone: 'dark' },
        { label: '6', width: 1, tone: 'dark' },
        { label: '+', width: 1, tone: 'dark' }
    ],
    [
        { label: 'shift', width: 2.25, tone: 'dark' },
        { label: 'Z', width: 1 },
        { label: 'X', width: 1 },
        { label: 'C', width: 1 },
        { label: 'V', width: 1 },
        { label: 'B', width: 1 },
        { label: 'N', width: 1 },
        { label: 'M', width: 1 },
        { label: ',', width: 1 },
        { label: '.', width: 1 },
        { label: '/', width: 1 },
        { label: 'shift', width: 2.75, tone: 'dark' },
        { label: '↑', width: 1, tone: 'dark' },
        { label: '1', width: 1, tone: 'dark' },
        { label: '2', width: 1, tone: 'dark' },
        { label: '3', width: 1, tone: 'dark' },
        { label: 'enter', width: 1, tone: 'teal' }
    ],
    [
        { label: 'ctrl', width: 1.5, tone: 'teal' },
        { label: 'alt', width: 1.25, tone: 'teal' },
        { label: 'space', width: 6.5, tone: 'space' },
        { label: 'alt', width: 1.25, tone: 'teal' },
        { label: 'fn', width: 1, tone: 'dark' },
        { label: 'ctrl', width: 1.5, tone: 'teal' },
        { label: '←', width: 1, tone: 'dark' },
        { label: '↓', width: 1, tone: 'dark' },
        { label: '→', width: 1, tone: 'dark' },
        { label: '0', width: 1, tone: 'dark' },
        { label: '.', width: 1, tone: 'dark' }
    ]
];
export function keyboardMarkup() {
    return KEY_ROWS.map((row, index) => `<div class="kb-row kb-row--${index}">${row
        .map((key) => `<span class="kb-key${key.tone ? ` kb-key--${key.tone}` : ''}" style="--kw:${key.width}"><span class="kb-key__cap"></span><span class="kb-key__label">${key.label}</span></span>`)
        .join('')}</div>`).join('');
}
export function elfMarkup() {
    const { width, height, rects } = spriteRects(ELF);
    return `
    <span class="elf__shadow" aria-hidden="true"></span>
    <svg class="elf__svg" viewBox="-4 0 ${width + 8} ${height}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">
      <g transform="translate(0 0)">${rects}</g>
      <g transform="translate(-3 13)" shape-rendering="crispEdges">
        <rect x="2" y="0" width="1" height="1" fill="#f0c979"/>
        <rect x="1" y="1" width="4" height="1" fill="#c79a4f"/>
        <rect x="0" y="2" width="6" height="3" fill="#e8b75c"/>
        <rect x="1" y="5" width="4" height="1" fill="#3d9a4b"/>
        <rect x="2" y="6" width="2" height="1" fill="#2c7136"/>
        <rect x="3" y="0" width="1" height="1" fill="#ffe3a3"/>
      </g>
    </svg>`;
}
//# sourceMappingURL=sprites.js.map