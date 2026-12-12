import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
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
  for (const [lang, code] of Object.entries(solutions)) {
    const before = submissions;
    const result = await judge({ problem, code, lang, mode: 'acm' });
    assert.equal(result.status, 'pass', lang + ': ' + JSON.stringify(result));
    assert.equal(result.cases.length, problem.acmTests.length);
    assert.equal(submissions - before, 1, '整组 ACM 用例只提交一次');
  }

  const core = await judge({ problem, code: problem.solutions.core.cpp, lang: 'cpp', mode: 'core' });
  assert.equal(core.status, 'pass', JSON.stringify(core));
  const ts = 'function singleNumber(nums: number[]): number { return nums.reduce((a, b) => a ^ b, 0); }';
  const typed = await judge({ problem, code: ts, lang: 'typescript', mode: 'core' });
  assert.equal(typed.status, 'pass', JSON.stringify(typed));
  const customCore = await runCustom({ problem, code: ts, lang: 'typescript', mode: 'core', input: '[[3,9,3]]' });
  assert.equal(customCore.output, '9');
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
    if (lang !== 'typescript') {
      const unsupported = await judge({ problem, code: solutions[lang], lang, mode: 'core' });
      assert.match(unsupported.error, /仅支持 ACM/);
    }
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
  const stack = await loadProblem(155);
  const design = await judge({ problem: stack, mode: 'core', lang: 'typescript', code: `class MinStack {
    data: number[] = [];
    push(val: number) { this.data.push(val); }
    pop() { this.data.pop(); }
    top() { return this.data.at(-1); }
    getMin() { return Math.min(...this.data); }
  }` });
  assert.equal(design.status, 'pass', JSON.stringify(design));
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
  console.log('本地判题通过，覆盖六语言 ACM、C++ 与 TypeScript 核心、设计题、自定义输入及错误处理');
} finally {
  globalThis.fetch = httpFetch;
  delete globalThis.location;
  server.kill();
  await closed;
  await rm(data, { recursive: true, force: true, maxRetries: 3 });
}
