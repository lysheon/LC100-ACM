import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadProblem, loadPySolutions } from '../problems/index.js';
import { rankedProblemIds } from '../problems/collections/index.js';
import { starterCode } from '../judge/engine/templates.js';

const cli = fileURLToPath(new URL('../backend/src/server.js', import.meta.url));
const data = await mkdtemp(join(tmpdir(), 'lc100-judge-test-'));
const server = spawn(process.execPath, [cli, '0'], {
  stdio: ['ignore', 'pipe', 'inherit'],
  env: { ...process.env, LC100_DATA_DIR: data },
});
const closed = once(server, 'exit');
const httpFetch = globalThis.fetch;
try {
  const [banner] = await Promise.race([once(server.stdout, 'data'), closed]);
  const base = String(banner).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base, '本地服务启动失败');
  globalThis.location = new URL(base);
  let submissions = 0;
  globalThis.fetch = (path, init) => {
    assert.equal(path, '/api/judge', '本地模式只能使用同源判题接口');
    submissions++;
    return httpFetch(new URL(path, base), init);
  };

  const { judge, runCustom, caseInput } = await import('../judge/engine/index.js');
  const problem = await loadProblem(136);
  const twoSum = await loadProblem(1);
  const simple = {
    problem: twoSum,
    lang: 'python',
    mode: 'core',
    code: 'def twoSum(nums, target): return [1, 0]',
  };
  const reversed = await runCustom({ ...simple, input: '[[2, 7, 11, 15], 9]' });
  assert.equal(reversed.pass, true, '自测与正式判题都接受合法的逆序答案');
  assert.deepEqual(JSON.parse(reversed.expected), [0, 1]);
  const free = await runCustom({ ...simple, input: '[[101, 117], 218]' });
  assert.equal(free.pass, undefined);
  assert.equal(free.expected, undefined);
  const hidden = await runCustom({
    ...simple,
    exam: true,
    input: caseInput(twoSum, 'core', twoSum.tests[1]),
  });
  assert.equal(hidden.expected, undefined);
  const group = {
    problem: await loadProblem(49),
    lang: 'python',
    mode: 'core',
    code: 'def groupAnagrams(strs): return []',
  };
  const first = (await judge(group)).cases[0];
  const retry = await runCustom({ ...group, input: first.input });
  assert.equal(retry.pass, false);
  assert.equal(retry.expected, first.expected);
  assert.equal(retry.output, first.got);
  const beforeInvalid = submissions;
  assert.match((await runCustom({ ...group, input: '["eat","tea"]' })).error, /外层/);
  assert.equal(submissions, beforeInvalid);
  const empty = await runCustom({ problem, lang: 'python', mode: 'acm', code: 'pass', input: '' });
  assert.equal(empty.output, '', '空输出不能被替换为界面占位文字');
  const solutions = {
    python: `import sys
ans = 0
for x in list(map(int, sys.stdin.read().split()))[1:]:
    ans ^= x
print(ans)`,
    javascript: `const input = require('node:fs').readFileSync(0, 'utf8');
console.log(input.trim().split(/\\s+/).slice(1).reduce((a, x) => a ^ Number(x), 0));`,
    c: String.raw`#include <stdio.h>
int main(void) {
  int n, x, ans = 0;
  scanf("%d", &n);
  while (n-- > 0 && scanf("%d", &x) == 1) ans ^= x;
  printf("%d", ans); // 故意不换行，回归 ACM 末行判定
  return 0;
}`,
    rust: `use std::io::{self, Read};
fn main() {
  let mut data = String::new();
  io::stdin().read_to_string(&mut data).unwrap();
  let ans = data.split_whitespace().skip(1).fold(0, |a, x| a ^ x.parse::<i32>().unwrap());
  println!("{}", ans);
}`,
    typescript: `import fs from 'node:fs';
const values: number[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
console.log(values.slice(1).reduce((a, b) => a ^ b, 0));`,
    cpp: problem.solutions.acm.cpp,
    java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner input = new Scanner(System.in);
    int n = input.nextInt(), answer = 0;
    for (int i = 0; i < n; i++) answer ^= input.nextInt();
    System.out.println(answer);
  }
}`,
    go: `package main
