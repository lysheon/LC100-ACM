var canFinish = function(numCourses, prerequisites) {
  // 拓扑排序（Kahn 算法）：入度为 0 的课程可以先学，学完删掉它引出的边
  const indeg = new Array(numCourses).fill(0);
  const adj = new Array(numCourses).fill(null).map(() => []); // 先修课 -> 后续课程列表
  for (const [cur, pre] of prerequisites) {
    adj[pre].push(cur);
    indeg[cur]++;
  }
  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (indeg[i] === 0) queue.push(i); // 没有先修要求的课程先入队
  }
  let head = 0;
  let done = 0; // 已完成（出队）的课程数
  while (head < queue.length) {
    const u = queue[head++];
    done++;
    for (const v of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v); // 先修课全部完成后即可学习
    }
  }
  return done === numCourses; // 有环时环上课程永远无法出队
};
