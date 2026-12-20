// ---------- 统一判题入口 ----------

// 结果、复制和自测共用同一种格式。单个数组参数也要保留外层参数列表。
export function caseInput(problem, mode, test) {
  if (mode === 'acm') return test.input;
  return JSON.stringify(problem.design ? [test.ops, test.params] : test.args);
}

// 题面示例不一定是第一组判题数据，返回同一组的原始输入和标准输出（包括换行）。
export function problemSample(problem, mode) {
  if (mode === 'core') return problem.tests[0];
  const sample = problem.description?.match(/ACM 输入示例[：:]\s*```(?:text)?\r?\n([\s\S]*?)\r?\n```/);
  const input = sample?.[1].replace(/\r\n/g, '\n');
  return (
    problem.acmTests.find(t => t.input.replace(/\r\n/g, '\n').replace(/\n$/, '') === input) ??
    problem.acmTests[0]
  );
}
