var jump = function(nums) {
  let jumps = 0;
  let end = 0;      // 当前跳跃次数下能到达的边界
  let farthest = 0; // 下一跳能到达的最远下标
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === end) { // 走到当前边界，必须再跳一次
      jumps++;
      end = farthest;
    }
  }
  return jumps;
};
