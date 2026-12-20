// 在发布目录直接测试隔离判题服务，不创建网站账号，也不写入刷题记录。
import assert from 'node:assert/strict';
import { loadProblem } from '../problems/index.js';
import { nativeJob } from '../judge/engine/native.js';
import { judgeInSandbox } from '../judge/sandbox/client.js';

async function submit(job) {
  const result = await judgeInSandbox(job, AbortSignal.timeout(120000));
  assert.ok(!result.environmentError, result.environmentError);
  return result;
}

for (const [lang, source] of Object.entries({
  javascript: "import { readFileSync } from 'node:fs'; console.log(readFileSync(0, 'utf8').trim());",
  typescript:
    "const fs = require('fs'); const data: string = fs.readFileSync(0, 'utf8'); console.log(data.trim());",
  swift: 'print(readLine()!)',
})) {
  const inputs = ['17\n', '29\n'];
  const batch = await submit({ lang, source, inputs, ...(lang === 'swift' ? {} : { nodeStdio: true }) });
  assert.ok(
    batch.runs?.every(r => r.ok),
    JSON.stringify(batch),
  );
  assert.deepEqual(
    batch.runs.map(r => r.stdout.trim()),
    ['17', '29'],
  );
  console.log(lang, 'ACM stdin OK');
}

// 验证 Swift 的标准输入、整组用例及 32 位整数边界。
const sqrt = await loadProblem(69);
const sqrtBatch = await submit({
  lang: 'swift',
  source: `let x = Int(readLine()!)!
var l = 1, r = x
while l <= r {
    let m = l + (r - l) / 2
    if m <= x / m { l = m + 1 } else { r = m - 1 }
}
print(r)`,
  inputs: sqrt.acmTests.map(t => t.input),
});
assert.ok(
  sqrtBatch.runs?.every(r => r.ok),
  JSON.stringify(sqrtBatch),
);
assert.deepEqual(
  sqrtBatch.runs.map(r => r.stdout.trim()),
  sqrt.acmTests.map(t => t.output.trim()),
);
console.log('Swift 69 ACM OK');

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
assert.deepEqual(
  parse(batch.runs[0]).results.map(r => r.got),
  tree.tests.map(t => t.expected),
);
console.log('Swift explicit Foundation and tree cases OK');

// 覆盖原地重排、跨实例编解码和队列设计题，使用与浏览器一致的 Swift 驱动。
for (const [id, code] of [
  [
    143,
    `class Solution {
    func reorderList(_ head: ListNode?) {
        var nodes: [ListNode] = [], p = head
        while let node = p {
            nodes.append(node)
            p = node.next
        }
        var i = 0, j = nodes.count - 1
        while i < j {
            nodes[i].next = nodes[j]
            i += 1
            if i == j { break }
            nodes[j].next = nodes[i]
            j -= 1
        }
        nodes[i].next = nil
    }
}`,
  ],
  [
    232,
    `class MyQueue {
    var a: [Int] = [], b: [Int] = []
    func push(_ x: Int) { a.append(x) }
    func peek() -> Int {
        if b.isEmpty { while let x = a.popLast() { b.append(x) } }
        return b.last!
    }
    func pop() -> Int { _ = peek(); return b.removeLast() }
    func empty() -> Bool { a.isEmpty && b.isEmpty }
}`,
  ],
  [
    297,
    `class Codec {
    func serialize(_ root: TreeNode?) -> String {
        guard let p = root else { return "#" }
        return String(p.val) + " " + serialize(p.left) + " " + serialize(p.right)
    }
    func deserialize(_ data: String) -> TreeNode? {
        var parts = data.split(separator: " ").makeIterator()
        func read() -> TreeNode? {
            guard let token = parts.next(), let value = Int(token) else { return nil }
            let node = TreeNode(value)
            node.left = read()
            node.right = read()
            return node
        }
        return read()
    }
}`,
  ],
]) {
  const problem = await loadProblem(id);
  const job = await nativeJob(lang, problem, code);
  const result = await submit({ lang, source: job.source, inputs: job.inputs });
  assert.ok(result.runs?.[0]?.ok, JSON.stringify(result));
  assert.deepEqual(
    job.parse(result.runs[0]).results.map(r => r.got),
    problem.tests.map(t => t.expected),
  );
  console.log('Swift', id, 'OK');
}
