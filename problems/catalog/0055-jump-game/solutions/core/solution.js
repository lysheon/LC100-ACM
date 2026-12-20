var canJump = function(nums) {
  let farthest = 0; // 当前能到达的最远下标
  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) return false; // 当前位置不可达
    farthest = Math.max(farthest, i + nums[i]);
    if (farthest >= nums.length - 1) return true; // 终点可达
  }
  return true;
};
