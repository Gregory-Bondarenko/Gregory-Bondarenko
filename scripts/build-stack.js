const si = require('simple-icons');
const fs = require('fs');

const TILE = 100, ICON = 40, GAP = 12, RADIUS = 16, LABEL_GAP = 28, ROW_GAP = 24;
const TILE_BG = '#161b22', TILE_STROKE = '#2a3038';
const GROUP_COLOR = '#8b949e', NAME_COLOR = '#c9d1d9';
const MONO = "'Fira Code','DejaVu Sans Mono',monospace";

// группы плиток: slug из simple-icons либо собственная текстовая плитка {t, hex, name}
// Codex mark from @lobehub/icons-static-svg, icons/codex.svg
const codex = {title: 'Codex', hex: 'E6EDF3', path: 'M8.086.457a6.105 6.105 0 013.046-.415c1.333.153 2.521.72 3.564 1.7a.117.117 0 00.107.029c1.408-.346 2.762-.224 4.061.366l.063.03.154.076c1.357.703 2.33 1.77 2.918 3.198.278.679.418 1.388.421 2.126a5.655 5.655 0 01-.18 1.631.167.167 0 00.04.155 5.982 5.982 0 011.578 2.891c.385 1.901-.01 3.615-1.183 5.14l-.182.22a6.063 6.063 0 01-2.934 1.851.162.162 0 00-.108.102c-.255.736-.511 1.364-.987 1.992-1.199 1.582-2.962 2.462-4.948 2.451-1.583-.008-2.986-.587-4.21-1.736a.145.145 0 00-.14-.032c-.518.167-1.04.191-1.604.185a5.924 5.924 0 01-2.595-.622 6.058 6.058 0 01-2.146-1.781c-.203-.269-.404-.522-.551-.821a7.74 7.74 0 01-.495-1.283 6.11 6.11 0 01-.017-3.064.166.166 0 00.008-.074.115.115 0 00-.037-.064 5.958 5.958 0 01-1.38-2.202 5.196 5.196 0 01-.333-1.589 6.915 6.915 0 01.188-2.132c.45-1.484 1.309-2.648 2.577-3.493.282-.188.55-.334.802-.438.286-.12.573-.22.861-.304a.129.129 0 00.087-.087A6.016 6.016 0 015.635 2.31C6.315 1.464 7.132.846 8.086.457zm-.804 7.85a.848.848 0 00-1.473.842l1.694 2.965-1.688 2.848a.849.849 0 001.46.864l1.94-3.272a.849.849 0 00.007-.854l-1.94-3.393zm5.446 6.24a.849.849 0 000 1.695h4.848a.849.849 0 000-1.696h-4.848z'};
const GROUPS = [
  {
    title: 'PYTHON И ML',
    items: [
      { i: 'jupyter', name: 'Jupyter' }, { i: 'python' }, { i: 'pandas' }, { i: 'numpy' },
      { i: 'scikitlearn', name: 'sklearn' },
      { t: 'CB', title: 'CatBoost', hex: 'FFCC00' },
    ],
  },
  {
    title: 'ВИЗУАЛИЗАЦИЯ И BI',
    items: [
      { t: 'MPL', title: 'Matplotlib', hex: '4C8EBF' },
      { t: 'SNS', title: 'Seaborn', hex: '6E9BD2' },
      { i: 'plotly' },
      { t: 'PBI', title: 'Power BI', hex: 'F2C811' },
      { i: 'apachesuperset', name: 'Superset' }, { i: 'grafana' },
    ],
  },
  {
    title: 'ДАННЫЕ И ХРАНИЛИЩА',
    items: [
      { i: 'postgresql', name: 'Postgres' },
      { i: 'clickhouse', name: 'ClickHouse' },
      { i: 'apachespark', name: 'PySpark' },
      { i: 'apachehadoop', name: 'Hadoop' }, { i: 'apachehive', name: 'Hive' },
    ],
  },
  {
    title: 'ИИ И LLM',
    items: [
      { i: 'claudecode', name: 'Claude Code' }, { icon: codex }, { i: 'cursor' },
      { i: 'ollama' }, { i: 'modelcontextprotocol', name: 'MCP' },
      { t: 'RAG', title: 'RAG', hex: '79C0FF' },
    ],
  },
  {
    title: 'ДРУГОЕ',
    items: [
      { i: 'git' },
      { t: 'A/B', title: 'A/B-тесты', hex: '58A6FF' },
      { i: 'googlesheets', name: 'Sheets' },
      { t: 'XLS', title: 'Excel', hex: '3FA96B' },
    ],
  },
];

// тёмные логотипы осветляем, чтобы не пропадали на тёмном фоне
function lift(hex) {
  if (hex === '000000') return '#e6edf3';
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (lum >= 70) return '#' + hex;
  const k = 70 / Math.max(lum, 1);
  const cl = v => Math.min(255, Math.round(v * k + 40));
  return `rgb(${cl(r)},${cl(g)},${cl(b)})`;
}

function tile(item, x, y) {
  const icon = item.i ? si['si' + item.i.charAt(0).toUpperCase() + item.i.slice(1)] : item.icon;
  if (item.i && !icon) throw new Error('нет иконки: ' + item.i);
  const name = item.name || (icon ? icon.title : item.title);
  const fill = icon ? lift(icon.hex) : lift(item.hex);

  const parts = [
    `<title>${name}</title>`,
    `<rect x="${x}" y="${y}" width="${TILE}" height="${TILE}" rx="${RADIUS}" fill="${TILE_BG}" stroke="${TILE_STROKE}" stroke-width="1"/>`,
  ];
  const cx = x + TILE / 2, iconTop = y + 20;
  if (icon) {
    const s = ICON / 24;
    parts.push(`<g transform="translate(${cx - ICON / 2} ${iconTop}) scale(${s})"><path fill-rule="${item.icon ? 'evenodd' : 'nonzero'}" d="${icon.path}" fill="${fill}"/></g>`);
  } else {
    parts.push(`<text x="${cx}" y="${iconTop + ICON / 2}" fill="${fill}" font-family="${MONO}" font-size="19" font-weight="700" text-anchor="middle" dominant-baseline="central">${item.t}</text>`);
  }
  parts.push(`<text x="${cx}" y="${y + TILE - 17}" fill="${NAME_COLOR}" font-family="${MONO}" font-size="12" text-anchor="middle" dominant-baseline="central">${name}</text>`);
  return `<g>${parts.join('')}</g>`;
}

const cols = Math.max(...GROUPS.map(g => g.items.length));
const w = cols * TILE + (cols - 1) * GAP;
const h = GROUPS.length * (LABEL_GAP + TILE) + (GROUPS.length - 1) * ROW_GAP;

let y = 0;
const body = GROUPS.map(g => {
  const label = `<text x="2" y="${y + 13}" fill="${GROUP_COLOR}" font-family="${MONO}" font-size="12.5" font-weight="600" letter-spacing="1.4">${g.title}</text>`;
  const tiles = g.items.map((item, c) => tile(item, c * (TILE + GAP), y + LABEL_GAP)).join('');
  y += LABEL_GAP + TILE + ROW_GAP;
  return label + tiles;
}).join('\n');

fs.writeFileSync('stack.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Стек">\n${body}\n</svg>\n`);
console.log('stack.svg', w + 'x' + h);
