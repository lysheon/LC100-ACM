#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    int numCourses, m;
    cin >> numCourses >> m;

    vector<int> indeg(numCourses, 0);
    vector<vector<int>> adj(numCourses);
    for (int i = 0; i < m; i++) {
        int cur, pre;
        cin >> cur >> pre;
        adj[pre].push_back(cur);
        indeg[cur]++;
    }

    queue<int> q;
    for (int i = 0; i < numCourses; i++) {
        if (indeg[i] == 0) q.push(i);
    }
    int done = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        done++;
        for (int v : adj[u]) {
            indeg[v]--;
            if (indeg[v] == 0) q.push(v);
        }
    }

    cout << (done == numCourses ? "true" : "false") << endl;
    return 0;
}
