function maxAreaOfIsland(grid) {
    let ans = 0;
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            if (!grid[i][j]) continue;
            grid[i][j] = 0;
            const stack = [[i, j]];
            let size = 0;
            while (stack.length) {
                const [x, y] = stack.pop();
                size++;
                for (const [a, b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
                    if (grid[a]?.[b] === 1) {
                        grid[a][b] = 0;
                        stack.push([a, b]);
                    }
                }
            }
            ans = Math.max(ans, size);
        }
    }
    return ans;
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const [m, n] = lines[0].split(' ').map(Number);
const grid = lines.slice(1, m + 1).map(row => row.split(' ').map(Number));
console.log(maxAreaOfIsland(grid));
