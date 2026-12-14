// 在发布目录直接测试隔离判题服务，不创建网站账号，也不写入刷题记录。
import assert from 'node:assert/strict';
import { loadProblem } from '../problems/index.js';
import { nativeJob } from '../js/core/native.js';
import { judgeInSandbox } from './sandbox-client.js';

async function submit(job) {
  const result = await judgeInSandbox(job, AbortSignal.timeout(120000));
  assert.ok(!result.environmentError, result.environmentError);
  return result;
}

for (const [lang, source] of Object.entries({
  javascript: "import { readFileSync } from 'node:fs'; console.log(readFileSync(0, 'utf8').trim());",
  typescript: "const fs = require('fs'); const data: string = fs.readFileSync(0, 'utf8'); console.log(data.trim());",
  swift: 'print(readLine()!)',
})) {
  const inputs = ['17\n', '29\n'];
  const batch = await submit({ lang, source, inputs, ...(lang === 'swift' ? {} : { nodeStdio: true }) });
  assert.ok(batch.runs?.every(r => r.ok), JSON.stringify(batch));
  assert.deepEqual(batch.runs.map(r => r.stdout.trim()), ['17', '29']);
  console.log(lang, 'ACM stdin OK');
}

// Windows 开发机通常没有 Swift 工具链，用真实沙箱检查模块作用域和树的序列化。
const tree = await loadProblem(226);
const body = `class Solution {
    func invertTree(_ root: TreeNode?) -> TreeNode? {
        _ = Date()
        guard let p = root else { return nil }
        let left = p.left
        p.left = invertTree(p.right)
        p.right = invertTree(left)
        return p
    }
}`;
const lang = 'swift';
const missing = await nativeJob(lang, tree, body);
const error = await submit({ lang, source: missing.source, inputs: missing.inputs });
assert.match(error.compileError || '', /Date/);
const { source, inputs, parse } = await nativeJob(lang, tree, 'import Foundation\n' + body);
const batch = await submit({ lang, source, inputs });
assert.ok(batch.runs?.[0]?.ok, JSON.stringify(batch));
assert.deepEqual(parse(batch.runs[0]).results.map(r => r.got), tree.tests.map(t => t.expected));
console.log('Swift explicit Foundation and tree cases OK');
