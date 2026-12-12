import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadProblem } from '../problems/index.js';
import { loadPySolutions } from '../problems/py-solutions/index.js';
import { officialProblemIds } from '../js/studyplan.js';

const cli = fileURLToPath(new URL('./serve.js', import.meta.url));
const data = await mkdtemp(join(tmpdir(), 'lc100-judge-test-'));
const server = spawn(process.execPath, [cli, '0'], {
  stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, LC100_DATA_DIR: data },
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

  const { judge, runCustom, runSnippet } = await import('../js/judge.js');
  const problem = await loadProblem(136);
  const solutions = {
    python: `import sys
ans = 0
for x in list(map(int, sys.stdin.read().split()))[1:]:
    ans ^= x
print(ans)`,
    javascript: `console.log(input.trim().split(/\\s+/).slice(1).reduce((a, x) => a ^ Number(x), 0));`,
    c: String.raw`#include <stdio.h>
int main(void) {
  int n, x, ans = 0;
  scanf("%d", &n);
  while (n-- > 0 && scanf("%d", &x) == 1) ans ^= x;
  printf("%d\n", ans);
  return 0;
}`,
    rust: `use std::io::{self, Read};
fn main() {
  let mut data = String::new();
  io::stdin().read_to_string(&mut data).unwrap();
  let ans = data.split_whitespace().skip(1).fold(0, |a, x| a ^ x.parse::<i32>().unwrap());
  println!("{}", ans);
}`,
    typescript: `const values: number[] = input.trim().split(/\\s+/).map(Number);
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
    solutions.swift = 'let _ = readLine()\\nprint(readLine()!.split(separator: " ").map { Int($0)! }.reduce(0, ^))';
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
  const runtime = await judge({
    problem, lang: 'typescript', mode: 'core',
    code: 'type Num = number;\nfunction singleNumber(nums: Num[]): Num {\n  throw new Error("oops");\n}',
  });
  assert.equal(runtime.status, 'fail');
  assert.equal(runtime.errorLine, 3, JSON.stringify(runtime.cases[0]));
  assert.equal((await runSnippet('const n: number = 42; console.log(n);', 'typescript')).stdout.trim(), '42');
  assert.equal((await runSnippet('fn main(){println!("42");}', 'rust')).stdout.trim(), '42');
  assert.equal((await runSnippet('#include <stdio.h>\nint main(void){puts("42");}', 'c')).stdout.trim(), '42');
  for (const lang of ['c', 'rust', 'typescript']) {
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
    java: 'class Solution {\n int singleNumber(int[] nums) { return missing; }\n}',
    go: 'func singleNumber(nums []int) int {\n return missing\n}',
    rust: 'impl Solution { pub fn single_number(nums: Vec<i32>) -> i32 {\n missing\n} }',
  };
  if (coreSolutions.swift) invalidCore.swift = 'class Solution { func singleNumber(_ nums: [Int]) -> Int {\n return missing\n} }';
  for (const [lang, code] of Object.entries(invalidCore)) {
    const invalid = await judge({ problem, code, lang, mode: 'core' });
    assert.equal(invalid.status, 'compileError', lang);
    assert.equal(invalid.errorLine, 2, JSON.stringify(invalid));
    assert.ok(!invalid.error.includes('\uFFFD'), '编译诊断编码异常 ' + lang);
  }
  const stack = await loadProblem(155);
  const design = await judge({ problem: stack, mode: 'core', lang: 'typescript', code: `class MinStack {
    data: number[] = [];
    push(val: number) { this.data.push(val); }
    pop() { this.data.pop(); }
    top() { return this.data.at(-1); }
    getMin() { return Math.min(...this.data); }
  }` });
  assert.equal(design.status, 'pass', JSON.stringify(design));
  const stackRun = await runCustom({
    problem: stack, mode: 'core', lang: 'java', input: '[["MinStack","push","getMin"],[[],[5],[]]]',
    code: 'class MinStack { int val; void push(int n){val=n;} void pop(){} int top(){return val;} int getMin(){return val;} }',
  });
  assert.deepEqual(JSON.parse(stackRun.output), [null, null, 5]);
  assert.match((await runCustom({ problem: stack, mode: 'core', lang: 'cpp',
    input: '[["MinStack","oops"],[[],[]]]', code: '' })).error, /操作无效/);
  const copy = await judge({ problem: await loadProblem(138), mode: 'core', lang: 'go',
    code: 'func copyRandomList(head *Node) *Node { return head }' });
  assert.equal(copy.status, 'fail');
  assert.match(copy.cases[0].error, /深拷贝/);
  const tree = await judge({ problem: await loadProblem(236), mode: 'core', lang: 'java',
    code: 'class Solution { TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) { return new TreeNode(root.val); } }' });
  assert.equal(tree.status, 'fail');
  assert.match(tree.cases[0].error, /输入.*节点/);
  const cycle = await runCustom({ problem: await loadProblem(142), mode: 'core', lang: 'c', input: '[[4,8,4],2]',
    code: 'ListNode *detectCycle(ListNode *head) { return head->next->next->next; }' });
  assert.equal(cycle.output, '2');
  if (coreSolutions.swift) {
    const invert = await judge({ problem: await loadProblem(226), lang: 'swift', mode: 'core', code: `class Solution {
      func invertTree(_ root: TreeNode?) -> TreeNode? {
        if let p = root {
          let left = p.left
          p.left = invertTree(p.right)
          p.right = invertTree(left)
        }
        return root
      }
    }` });
    assert.equal(invert.status, 'pass', JSON.stringify(invert));
  }
  const mutate = await runCustom({ problem: await loadProblem(283), mode: 'core', lang: 'rust', input: '[[0,2,0,1]]',
    code: 'impl Solution { pub fn move_zeroes(a: &mut Vec<i32>) { a.sort_by_key(|x| *x == 0); } }' });
  assert.deepEqual(JSON.parse(mutate.output), [2, 1, 0, 0]);
  const custom = await runCustom({ problem, lang: 'go', mode: 'acm', code: solutions.go, input: '3\n5 7 5\n' });
  assert.equal(custom.output.trim(), '7');
  const snippet = await runSnippet('#include <iostream>\nint main(){ std::cout << 42; }', 'cpp');
  assert.equal(snippet.stdout, '42');

  const wa = await judge({ problem, code: 'int main() {}', lang: 'cpp', mode: 'acm' });
  assert.equal(wa.status, 'fail');
  const ce = await judge({ problem, code: 'public class Main {\n int n = ;\n}', lang: 'java', mode: 'acm' });
  assert.equal(ce.status, 'compileError');
  assert.equal(ce.errorLine, 2);

  const errors = await judge({
    lang: 'java', mode: 'acm', problem: { acmTests: ['1', '2', '3'].map(input => ({ input, output: 'ok\n' })) },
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

  let checked = 0;
  for (const id of officialProblemIds) {
    const task = await loadProblem(id);
    const { approaches } = await loadPySolutions(id);
    for (const approach of approaches) {
      const answer = await judge({ problem: task, lang: 'python', mode: 'core', code: approach.code });
      assert.equal(answer.status, 'pass', `#${id} ${approach.name} ${answer.error || JSON.stringify(answer.cases.find(c => !c.pass))}`);
      checked++;
    }
  }
  console.log('Python 题解通过实际判题的数量', checked);

  const endpoint = base + '/api/judge';
  const invalid = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' };
  assert.equal((await httpFetch(endpoint, invalid)).status, 400);
  assert.equal((await httpFetch(endpoint, { ...invalid, headers: { ...invalid.headers, Origin: 'https://example.org' } })).status, 403);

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
  const remote = await import('../js/judge.js?test-remote');
  assert.equal((await remote.runSnippet('int main() {}', 'cpp')).stdout, '42');
  console.log('本地双模式判题通过，覆盖设计题、节点身份、原地修改、自测输入及错误处理', Object.keys(coreSolutions));
} finally {
  globalThis.fetch = httpFetch;
  delete globalThis.location;
  server.kill();
  await closed;
  await rm(data, { recursive: true, force: true, maxRetries: 3 });
}
