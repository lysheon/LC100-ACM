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

int climbStairs(int n) {
    int a = 1; // f(i-2)，初始为 f(0)
    int b = 1; // f(i-1)，初始为 f(1)
    for (int i = 2; i <= n; i++) {
        int c = a + b; // f(i) = f(i-1) + f(i-2)
        a = b;
        b = c;
    }
    return b;
}
