const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const [numCourses, m] = lines[0].trim().split(/\s+/).map(Number);

  const indeg = new Array(numCourses).fill(0);
  const adj = new Array(numCourses).fill(null).map(() => []);
  for (let i = 0; i < m; i++) {
    const [cur, pre] = lines[i + 1].trim().split(/\s+/).map(Number);
    adj[pre].push(cur);
    indeg[cur]++;
  }

  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (indeg[i] === 0) queue.push(i);
  }
  let head = 0;
  let done = 0;
  while (head < queue.length) {
    const u = queue[head++];
    done++;
    for (const v of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }

  console.log(done === numCourses);
}

main(fs.readFileSync(0, 'utf8'));
