#include <iostream>
#include <string>
#include <unordered_map>
#include <climits>
using namespace std;

int main() {
    string s, t;
    getline(cin, s);
    getline(cin, t);

    unordered_map<char, int> need;
    for (char ch : t) need[ch]++;
    int missing = (int)t.size();
    int start = 0;
    int minLen = INT_MAX;
    int left = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        char c = s[right];
        if (need.count(c)) {
            if (need[c] > 0) missing--;
            need[c]--;
        }
        while (missing == 0) {
            if (right - left + 1 < minLen) {
                minLen = right - left + 1;
                start = left;
            }
            char d = s[left];
            if (need.count(d)) {
                need[d]++;
                if (need[d] > 0) missing++;
            }
            left++;
        }
    }
    cout << (minLen == INT_MAX ? "" : s.substr(start, minLen)) << "\n";
    return 0;
}
