def mergeTwoLists(list1, list2):
    if list1 is None:
        return list2  # 边界：一条为空，直接返回另一条
    if list2 is None:
        return list1
    if list1.val <= list2.val:
        list1.next = mergeTwoLists(list1.next, list2)  # list1 头更小，接上剩余部分的合并结果
        return list1
    list2.next = mergeTwoLists(list1, list2.next)
    return list2