import "fmt"
func main() {
  var n, value, answer int
  fmt.Scan(&n)
  for i := 0; i < n; i++ {
    fmt.Scan(&value)
    answer ^= value
  }
  fmt.Println(answer)
}`,
  };
  const coreSolutions = {
    python: problem.solutions.core.python,
    javascript: problem.solutions.core.javascript,
    cpp: problem.solutions.core.cpp,
    typescript: 'function singleNumber(nums: number[]): number { return nums.reduce((a, b) => a ^ b, 0); }',
    c: 'int singleNumber(int *nums, int n) { int ans = 0; while (n) ans ^= nums[--n]; return ans; }',
    rust: 'impl Solution { pub fn single_number(nums: Vec<i32>) -> i32 { nums.into_iter().fold(0, |a,x| a^x) } }',
    java: 'class Solution { public int singleNumber(int[] nums) { int ans = 0; for (int n : nums) ans ^= n; return ans; } }',
    go: 'func singleNumber(nums []int) int { ans := 0; for _, n := range nums { ans ^= n }; return ans }',
  };
  if (spawnSync('swiftc', ['--version'], { windowsHide: true }).status === 0) {
    solutions.swift =
      'let _ = readLine()\\nprint(readLine()!.split(separator: " ").map { Int($0)! }.reduce(0, ^))';
    coreSolutions.swift = 'class Solution { func singleNumber(_ nums: [Int]) -> Int { nums.reduce(0, ^) } }';
  }
  for (const [lang, code] of Object.entries(solutions)) {
    const before = submissions;
    const result = await judge({ problem, code, lang, mode: 'acm' });
    assert.equal(result.status, 'pass', lang + ': ' + JSON.stringify(result));
    assert.equal(result.cases.length, problem.acmTests.length);
    assert.equal(submissions - before, 1, '整组 ACM 用例只提交一次');
  }

  for (const [lang, code] of Object.entries(coreSolutions)) {
    const before = submissions;
    const result = await judge({ problem, code, lang, mode: 'core' });
    assert.equal(result.status, 'pass', lang + ': ' + JSON.stringify(result));
    assert.equal(result.cases.length, problem.tests.length);
    assert.equal(submissions - before, 1, '整组核心用例只提交一次');
    const custom = await runCustom({ problem, code, lang, mode: 'core', input: '[[3,9,3]]' });
    assert.equal(custom.output, '9', lang + ': ' + JSON.stringify(custom));
  }
  // 核心模式提供常用依赖。保留显式导入的旧答案也必须能直接运行。
  const provided = {
    python: [
      'from collections import Counter',
      'def singleNumber(nums: List[int]):\n    return min(Counter(nums), key=Counter(nums).get)',
    ],
    cpp: [
      '#include <vector>',
      'int singleNumber(vector<int>& nums) { int a = 0; for (int v : nums) a ^= v; return a; }',
    ],
    c: [
      '#include <stdlib.h>',
      'int singleNumber(int *nums, int n) { int a = atoi("0"); while(n) a ^= nums[--n]; return a; }',
    ],
    java: [
      'import java.util.HashMap;',
      'class Solution { int singleNumber(int[] a) { HashMap<Integer,Integer> m = new HashMap<>(); int n = 0; for (int v:a) n ^= v; return n; } }',
    ],
  };
  for (const [lang, [header, body]] of Object.entries(provided)) {
    const job = { problem, mode: 'core', lang, code: body };
    const custom = await runCustom({ ...job, input: '[[3,9,3]]' });
    assert.equal(custom.output, '9', lang + ': ' + JSON.stringify(custom));
    for (const code of [body, header + '\n' + body]) {
      const result = await judge({ ...job, code });
      assert.equal(result.status, 'pass', lang + ': ' + JSON.stringify(result));
    }
  }
  const islands = await loadProblem(200);
  const dfs = islands.solutions.core.cpp.slice(islands.solutions.core.cpp.indexOf('int numIslands('));
  const islandJob = { problem: islands, mode: 'core', lang: 'cpp', code: dfs };
  assert.equal((await judge(islandJob)).status, 'pass');
  assert.equal((await runCustom({ ...islandJob, input: JSON.stringify(islands.tests[0].args) })).output, '1');

  // ACM 只使用考生提交的代码，移除模板中的导入必须真实报错。
  for (const [lang, code] of Object.entries({
    python: 'print(Counter([1]))',
    cpp: 'int main() { vector<int> a; }',
    c: 'int main(void) { return atoi("0"); }',
    java: 'public class Main { public static void main(String[] a) { new HashMap<>(); } }',
  })) {
    const result = await runCustom({ problem, lang, mode: 'acm', code, input: '1\n1\n' });
    assert.ok(result.error, lang + ' ACM 意外提供了核心模式依赖');
    assert.equal(result.errorLine, 1, JSON.stringify(result));
  }
  for (const lang of Object.keys(solutions)) {
    const code = starterCode(problem, 'acm', lang);
    const result = await runCustom({ problem, lang, mode: 'acm', code, input: '' });
    assert.equal(result.error, undefined, lang + ' ACM 空模板 ' + JSON.stringify(result));
    assert.equal(result.output, '');
  }

  const missing = {
    go: [
      'import "fmt"',
      'func singleNumber(nums []int) int { _ = fmt.Sprint(nums); a := 0; for _, v := range nums { a ^= v }; return a }',
    ],
    rust: [
      'use std::collections::HashSet;',
      'impl Solution { pub fn single_number(nums: Vec<i32>) -> i32 { let _ = HashSet::<i32>::new(); nums.into_iter().fold(0, |a,b| a^b) } }',
    ],
    javascript: [
      "import fs from 'node:fs';",
      'function singleNumber(nums) { void fs.readFileSync; return nums.reduce((a,b)=>a^b,0) }',
    ],
    typescript: [
      "import * as fs from 'fs';",
      'function singleNumber(nums: number[]) { void fs.readFileSync; return nums.reduce((a,b)=>a^b,0) }',
    ],
  };
  if (coreSolutions.swift)
    missing.swift = [
      'import Foundation',
      'class Solution { func singleNumber(_ nums: [Int]) -> Int { _ = Date(); return nums.reduce(0, ^) } }',
    ];
  for (const [lang, [header, body]] of Object.entries(missing)) {
    const job = { problem, mode: 'core', lang };
    const failed = await judge({ ...job, code: '\n' + body });
    assert.ok(['fail', 'compileError'].includes(failed.status), lang + ': ' + JSON.stringify(failed));
    assert.equal(failed.errorLine, 2, lang + ': ' + JSON.stringify(failed));
    const custom = await runCustom({ ...job, input: '[[3,9,3]]', code: '\n' + body });
    assert.equal(custom.errorLine, failed.errorLine, lang + ': ' + JSON.stringify(custom));
    const ok = await judge({ ...job, code: header + '\n' + body });
    assert.equal(ok.status, 'pass', lang + ': ' + JSON.stringify(ok));
  }
  for (const lang of ['javascript', 'typescript']) {
    const acm = { lang, problem, mode: 'acm' };
    const code = 'console.log(input.trim().split(/\\s+/).slice(1).reduce((a, x) => a ^ Number(x), 0));';
    const old = { ...acm, code, nodeStdio: false };
    assert.equal((await judge(old)).status, 'pass');
    assert.equal((await runCustom({ ...old, input: '3\n1 2 2' })).output.trim(), '1');
    const failed = await judge({ ...acm, code });
    assert.equal(failed.errorLine, 1, lang + ': ' + JSON.stringify(failed));
    const absent = await runCustom({
      ...acm,
      input: 'abc',
      code: "\nconsole.log(fs.readFileSync(0, 'utf8'));",
    });
    assert.equal(absent.errorLine, 2, JSON.stringify(absent));
    const header =
      lang === 'javascript'
        ? "import {createInterface} from 'node:readline';"
        : "const {createInterface} = require('readline');";
    const example = await runCustom({
      ...acm,
      input: 'abc\nxyz\n',
      code:
        header +
        "\ncreateInterface({input:process.stdin}).on('line', line => console.log(line.toUpperCase()));",
    });
    assert.equal(example.output.trim(), 'ABC\nXYZ', JSON.stringify(example));
  }
  const shared = await loadProblem(226);
  const treeCode =
    'impl Solution { pub fn invert_tree(root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<TreeNode>>> { root } }';
  const rustTree = { problem: shared, lang: 'rust', mode: 'core', input: '[[1]]' };
  assert.match((await runCustom({ ...rustTree, code: treeCode })).error, /Rc|RefCell/);
  assert.equal(
    (await runCustom({ ...rustTree, code: 'use std::{cell::RefCell,rc::Rc};\n' + treeCode })).output,
    '[1]',
  );
  assert.match(
    (
      await runCustom({
        problem,
        mode: 'core',
        lang: 'go',
        input: '[[1]]',
        code: 'func singleNumber(a []int) int { _ = lcFmt.Sprint(a); return 1 }',
      })
    ).error,
    /lcFmt/,
  );
  const runtime = await judge({
    problem,
    lang: 'typescript',
    mode: 'core',
    code: 'type Num = number;\nfunction singleNumber(nums: Num[]): Num {\n  throw new Error("oops");\n}',
  });
  assert.equal(runtime.status, 'fail');
  assert.equal(runtime.errorLine, 3, JSON.stringify(runtime.cases[0]));
  for (const lang of ['c', 'rust', 'typescript', 'javascript']) {
    const extra = await runCustom({ problem, code: solutions[lang], lang, mode: 'acm', input: '3\n5 7 5\n' });
    assert.equal(extra.output.trim(), '7');
  }
  for (const [lang, code] of Object.entries({
    c: 'int main(void) {\n int n = ;\n}',
    rust: 'fn main() {\n let n = ;\n}',
    typescript: 'function singleNumber(nums: number[]): number {\n return "1";\n}',
  })) {
    const invalid = await judge({ problem, code, lang, mode: lang === 'typescript' ? 'core' : 'acm' });
    assert.equal(invalid.status, 'compileError', lang);
    assert.equal(invalid.errorLine, 2, JSON.stringify(invalid));
  }
  const invalidCore = {
    c: 'int singleNumber(int* nums, int n) {\n return missing;\n}',
    cpp: 'int singleNumber(vector<int>& nums) {\n return missing;\n}',
    python: 'def singleNumber(nums):\n    return missing',
    java: 'class Solution {\n int singleNumber(int[] nums) { return missing; }\n}',
    go: 'func singleNumber(nums []int) int {\n return missing\n}',
    rust: 'impl Solution { pub fn single_number(nums: Vec<i32>) -> i32 {\n missing\n} }',
  };
  if (coreSolutions.swift)
    invalidCore.swift = 'class Solution { func singleNumber(_ nums: [Int]) -> Int {\n return missing\n} }';
  for (const [lang, code] of Object.entries(invalidCore)) {
    const invalid = await judge({ problem, code, lang, mode: 'core' });
    assert.equal(invalid.status, lang === 'python' ? 'fail' : 'compileError', lang);
    assert.equal(invalid.errorLine, 2, JSON.stringify(invalid));
    const message = invalid.error ?? invalid.cases[0].error;
    assert.ok(message && !message.includes('\uFFFD'), '诊断编码异常 ' + lang);
  }
  const stack = await loadProblem(155);
  for (const [task, mode] of [
    [problem, 'core'],
    [problem, 'acm'],
    [stack, 'core'],
  ]) {
    const job = { problem: task, mode, lang: 'python', code: '# start\nif :\n' };
    const sample = mode === 'core' ? task.tests[0] : task.acmTests[0];
    const custom = await runCustom({ ...job, input: caseInput(task, mode, sample) });
    assert.equal(custom.errorLine, 2, JSON.stringify(custom));
    assert.equal((await judge(job)).errorLine, 2);
  }
  const design = await judge({
    problem: stack,
    mode: 'core',
    lang: 'typescript',
    code: `class MinStack {
    data: number[] = [];
    push(val: number) { this.data.push(val); }
    pop() { this.data.pop(); }
    top() { return this.data.at(-1); }
    getMin() { return Math.min(...this.data); }
  }`,
  });
  assert.equal(design.status, 'pass', JSON.stringify(design));
  const stackRun = await runCustom({
    problem: stack,
    mode: 'core',
    lang: 'java',
    input: '[["MinStack","push","getMin"],[[],[5],[]]]',
    code: 'class MinStack { int val; void push(int n){val=n;} void pop(){} int top(){return val;} int getMin(){return val;} }',
  });
  assert.deepEqual(JSON.parse(stackRun.output), [null, null, 5]);
  const designSelf = await runCustom({
    problem: stack,
    lang: 'javascript',
    mode: 'core',
    input: design.cases[0].input,
    code: stack.solutions.core.javascript,
  });
  assert.equal(designSelf.pass, true, '设计题可直接复测判题结果中展示的输入');
  assert.match(
    (
      await runCustom({
        problem: stack,
        mode: 'core',
        lang: 'cpp',
        input: '[["MinStack","oops"],[[],[]]]',
        code: '',
      })
    ).error,
    /操作无效/,
  );
  const copy = await judge({
    problem: await loadProblem(138),
    mode: 'core',
    lang: 'go',
    code: 'func copyRandomList(head *Node) *Node { return head }',
  });
  assert.equal(copy.status, 'fail');
  assert.match(copy.cases[0].error, /深拷贝/);
  const tree = await judge({
    problem: await loadProblem(236),
    mode: 'core',
    lang: 'java',
    code: 'class Solution { TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) { return new TreeNode(root.val); } }',
  });
  assert.equal(tree.status, 'fail');
  assert.match(tree.cases[0].error, /输入.*节点/);
  const cycle = await runCustom({
    problem: await loadProblem(142),
    mode: 'core',
    lang: 'c',
    input: '[[4,8,4],2]',
    code: 'ListNode *detectCycle(ListNode *head) { return head->next->next->next; }',
  });
  assert.equal(cycle.output, '2');
  if (coreSolutions.swift) {
    const invert = await judge({
      problem: await loadProblem(226),
      lang: 'swift',
      mode: 'core',
      code: `class Solution {
      func invertTree(_ root: TreeNode?) -> TreeNode? {
        if let p = root {
          let left = p.left
          p.left = invertTree(p.right)
          p.right = invertTree(left)
        }
        return root
      }
    }`,
    });
    assert.equal(invert.status, 'pass', JSON.stringify(invert));
  }
  const mutate = await runCustom({
    problem: await loadProblem(283),
    mode: 'core',
    lang: 'rust',
    input: '[[0,2,0,1]]',
    code: 'impl Solution { pub fn move_zeroes(a: &mut Vec<i32>) { a.sort_by_key(|x| *x == 0); } }',
  });
  assert.deepEqual(JSON.parse(mutate.output), [2, 1, 0, 0]);
  const custom = await runCustom({
    problem,
    lang: 'go',
    mode: 'acm',
    code: solutions.go,
    input: '3\n5 7 5\n',
  });
  assert.equal(custom.output.trim(), '7');

  const wa = await judge({ problem, code: 'int main() {}', lang: 'cpp', mode: 'acm' });
  assert.equal(wa.status, 'fail');
  const ce = await judge({ problem, code: 'public class Main {\n int n = ;\n}', lang: 'java', mode: 'acm' });
  assert.equal(ce.status, 'compileError');
  assert.equal(ce.errorLine, 2);

  const errors = await judge({
    lang: 'java',
    mode: 'acm',
    problem: { acmTests: ['1', '2', '3'].map(input => ({ input, output: 'ok\n' })) },
    code: `class Main {
      public static void main(String[] args) throws Exception {
        int choice = System.in.read();
        if (choice == '1') System.exit(1);
        if (choice == '2') Thread.sleep(7000);
        System.out.println("ok");
      }
    }`,
  });
  assert.equal(errors.status, 'fail');
  assert.match(errors.cases[0].error, /退出/);
  assert.match(errors.cases[1].error, /超时/);
  assert.ok(errors.cases[2].pass, JSON.stringify(errors.cases[2]));

  // 原地重排必须检查传入的链表。编解码不得依赖同一对象上缓存的原树。
  const reorder = await loadProblem(143);
  const codec = await loadProblem(297);
  for (const [problem, code] of [
    [reorder, 'function reorderList(head) { return {val: 1, next: {val: 4}}; }'],
    [
      codec,
      'class Codec { serialize(root) { this.root = root; return ""; } deserialize() { return this.root ?? null; } }',
    ],
  ]) {
    const answer = await judge({ problem, code, mode: 'core', lang: 'javascript' });
    assert.equal(answer.cases[0].pass, false);
    const good = await runCustom({
      problem,
      mode: 'core',
      lang: 'python',
      input: caseInput(problem, 'core', problem.tests[0]),
      code: problem.solutions.core.python,
    });
    assert.equal(good.pass, true);
  }
  for (const [id, index] of [
    [88, 2],
    [85, 0],
    [297, 1],
  ]) {
    const problem = await loadProblem(id);
    const custom = await runCustom({
      problem,
      mode: 'core',
      lang: 'cpp',
      input: caseInput(problem, 'core', problem.tests[index]),
      code: problem.solutions.core.cpp,
    });
    assert.equal(custom.pass, true, '#' + id + ' ' + JSON.stringify(custom));
  }

  let checked = 0;
  for (const id of rankedProblemIds) {
    const task = await loadProblem(id);
    const { approaches } = await loadPySolutions(id);
    for (const approach of approaches) {
      const answer = await judge({ problem: task, lang: 'python', mode: 'core', code: approach.code });
      assert.equal(
        answer.status,
        'pass',
        `#${id} ${approach.name} ${answer.error || JSON.stringify(answer.cases.find(c => !c.pass))}`,
      );
      checked++;
    }
  }
  console.log('Python 题解通过实际判题的数量', checked);

  const endpoint = base + '/api/judge';
  const invalid = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' };
  assert.equal((await httpFetch(endpoint, invalid)).status, 400);
  assert.equal(
    (
      await httpFetch(endpoint, {
        ...invalid,
        headers: { ...invalid.headers, Origin: 'https://example.org' },
      })
    ).status,
    403,
  );

  let attempts = 0;
  globalThis.fetch = async path => {
    assert.equal(path, '/api/judge');
    attempts++;
    throw new TypeError('offline');
  };
  const unavailable = await judge({ problem, code: solutions.cpp, lang: 'cpp', mode: 'acm' });
  assert.equal(unavailable.status, 'unavailable');
  assert.equal(attempts, 1);

  globalThis.location = new URL('/?judge=remote', base);
  globalThis.fetch = async url => {
    assert.equal(new URL(url).hostname, 'ce.judge0.com');
    return Response.json({ status: { id: 3 }, stdout: btoa('42') });
  };
  const remote = await import('../judge/engine/index.js?test-remote');
  assert.equal(
    (
      await remote.runCustom({ problem, code: 'int main() {}', lang: 'cpp', mode: 'acm', input: '' })
    ).output.trim(),
    '42',
  );
  console.log(
    '本地双模式判题通过，覆盖设计题、节点身份、原地修改、自测输入及错误处理',
    Object.keys(coreSolutions),
  );
} finally {
  globalThis.fetch = httpFetch;
  delete globalThis.location;
  server.kill();
  await closed;
  await rm(data, { recursive: true, force: true, maxRetries: 3 });
}
