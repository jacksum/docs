import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampWidth, readPreferences, MIN_WIDTH, MAX_WIDTH, DEFAULT_WIDTH } from '../theme/sidebar-preferences.mjs';

test('sidebar width stays within usable bounds', () => {
  assert.equal(clampWidth(0), MIN_WIDTH);
  assert.equal(clampWidth(900), MAX_WIDTH);
  assert.equal(clampWidth(NaN), DEFAULT_WIDTH);
  assert.equal(clampWidth(400), 400);
});

test('sidebar preferences tolerate missing or malformed storage', () => {
  for (const value of [null, '{}', 'null', 'broken']) {
    assert.deepEqual(readPreferences(value), { width: DEFAULT_WIDTH, collapsed: false });
  }
  assert.deepEqual(readPreferences('{"width":400,"collapsed":true}'), { width:400, collapsed:true });
  assert.deepEqual(readPreferences('{"width":"bad","collapsed":"true"}'), { width:DEFAULT_WIDTH, collapsed:false });
});
