var majorityElement = function(nums) {
  let candidate = 0, count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x; // 前一位候选人已被抵消完，换人
    count += (x === candidate) ? 1 : -1;
  }
  return candidate;
};
