import { projects } from '../projects/registry.mjs';
import { verify as verifyOmp } from './adapters/omp.mjs';
import { verify as verifyRelease } from './adapters/release.mjs';

const adapters = { 'omp-website': verifyOmp, release: verifyRelease };
const selected = process.argv[2] ? projects.filter(({ id }) => id === process.argv[2]) : projects;
if (!selected.length) throw new Error(`Unknown project: ${process.argv[2]}`);
for (const project of selected) {
  const verify = adapters[project.sourceType];
  if (!verify) throw new Error(`Unsupported source adapter: ${project.sourceType}`);
  await verify(project);
}
