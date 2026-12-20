import sys

lines = sys.stdin.read().split('\n')
nums = list(map(int, lines[1].split()))

slow = fast = nums[0]
while True:
    slow = nums[slow]
    fast = nums[nums[fast]]
    if slow == fast:
        break
slow = nums[0]
while slow != fast:
    slow = nums[slow]
    fast = nums[fast]
print(slow)
