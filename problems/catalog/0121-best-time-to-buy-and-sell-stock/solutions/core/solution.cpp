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

int maxProfit(vector<int> prices) {
    int minPrice = INT_MAX; // 到当前为止的最低价格
    int best = 0;           // 到当前为止的最大利润
    for (int p : prices) {
        if (p < minPrice) minPrice = p;
        else if (p - minPrice > best) best = p - minPrice;
    }
    return best;
}
