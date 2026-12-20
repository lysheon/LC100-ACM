var subsets = function(nums) {
  const arr = [...nums].sort((a, b) => a - b); // 排序保证每个子集内部升序
  const ans = [];
  const path = [];
  const dfs = (i) => {
    if (i === arr.length) {
      ans.push([...path]); // 存拷贝，不能直接存引用
      return;
    }
    dfs(i + 1); // 不选 arr[i]
    path.push(arr[i]);
    dfs(i + 1); // 选 arr[i]
    path.pop(); // 撤销选择
  };
  dfs(0);
  return ans;
};
