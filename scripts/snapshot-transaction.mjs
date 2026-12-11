import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';

// Stage every file before touching the snapshot. Restore old files if installation fails.
export async function commitSnapshot(root, files, { renameFile = rename, validate = async () => {} } = {}) {
  const lock = resolve(root, '.sync-lock');
  await mkdir(lock).catch((error) => {
    if (error.code === 'EEXIST') throw new Error(`Snapshot sync is locked: ${lock}. Check for a running or interrupted sync.`);
    throw error;
  });
  let staging;
  let preserveBackup = false;
  const installed = [];
  try {
    await validate();
    staging = await mkdtemp(join(root, '.sync-stage-'));
    const entries = [];
    for (const [name, content] of files) {
      if (!name || name.includes('..') || /^[\\/]|^[a-z]:/i.test(name)) throw new Error(`Invalid snapshot path: ${name}`);
      const target = resolve(root, name);
      const staged = resolve(staging, 'new', name);
      const backup = resolve(staging, 'old', name);
      await mkdir(dirname(staged), { recursive: true });
      await writeFile(staged, content);
      entries.push({ target, staged, backup, backedUp: false, written: false });
    }
    for (const entry of entries) {
      await mkdir(dirname(entry.target), { recursive: true });
      await mkdir(dirname(entry.backup), { recursive: true });
      installed.push(entry);
      try {
        await renameFile(entry.target, entry.backup);
        entry.backedUp = true;
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      await renameFile(entry.staged, entry.target);
      entry.written = true;
    }
  } catch (error) {
    const rollbackErrors = [];
    for (const entry of installed.reverse()) {
      try {
        if (entry.written) await rm(entry.target, { force: true });
        if (entry.backedUp) await renameFile(entry.backup, entry.target);
      } catch (rollbackError) { rollbackErrors.push(rollbackError); }
    }
    if (rollbackErrors.length) {
      preserveBackup = true;
      throw new AggregateError([error, ...rollbackErrors], `Snapshot rollback failed; backups retained at ${staging}`);
    }
    throw error;
  } finally {
    if (staging && !preserveBackup) await rm(staging, { recursive: true, force: true });
    if (!preserveBackup) await rm(lock, { recursive: true, force: true });
  }
}
