var permute = function(nums) {
  const res = [];
  const path = [];
  const used = new Array(nums.length).fill(false);
  const backtrack = function() {
    if (path.length === nums.length) {
      res.push(path.slice()); // 拷贝一份当前排列
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;         // 选择 nums[i]
      path.push(nums[i]);
      backtrack();
      path.pop();             // 撤销选择
      used[i] = false;
    }
  };
  backtrack();
  return res;
};
