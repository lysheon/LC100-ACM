// node scripts/validate.mjs [题号...]。默认逐题运行 Python、JavaScript 和 C++ 双模式参考答案。
import { problems, allTags, loadProblem } from '../problems/index.js';
import { checkSchema, checkProblemManifest } from './validation/schema.mjs';
import { checkTemplateSyntax, hasGxx } from './validation/templates.mjs';
import { withLocalJudge } from './validation/reference.mjs';

const failures = [];
function fail(p, message) {
  failures.push('LC ' + p.id + ' ' + message);
}
const requested = new Set(
  process.argv.slice(2).map(arg => {
    const id = Number(arg.match(/(?:^|[\\/])p?(\d+)(?:-|$)/)?.[1]);
    if (!problems.some(p => p.id === id)) throw new Error('没有找到题目 ' + arg);
    return id;
  }),
);
const entries = await Promise.all(
  problems.map(async ({ id, slug }) => ({ file: slug, problem: await loadProblem(id) })),
);
checkProblemManifest(entries, problems, allTags);
const selected = entries.filter(({ problem }) => !requested.size || requested.has(problem.id));
if (!hasGxx) console.warn('缺少 g++，跳过 C++ 编译和运行');
let completed = 0;
await withLocalJudge(async judge => {
  async function verify({ problem: p }) {
    checkSchema(p, fail);
    checkTemplateSyntax(p, fail);
    for (const lang of hasGxx ? ['javascript', 'python', 'cpp'] : ['javascript', 'python']) {
      for (const mode of ['core', 'acm']) {
        const answer = await judge({ lang, mode, problem: p, code: p.solutions[mode][lang] });
        if (answer.status !== 'pass')
          fail(
            p,
            mode + '/' + lang + ' ' + (answer.error || JSON.stringify(answer.cases.find(c => !c.pass))),
          );
      }
    }
    console.log(++completed + '/' + selected.length, 'LC', p.id, p.title);
  }
  // 与本地服务相同，同时最多运行两个编译任务。
  const queue = selected.values();
  async function worker() {
    for (const item of queue) await verify(item);
  }
  await Promise.all([worker(), worker()]);
});
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else console.log('参考答案校验通过，共', completed, '题');
