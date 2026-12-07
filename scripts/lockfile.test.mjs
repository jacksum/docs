import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const lock = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));

test('lockfile includes every Rspack native platform package, including the Linux CI runner', () => {
  const binding = lock.packages['node_modules/@rspack/binding'];
  assert.ok(binding?.optionalDependencies, 'Missing Rspack binding dependency metadata');
  assert.ok(binding.optionalDependencies['@rspack/binding-linux-x64-gnu'], 'Missing Linux CI platform declaration');
  for (const [name, version] of Object.entries(binding.optionalDependencies)) {
    const entry = lock.packages[`node_modules/${name}`];
    assert.ok(entry, `Missing platform dependency in lockfile: ${name}. Regenerate the lockfile without an existing node_modules directory.`);
    assert.equal(entry.version, version, `Native binding version does not match Rspack: ${name}`);
    assert.equal(entry.optional, true, `${name} must remain optional on other platforms`);
    assert.ok(entry.integrity, `Missing integrity checksum: ${name}`);
  }
});
