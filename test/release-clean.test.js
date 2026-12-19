import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const script = new URL('../scripts/release-clean.mjs', import.meta.url).pathname;
const repo = new URL('..', import.meta.url).pathname;

test('release-clean removes only its temporary release-check clone', () => {
  const keep = join(tmpdir(), `release-clean-sentinel-${process.pid}`);
  writeFileSync(keep, 'preserve');
  const result = spawnSync(process.execPath, [script], { cwd: repo, encoding: 'utf8' });
  try {
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(keep, 'utf8'), 'preserve');
  } finally {
    rmSync(keep, { force: true });
  }
});

test('release-clean refuses to run outside a valid project checkout', () => {
  const outside = mkdtempSync(join(tmpdir(), 'release-clean-outside-'));
  const sentinel = join(outside, 'keep.txt');
  writeFileSync(sentinel, 'keep');
  try {
    const result = spawnSync(process.execPath, [script], { cwd: outside, encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.equal(readFileSync(sentinel, 'utf8'), 'keep');
  } finally {
    rmSync(outside, { recursive: true, force: true });
  }
});

test('release-clean checks that the temp path remains the created directory before removal', () => {
  const source = readFileSync(script, 'utf8');
  assert.match(source, /const ownedCheckout = realpathSync\(checkout\)/);
  assert.match(source, /currentRealPath !== ownedCheckout/);
  assert.match(source, /current\.isSymbolicLink\(\)/);
  assert.match(source, /Refusing to clean checkout outside the temporary root/);
  assert.match(source, /Refusing to clean replaced checkout path/);
});
