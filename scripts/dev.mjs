import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { projects } from '../projects/registry.mjs';
import { prepareSite } from './prepare-site.mjs';
import { projectRoot, repoRoot } from './projects.mjs';

prepareSite();
let timer;
const watchers = [...projects.map(({ id }) => resolve(projectRoot(id), 'docs')), resolve(repoRoot, 'site/public')]
  .map((directory) => watch(directory, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { prepareSite(); } catch (error) { console.error(error); }
    }, 100);
  }));
const child = spawn(process.execPath, [resolve(repoRoot, 'node_modules/@rspress/core/bin/rspress.js'), 'dev', '--host', '127.0.0.1', ...process.argv.slice(2)], { cwd: repoRoot, stdio: 'inherit' });
function close() {
  clearTimeout(timer);
  watchers.forEach((watcher) => watcher.close());
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { close(); child.kill(signal); });
child.on('error', (error) => { console.error(error); close(); process.exitCode = 1; });
child.on('exit', (code) => { close(); process.exitCode = code ?? 1; });
