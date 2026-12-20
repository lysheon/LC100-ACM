#include <bits/stdc++.h>
using namespace std;

int compareVersion(string version1, string version2) {
    int i = 0, j = 0;
    while (i < version1.size() || j < version2.size()) {
        int a = 0, b = 0;
        while (i < version1.size() && version1[i] != '.')
            a = 10 * a + (version1[i++] - '0');
        while (j < version2.size() && version2[j] != '.')
            b = 10 * b + (version2[j++] - '0');
        if (a != b) return a > b ? 1 : -1;
        ++i; ++j;
    }
    return 0;
}
