#include <iostream>
#include <vector>
using namespace std;

int main() {
    int numRows;
    cin >> numRows;

    vector<vector<int>> res;
    for (int i = 0; i < numRows; i++) {
        vector<int> row(i + 1, 1);
        for (int j = 1; j < i; j++) {
            row[j] = res[i - 1][j - 1] + res[i - 1][j];
        }
        res.push_back(row);
    }

    for (const auto& row : res) {
        for (int j = 0; j < (int)row.size(); j++) {
            if (j > 0) cout << ' ';
            cout << row[j];
        }
        cout << '\n';
    }
    return 0;
}
