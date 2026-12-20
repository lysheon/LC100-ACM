var partition = function(s) {
  const res = [];
  const path = []; // 当前已经切出的回文段

  // 双指针判断 s[l..r] 是否回文
  const isPal = (l, r) => {
    while (l < r) {
      if (s[l] !== s[r]) return false;
      l++;
      r--;
    }
    return true;
  };

  // 从下标 start 开始往后切
  const dfs = (start) => {
    if (start === s.length) {
      res.push(path.slice()); // 注意存拷贝
      return;
    }
    for (let end = start; end < s.length; end++) {
      if (isPal(start, end)) {
        path.push(s.slice(start, end + 1));
        dfs(end + 1);
        path.pop(); // 撤销选择
      }
    }
  };
  dfs(0);
  return res;
};
