import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  csvDateStamp,
  formatDate,
  formatMoney,
  formatMoneyCompact,
  formatNumber,
  formatPercent,
  stockState,
  toCSV
} from '../dist/js/utils.js';

test('formatMoney usa centavos y formato USD', () => {
  assert.equal(formatMoney(5999), '$59.99');
  assert.equal(formatMoney(312000), '$3,120.00');
  assert.equal(formatMoney(0), '$0.00');
});

test('formatMoneyCompact abrevia miles y millones', () => {
  assert.equal(formatMoneyCompact(1000000), '$10k');
  assert.equal(formatMoneyCompact(5500000), '$55k');
  assert.equal(formatMoneyCompact(150000000), '$1.5M');
});

test('formatNumber y formatPercent respetan es-MX', () => {
  assert.equal(formatNumber(12450), '12,450');
  assert.equal(formatPercent(3.2), '3,2%');
});

test('formatDate produce dd/mm/aa', () => {
  assert.match(formatDate('2023-01-12'), /^12\/01\/23$/);
});

test('stockState clasifica stock en stock, bajo y agotado', () => {
  assert.equal(stockState(45).label, 'En Stock');
  assert.equal(stockState(22).label, 'Bajo Stock');
  assert.equal(stockState(0).label, 'Agotado');
  assert.equal(stockState(0).key, 'out');
  assert.equal(stockState(30).key, 'ok');
});

test('toCSV escapa comas, comillas y saltos de línea', () => {
  const csv = toCSV([
    ['nombre', 'nota'],
    ['Game, Quest', 'dice "hola"'],
    ['línea\nnueva', 3]
  ]);
  assert.equal(csv, 'nombre,nota\n"Game, Quest","dice ""hola"""\n"línea\nnueva",3');
});

test('clamp limita por ambos extremos', () => {
  assert.equal(clamp(1, 5, 10), 5);
  assert.equal(clamp(12, 5, 10), 10);
  assert.equal(clamp(7, 5, 10), 7);
});

test('csvDateStamp genera un sello numérico estable', () => {
  assert.equal(csvDateStamp(new Date(2026, 5, 14)), '20260614');
});
