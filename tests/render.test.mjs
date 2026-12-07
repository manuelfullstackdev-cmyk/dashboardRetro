import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../dist/js/data.js';
import { coverSvg, renderCover } from '../dist/js/ui/cover.js';
import { pieChart, salesBarChart } from '../dist/js/ui/charts.js';
import { elfMarkup, keyboardMarkup, spriteGroup, SHIP } from '../dist/js/ui/sprites.js';

test('cada producto genera una portada SVG sin scripts', () => {
  for (const product of PRODUCTS) {
    const svg = coverSvg(product);
    assert.match(svg, /^<svg /);
    assert.match(svg, /viewBox="0 0 120 48"/);
    assert.doesNotMatch(svg, /<script/i);
    assert.doesNotMatch(svg, /javascript:/i);
  }
});

test('la tarjeta de portada incluye logo y precio', () => {
  const product = PRODUCTS[0];
  assert.ok(product);
  const markup = renderCover(product);
  assert.match(markup, /class="cover"/);
  assert.match(markup, /cover__logo/);
  assert.match(markup, /cover__price/);
  assert.match(markup, /\$\d/);
});

test('los gráficos generan SVG accesible y no vacío', () => {
  const pie = pieChart(
    [
      { label: 'A', value: 60, color: '#f2bf63' },
      { label: 'B', value: 40, color: '#3b8ed8' }
    ],
    'testPie'
  );
  assert.match(pie, /role="img"/);
  assert.match(pie, /aria-label=/);
  assert.match(pie, /<path /);

  const bars = salesBarChart(
    [
      { label: 'Sem 1', value: 1000000 },
      { label: 'Sem 2', value: 1500000 }
    ],
    'testBars'
  );
  assert.match(bars, /Sem 1/);
  assert.match(bars, /Sem 2/);
  assert.match(bars, /linearGradient/);
});

test('los textos accesibles de los gráficos conservan sus acentos', () => {
  const pie = pieChart([{ label: 'A', value: 100, color: '#f2bf63' }], 'acentosPie');
  assert.match(pie, /Distribución de ventas por juego/);
  assert.doesNotMatch(pie, /Ã|Â/);

  const empty = pieChart([], 'acentosVacio');
  assert.match(empty, /Sin datos de género/);
});

test('el teclado y el elfo generan markup decorativo', () => {
  const keyboard = keyboardMarkup();
  assert.ok((keyboard.match(/kb-key/g) ?? []).length > 70);
  assert.match(keyboard, /space/);
  const elf = elfMarkup();
  assert.match(elf, /elf__svg/);
  assert.match(elf, /elf__shadow/);
});

test('spriteGroup aplica espejado y escala', () => {
  const normal = spriteGroup(SHIP, 10, 20, 2);
  const flipped = spriteGroup(SHIP, 10, 20, 2, { flipX: true });
  assert.match(normal, /translate\(10 20\) scale\(2\)/);
  assert.match(flipped, /translate\(36 20\) scale\(-2 2\)/);
  assert.match(normal, /shape-rendering="crispEdges"/);
});
