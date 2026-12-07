import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const lock = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));

for (const [parent, linuxPackage] of [
  ['@rspack/binding', '@rspack/binding-linux-x64-gnu'],
  ['typescript', '@typescript/typescript-linux-x64'],
]) {
  test(`lockfile includes every ${parent} native platform package, including the Linux CI runner`, () => {
    const binding = lock.packages[`node_modules/${parent}`];
    assert.ok(binding?.optionalDependencies, `Missing ${parent} dependency metadata`);
    assert.ok(binding.optionalDependencies[linuxPackage], 'Missing Linux CI platform declaration');
    for (const [name, version] of Object.entries(binding.optionalDependencies)) {
      const entry = lock.packages[`node_modules/${name}`];
      assert.ok(entry, `Missing platform dependency in lockfile: ${name}. Regenerate the lockfile without an existing node_modules directory.`);
      assert.equal(entry.version, version, `Native package version does not match ${parent}: ${name}`);
      assert.equal(entry.optional, true, `${name} must remain optional on other platforms`);
      assert.ok(entry.integrity, `Missing integrity checksum: ${name}`);
    }
  });
}
