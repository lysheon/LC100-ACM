import { NATIVE_LANGS, isNodeLanguage } from '../../shared/languages.js';
import { nativeTemplate, signature } from './signature.js';

// 脚本语言直接从文件顶层执行。每道题只保存一份输入格式。
const nodeInput = "const fs = require('node:fs');";
const entryPoints = {
  c: '#include <stdio.h>\n\nint main(void) {\n\n    return 0;\n}',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n\n    return 0;\n}',
  java: 'import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n\n    }\n}',
  python: 'import sys',
  javascript: nodeInput,
  typescript: nodeInput,
  // Go 不允许未使用的导入。只建立标准流，不读取数据或输出答案。
  go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n)\n\nvar in = bufio.NewReader(os.Stdin)\nvar out = bufio.NewWriter(os.Stdout)\n\nfunc main() {\n\tdefer out.Flush()\n\n}',
  rust: 'use std::io::{self, Read};\n\nfn main() {\n\n}',
  swift: 'import Foundation',
};

function acmTemplate(problem, lang) {
  const marker = lang === 'python' ? '#' : '//';
  const entry = entryPoints[lang];
  return `${marker} 输入格式：${problem.templates.acm.inputFormat}\n\n${entry ? entry + '\n' : ''}`;
}

const typeScriptClasses = {
  MyQueue: `class MyQueue {
    push(x: number): void {}

    pop(): number { throw new Error('请实现 pop'); }

    peek(): number { throw new Error('请实现 peek'); }

    empty(): boolean { throw new Error('请实现 empty'); }
}`,
  LRUCache: `class LRUCache {
    constructor(capacity: number) {}

    get(key: number): number {
        throw new Error('请实现 get');
    }

    put(key: number, value: number): void {}
}`,
  MinStack: `class MinStack {
    push(val: number): void {}

    pop(): void {}

    top(): number {
        throw new Error('请实现 top');
    }

    getMin(): number {
        throw new Error('请实现 getMin');
    }
}`,
  Trie: `class Trie {
    insert(word: string): void {}

    search(word: string): boolean {
        throw new Error('请实现 search');
    }

    startsWith(prefix: string): boolean {
        throw new Error('请实现 startsWith');
    }
}`,
  MedianFinder: `class MedianFinder {
    addNum(num: number): void {}

    findMedian(): number {
        throw new Error('请实现 findMedian');
    }
}`,
};

const typeScriptNodes = {
  ListNode: 'constructor(public val = 0, public next: ListNode | null = null) {}',
  TreeNode:
    'constructor(public val = 0, public left: TreeNode | null = null, public right: TreeNode | null = null) {}',
  RandomNode:
    'constructor(public val = 0, public next: RandomNode | null = null, public random: RandomNode | null = null) {}',
};

function tsType(type) {
  if (type === 'ListNode[]') return '(ListNode | null)[]';
  const name = type === 'Node' ? 'RandomNode' : type.replace('character', 'string');
  return Object.hasOwn(typeScriptNodes, name) ? name + ' | null' : name;
}

// 和 JavaScript 共用每道题的参数定义，避免两份签名逐渐不一致。
function tsCoreTemplate(problem) {
  if (problem.templates.core.typescript) return problem.templates.core.typescript;
  const doc = problem.templates.core.javascript;
  if (problem.design) return (typeScriptClasses[problem.className] ?? doc) + '\n';
  const fn = signature(problem);
  const params = fn.params.map(({ name, type }) => `${name}: ${tsType(type)}`);
  const result = fn.result === 'double' ? 'number' : fn.result;
  const declaration = `function ${problem.functionName}(${params.join(', ')}): ${tsType(result)}`;
  const definitions = Object.entries(typeScriptNodes)
    .filter(([name]) => declaration.includes(name))
    .map(([name, constructor]) => `class ${name} {\n    ${constructor}\n}\n\n`)
    .join('');
  const todo = result === 'void' ? '// 请在原数据上修改' : "throw new Error('请实现此函数');";
  return `${definitions}${declaration} {\n    ${todo}\n}\n`;
}

export function starterCode(problem, mode, lang) {
  if (mode === 'acm') return acmTemplate(problem, lang);
  if (lang === 'typescript') return tsCoreTemplate(problem);
  const code = problem.templates.core[lang] ?? (NATIVE_LANGS.has(lang) ? nativeTemplate(problem, lang) : '');
  if (lang === 'rust' && code.includes('Rc<RefCell<')) {
    return 'use std::cell::RefCell;\nuse std::rc::Rc;\n\n' + code;
  }
  if (lang === 'swift') return 'import Foundation\n\n' + code;
  return code;
}

// 草稿键单独区分新旧读入方式，刷题统计、自测输入仍共用 acm 模式。
export const NODE_DRAFT = 'acm-node';

export function editorDraft(problem, mode, lang, readDraft) {
  const target = mode === 'acm' && isNodeLanguage(lang) ? NODE_DRAFT : mode;
  const code = readDraft(problem.id, target, lang);
  if (code !== null) return { target, code };
  if (target === NODE_DRAFT) {
    const legacy = readDraft(problem.id, mode, lang);
    if (legacy !== null) return { target: mode, code: legacy };
  }
  return { target, code: starterCode(problem, mode, lang) };
}
