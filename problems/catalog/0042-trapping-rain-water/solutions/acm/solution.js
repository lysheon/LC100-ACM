const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const height = lines[1].trim().split(/\s+/).map(Number);

  let left = 0, right = height.length - 1;
  let leftMax = 0, rightMax = 0;
  let water = 0;
  while (left < right) {
    leftMax = Math.max(leftMax, height[left]);
    rightMax = Math.max(rightMax, height[right]);
    if (leftMax < rightMax) {
      water += leftMax - height[left];
      left++;
    } else {
      water += rightMax - height[right];
      right--;
    }
  }
  console.log(water);
}

main(fs.readFileSync(0, 'utf8'));
