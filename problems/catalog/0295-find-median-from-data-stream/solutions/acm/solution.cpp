#include <iostream>
#include <string>
#include <vector>
#include <queue>
#include <functional>
using namespace std;

// small 是大顶堆（存较小的一半），large 是小顶堆（存较大的一半）
class MedianFinder {
    priority_queue<int> small;                             // 大顶堆：较小的一半
    priority_queue<int, vector<int>, greater<int>> large;  // 小顶堆：较大的一半
public:
    MedianFinder() {}
    void addNum(int num) {
        if (small.size() == large.size()) {
            // 新数「过一遍」small 再进 large，保证 large 多存一个
            small.push(num);
            large.push(small.top());
            small.pop();
        } else {
            // 新数「过一遍」large 再进 small，恢复两堆等大
            large.push(num);
            small.push(large.top());
            large.pop();
        }
    }
    double findMedian() {
        if (small.size() == large.size()) {
            return (small.top() + large.top()) / 2.0;
        }
        return large.top();
    }
};

int main() {
    int n;
    cin >> n;
    MedianFinder* mf = nullptr;
    for (int i = 0; i < n; i++) {
        string op;
        cin >> op;
        if (op == "MedianFinder") {
            mf = new MedianFinder();
            cout << "null" << endl;
        } else if (op == "addNum") {
            int num;
            cin >> num;
            mf->addNum(num);
            cout << "null" << endl;
        } else if (op == "findMedian") {
            double median = mf->findMedian();
            // 整数值按整数形式打印，否则按原样打印（判题有数值容差）
            long long asInt = (long long)median;
            if (median == (double)asInt) cout << asInt << endl;
            else cout << median << endl;
        }
    }
    return 0;
}
