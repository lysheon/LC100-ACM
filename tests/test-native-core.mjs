// 可按本机已安装的工具链选择语言，例如 node tests/test-native-core.mjs java go
import assert from 'node:assert/strict';
import { loadProblem } from '../problems/index.js';
import { rankedProblemIds, codeTopExtraIds } from '../problems/collections/index.js';
import { starterCode } from '../judge/engine/templates.js';
import { nativeJob } from '../judge/engine/native.js';
import { CPP_SENTINEL } from '../judge/languages/cpp/index.js';
import { useProjectToolchains, judgeLocally, validSubmission } from '../judge/runners/local.js';

useProjectToolchains();
const ids = process.argv.includes('--extra') ? codeTopExtraIds : rankedProblemIds;
const langs = process.argv.slice(2).filter(arg => arg !== '--extra');
for (const lang of langs.length ? langs : ['c', 'java', 'go', 'rust', 'swift']) {
  let total = 0;
  for (const id of ids) {
    const problem = await loadProblem(id);
    // 仅为签名中用到的类型模拟手动导入，判题器不应注入这些依赖。
    const template = starterCode(problem, 'core', lang);
    const imports = {
      c: /\bbool\b/.test(template) ? '#include <stdbool.h>\n' : '',
      java: template.includes('List<') ? 'import java.util.List;\n' : '',
      rust: template.includes('Rc<') ? 'use std::{rc::Rc, cell::RefCell};\n' : '',
    };
    const code = (imports[lang] || '') + template;
    const { source, inputs, parse } = await nativeJob(lang, problem, code);
    assert.ok(validSubmission({ lang, source, inputs }), lang + ' #' + id);
    const batch = await judgeLocally({ lang, source, inputs }, AbortSignal.timeout(120000));
    const run = batch.runs?.[0];
    assert.ok(run?.ok, lang + ' #' + id + ' ' + JSON.stringify(batch));
    const count = run.stdout.split('\n').filter(line => line.startsWith(CPP_SENTINEL)).length;
    assert.equal(count, problem.tests.length, lang + ' #' + id + ' ' + run.stdout.slice(0, 300));
    const { results } = parse(run);
    for (const r of results) {
      // 最近公共祖先的空模板按预期不满足“返回输入树中的节点”约束。
      if (id === 236) assert.match(r.error, /输入树中的节点/);
      else assert.ok(r.ok, lang + ' #' + id + ' ' + r.error);
      total++;
    }
  }
  console.log(lang, ids.size, '道题的核心模板编译运行通过，共', total, '个用例');
}
