var singleNumber = function(nums) {
  let ans = 0;
  for (const x of nums) {
    ans ^= x; // 出现两次的数两两抵消
  }
  return ans;
};
