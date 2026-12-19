import test from 'node:test';
import assert from 'node:assert/strict';
import { formatAFN, parseAFN } from './index.js';

test('basic integer formatting', () => {
  assert.equal(formatAFN(1250000), '1,250,000 افغانی');
  assert.equal(formatAFN(0), '0 افغانی');
  assert.equal(formatAFN(999, { unit: 'none' }), '999');
});
test('units and digits', () => {
  assert.equal(formatAFN(1500, { unit: 'en' }), '1,500 AFN');
  assert.equal(formatAFN(1500, { digits: 'fa' }), '۱,۵۰۰ افغانی');
});
test('accepts Persian digit strings', () => {
  assert.equal(formatAFN('۱۲۳۴۵', { unit: 'none' }), '12,345');
});
test('decimals and half-up rounding', () => {
  assert.equal(formatAFN('10.005', { decimals: 2, unit: 'none' }), '10.01');
  assert.equal(formatAFN('10.004', { decimals: 2, unit: 'none' }), '10.00');
  assert.equal(formatAFN('0.5', { decimals: 0, unit: 'none' }), '1');
  assert.equal(formatAFN('1.999', { decimals: 2, unit: 'none' }), '2.00');
  assert.equal(formatAFN('5', { decimals: 2, unit: 'none' }), '5.00');
});
test('no floating point error', () => {
  assert.equal(formatAFN('0.1', { decimals: 1, unit: 'none' }), '0.1');
  assert.equal(formatAFN('9007199254740993', { unit: 'none' }), '9,007,199,254,740,993');
});
test('negative and negative zero', () => {
  assert.equal(formatAFN(-2500, { unit: 'none' }), '-2,500');
  assert.equal(formatAFN('-0.001', { decimals: 2, unit: 'none' }), '0.00');
});
test('invalid input throws', () => {
  assert.throws(() => formatAFN('abc'), TypeError);
  assert.throws(() => formatAFN(NaN), TypeError);
  assert.throws(() => formatAFN(Infinity), TypeError);
  assert.throws(() => formatAFN(1, { decimals: 9 }), RangeError);
});
test('numbers that JavaScript prints with an exponent', () => {
  assert.equal(formatAFN(1e-7, { unit: 'none' }), '0');
  assert.equal(formatAFN(0.00000051, { decimals: 6, unit: 'none' }), '0.000001');
  assert.equal(formatAFN(1e21, { unit: 'none' }), '1,000,000,000,000,000,000,000');
  assert.equal(formatAFN(-1.5e21, { unit: 'none' }), '-1,500,000,000,000,000,000,000');
});
test('separator is plain text', () => {
  assert.equal(formatAFN(1234567, { sep: '$&', unit: 'none' }), '1$&234$&567');
});
test('parseAFN reads what people type', () => {
  assert.equal(parseAFN('۱٬۲۵۰٬۰۰۰ افغانی'), '1250000');
  assert.equal(parseAFN('1,250.50 AFN'), '1250.50');
  assert.equal(parseAFN('؋ ۵۰۰'), '500');
  assert.equal(parseAFN('۱۲٫۵'), '12.5');
  assert.equal(parseAFN('007'), '7');
  assert.equal(parseAFN('-0'), '0');
  assert.equal(parseAFN('-25'), '-25');
});
test('parseAFN rejects unclear input', () => {
  for (const bad of ['', 'abc', '1,25', '12,34,567', '1.2.3', '--5', '5-']) assert.throws(() => parseAFN(bad), TypeError, bad);
});
test('parseAFN reads back formatAFN', () => {
  for (const v of ['0', '999', '1234567', '-2500', '9007199254740993']) {
    assert.equal(parseAFN(formatAFN(v, { digits: 'fa' })), v);
  }
});
