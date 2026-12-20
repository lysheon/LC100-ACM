import { spawnSync } from 'node:child_process';
import { cppCoreSource } from '../../judge/languages/cpp/index.js';
import { starterCode } from '../../judge/engine/templates.js';
import { useProjectToolchains } from '../../judge/runners/local.js';
useProjectToolchains();
if (process.platform === 'win32') process.env.PYTHONIOENCODING = 'utf-8';
const python =
  process.platform === 'win32' && spawnSync('python', ['--version']).status === 0 ? 'python' : 'python3';
const TIMEOUT_MS = 10000;
export const hasGxx = (() => {
  const r = spawnSync('g++', ['--version'], { encoding: 'utf8' });
  return !r.error && r.status === 0;
})();

// 仅语法检查（模板用，快）
function cppSyntaxCheck(source) {
  const r = spawnSync('g++', ['-std=c++17', '-fsyntax-only', '-x', 'c++', '-'], {
    input: source,
    encoding: 'utf8',
    timeout: TIMEOUT_MS,
  });
  if (r.error) return r.error.message;
  if (r.status !== 0) return (r.stderr || '语法错误').slice(0, 800);
  return null;
}

export function checkTemplateSyntax(p, fail) {
  for (const mode of ['core', 'acm']) {
    try {
      new Function(starterCode(p, mode, 'javascript'));
    } catch (e) {
      fail(p, `模板 templates.${mode}.javascript 语法错误: ${e.message}`);
    }
    const r = spawnSync(
      python,
      ['-c', `compile(${JSON.stringify(starterCode(p, mode, 'python'))}, '<t>', 'exec')`],
      {
        encoding: 'utf8',
        timeout: TIMEOUT_MS,
      },
    );
    if (r.status !== 0) fail(p, `模板 templates.${mode}.python 语法错误: ${(r.stderr || '').slice(0, 300)}`);
    if (hasGxx) {
      // core 模板需拼上判题 preamble 才有 ListNode/TreeNode 等定义；ACM 模板是完整程序
      // 只有测试夹具补齐签名依赖，实际判题不添加任何头文件。
      const code = starterCode(p, mode, 'cpp');
      const source =
        mode === 'core'
          ? cppCoreSource(p, '#include <vector>\n#include <string>\nusing namespace std;\n' + code)
          : code;
      const syntaxError = cppSyntaxCheck(source);
      if (syntaxError) fail(p, `模板 templates.${mode}.cpp 语法错误: ${syntaxError}`);
    }
  }
}
