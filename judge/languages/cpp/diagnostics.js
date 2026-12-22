// GCC 把 std:: 候选项标在系统头文件里。先提取建议，再隐藏头文件路径和重复的包含栈。
export function cppDiagnostics(lines) {
  const names = new Set();
  const headers = new Set();
  const messages = [];
  for (const line of lines) {
    const header = line.match(/\bnote:\s+['‘](std::\w+)['’] is defined in header ['‘](<[\w./]+>)['’]/);
    if (header) {
      headers.add(header[1] + ' 需要在使用前引入 #include ' + header[2]);
      continue;
    }
    const name = line.match(/(?:\bnote:\s+|did you mean )['‘](std::\w+)['’](?:\s*$|\?|\s+\{aka\b)/);
    if (name) names.add(name[1]);
    if (/^\s*from |note: suggested alternatives?:\s*$/.test(line)) continue;
    if (/solution:\d+|main\.cpp:\d+|error/.test(line)) messages.push(line);
  }
  const hints = [...headers];
  if (names.size) {
    hints.push('请使用 ' + [...names].join('、') + '，或在头文件后加一行 using namespace std;');
  }
  return [...hints, ...messages];
}
