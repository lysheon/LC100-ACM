var twoSum = function(nums, target) {
  const map = new Map(); // 数值 -> 下标
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (map.has(need)) {
      return [map.get(need), i];
    }
    map.set(nums[i], i);
  }
  return [];
};
