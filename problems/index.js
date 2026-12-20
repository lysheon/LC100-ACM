import { problemLoaders, editorialLoaders } from './generated/index.js';
export { problems, allTags } from './generated/index.js';

async function load(loaders, id) {
  const loader = loaders.get(Number(id));
  if (!loader) throw new Error('题目不存在: ' + id);
  return (await loader()).default;
}

export const loadProblem = id => load(problemLoaders, id);
export const loadEditorial = id => load(editorialLoaders, id);

export async function loadPySolutions(id) {
  return (await loadEditorial(id)).pySolutions;
}
