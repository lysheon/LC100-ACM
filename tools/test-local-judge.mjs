import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { loadProblem } from '../problems/index.js';

const cli = fileURLToPath(new URL('./serve.js', import.meta.url));
const server = spawn(process.execPath, [cli, '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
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
  console.log('本地判题通过：三语言 ACM、C++ 核心、知识示例、自定义输入及错误处理');
} finally {
  globalThis.fetch = httpFetch;
  delete globalThis.location;
  server.kill();
  await closed;
}
