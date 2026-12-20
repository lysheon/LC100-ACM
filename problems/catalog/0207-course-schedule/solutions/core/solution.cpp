#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <deque>
#include <list>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <climits>
using namespace std;

bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
    // 拓扑排序（Kahn 算法）：入度为 0 的课程可以先学，学完删掉它引出的边
    vector<int> indeg(numCourses, 0);
    vector<vector<int>> adj(numCourses); // 先修课 -> 后续课程列表
    for (auto& p : prerequisites) {
        int cur = p[0], pre = p[1];
        adj[pre].push_back(cur);
        indeg[cur]++;
    }
    queue<int> q;
    for (int i = 0; i < numCourses; i++) {
        if (indeg[i] == 0) q.push(i); // 没有先修要求的课程先入队
    }
    int done = 0; // 已完成（出队）的课程数
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        done++;
        for (int v : adj[u]) {
            indeg[v]--;
            if (indeg[v] == 0) q.push(v); // 先修课全部完成后即可学习
        }
    }
    return done == numCourses; // 有环时环上课程永远无法出队
}
