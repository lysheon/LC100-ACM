var climbStairs = function(n) {
  let a = 1; // f(i-2)，初始为 f(0)
  let b = 1; // f(i-1)，初始为 f(1)
  for (let i = 2; i <= n; i++) {
    const c = a + b; // f(i) = f(i-1) + f(i-2)
    a = b;
    b = c;
  }
  return b;
};
