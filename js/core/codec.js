// 297 的文本格式由解答决定。用独立实例编解码，只比较还原树的结构和值。
// 适配代码加在解答末尾，不改变用户行号，也不向用户作用域导入依赖。
const adapters = {
  python: `def codecRoundTrip(root):
    data = Codec().serialize(root)
    if not isinstance(data, str):
        raise TypeError("serialize 应返回字符串")
    return Codec().deserialize(data)`,
  javascript: `function codecRoundTrip(root) {
  const data = new Codec().serialize(root);
  if (typeof data !== 'string') throw new TypeError('serialize 应返回字符串');
  return new Codec().deserialize(data);
}`,
  typescript: `function codecRoundTrip(root: TreeNode | null): TreeNode | null {
  const data: string = new Codec().serialize(root);
  if (typeof data !== 'string') throw new TypeError('serialize 应返回字符串');
  return new Codec().deserialize(data);
}`,
  cpp: `TreeNode* codecRoundTrip(TreeNode* root) {
    std::string data = Codec().serialize(root);
    return Codec().deserialize(data);
}`,
  c: `struct TreeNode* codecRoundTrip(struct TreeNode* root) {
    char *data = serialize(root);
    return deserialize(data);
}`,
  java: `class Solution {
    TreeNode codecRoundTrip(TreeNode root) {
        String data = new Codec().serialize(root);
        return new Codec().deserialize(data);
    }
}`,
  go: `func codecRoundTrip(root *TreeNode) *TreeNode {
    encoder, decoder := Constructor(), Constructor()
    return decoder.deserialize(encoder.serialize(root))
}`,
  rust: `impl Solution {
    fn codec_round_trip(root: Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>) -> Option<std::rc::Rc<std::cell::RefCell<TreeNode>>> {
        let data = Codec::new().serialize(root);
        Codec::new().deserialize(data)
    }
}`,
  swift: `class Solution {
    func codecRoundTrip(_ root: TreeNode?) -> TreeNode? {
        return Codec().deserialize(Codec().serialize(root))
    }
}`,
};

export function bindCodec(problem, lang, code) {
  return problem.codec ? code + '\n\n' + adapters[lang] + '\n' : code;
}
