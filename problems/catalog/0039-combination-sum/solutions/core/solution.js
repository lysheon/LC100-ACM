var combinationSum = function(candidates, target) {
  const arr = [...candidates].sort((a, b) => a - b); // 排序：组合内升序 + 便于剪枝
  const ans = [];
  const path = [];
  const dfs = (start, remain) => {
    if (remain === 0) {
      ans.push([...path]); // 存拷贝
      return;
    }
    for (let i = start; i < arr.length; i++) {
      if (arr[i] > remain) break; // 剪枝：后面的数更大，都不用试
      path.push(arr[i]);
      dfs(i, remain - arr[i]); // 传 i 而非 i+1：同一数字可重复选取
      path.pop();
    }
  };
  dfs(0, target);
  return ans;
};
