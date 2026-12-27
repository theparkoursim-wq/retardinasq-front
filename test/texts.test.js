import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGUAGES } from '../src/i18n.js';
import { findAnswer } from '../src/answers.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const page = read('index.html');
const code = read('src/main.js');

test('every text that is used exists in every language', () => {
  const used = new Set();
  for (const [, key] of page.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) used.add(key);
  for (const [, list] of page.matchAll(/data-i18n-attr="([^"]+)"/g)) list.split(';').forEach((p) => used.add(p.split(':')[1].trim()));
  for (const [, key] of code.matchAll(/\bt\('([^']+)'/g)) used.add(key);
  for (const [, id] of code.matchAll(/\{ id: '(\w+)', lat/g)) ['location', 'title', 'desc'].forEach((f) => used.add(`pin.${id}.${f}`));
  assert.ok(used.size > 90);
  for (const { code: lang, dict } of LANGUAGES) for (const key of used) assert.ok(dict[key], `${lang}: ${key}`);
});

test('the languages have the same texts', () => {
  const [es, , en] = LANGUAGES.map((l) => Object.keys(l.dict).sort());
  assert.deepEqual(es, en);
});

test('questions find their answer', () => {
  for (const [question, answer] of [
    ['¿Cuánto calor aguantan?', 'heat'], ['how much heat can they take?', 'heat'],
    ['¿Sobreviven a la radiación?', 'radiation'], ['Can they live in space?', 'space'],
    ['¿Qué es la Dsup?', 'dsup'], ['¿Y congelados?', 'cold'], ['how long without water', 'tun'],
    ['¿Quiénes son ustedes?', 'who'], ['¿Cuántas especies hay?', 'species'],
  ]) assert.equal(findAnswer(question), `chat.a.${answer}`, question);
  assert.equal(findAnswer('precio del dólar'), 'chat.none');
});

test('nothing points to a private computer', () => {
  assert.doesNotMatch(page + code, /localhost|127\.0\.0\.1|picsum/);
});
