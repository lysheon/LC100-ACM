#include <bits/stdc++.h>
using namespace std;

vector<int> sortArray(vector<int>& nums) {
    mt19937 gen(random_device{}());
    auto quick = [&](auto&& self, int l, int r) -> void {
        if (l >= r) return;
        int v = nums[uniform_int_distribution<int>(l, r)(gen)];
        int i = l, a = l, b = r;
        while (i <= b) {
            if (nums[i] < v) swap(nums[i++], nums[a++]);
            else if (nums[i] > v) swap(nums[i], nums[b--]);
            else ++i;
        }
        self(self, l, a - 1);
        self(self, b + 1, r);
    };
    quick(quick, 0, int(nums.size()) - 1);
    return nums;
}
