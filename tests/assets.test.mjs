import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JOURNAL_FIELDS, NAV_ITEMS, MOODS, PRAYER_ASSETS } from '../src/lib/constants.ts';

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

test('literal and dynamic UI image paths exist after asset cleanup', () => {
  const source = walk('src').filter((file) => /\.(tsx?|css)$/.test(file))
    .map((file) => readFileSync(file, 'utf8')).join('\n');
  const literal = [...source.matchAll(/\/pixel\/([\w./-]+\.(?:png|webp|svg))/g)].map((m) => m[1]);
  const fixedNames = [...source.matchAll(/<PixelAsset\s+name="([\w-]+)"/g)].map((m) => m[1]);
  const dynamic = [
    ...[...fixedNames, ...NAV_ITEMS.map((item) => item.name.toLowerCase()), 'book', 'journal', 'moon', 'sprout']
      .map((name) => `v15/${name}.png`),
    ...MOODS.map((_, index) => `v15/mood-${index}.png`),
    ...PRAYER_ASSETS.map((name) => `v16/${name}.webp`),
    ...JOURNAL_FIELDS.map((field) => field.asset),
  ];
  for (const path of new Set([...literal, ...dynamic])) {
    assert.ok(existsSync(join('public/pixel', path)), `Missing asset: ${path}`);
  }
});
