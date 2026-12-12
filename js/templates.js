import { NATIVE_LANGS } from './languages.js';
import { nativeTemplate, signature } from './core/signature.js';

function defaultAcmTemplate(lang) {
  if (lang === 'java') {
    return `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        // 在这里读取输入并输出结果

    }
}
`;
  }
  if (lang === 'go') {
    return `package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	out := bufio.NewWriter(os.Stdout)
	defer out.Flush()
	_, _ = in, out
	// 在这里读取输入并输出结果
	_ = fmt.Fprintln
}
`;
  }
  if (lang === 'swift') {
    return `import Foundation

while let line = readLine() {
    // 在这里读取输入并输出结果

}
`;
  }
  if (lang === 'c') {
    return `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    // 用 scanf 读取数据，用 printf 输出答案

    return 0;
}
`;
  }
  if (lang === 'rust') {
    return `use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut tokens = input.split_whitespace();
    // 用 tokens.next() 逐项读取，用 println! 输出答案
}
`;
  }
  return '';
}

const typeScriptClasses = {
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
  TreeNode: 'constructor(public val = 0, public left: TreeNode | null = null, public right: TreeNode | null = null) {}',
  RandomNode: 'constructor(public val = 0, public next: RandomNode | null = null, public random: RandomNode | null = null) {}',
};

function tsType(type) {
  if (type === 'ListNode[]') return '(ListNode | null)[]';
  const name = type === 'Node' ? 'RandomNode' : type.replace('character', 'string');
  return Object.hasOwn(typeScriptNodes, name) ? name + ' | null' : name;
}

// 和 JavaScript 共用每道题的参数定义，避免两份签名逐渐不一致。
function tsCoreTemplate(problem) {
  const doc = problem.templates.core.javascript;
  if (problem.design) return (typeScriptClasses[problem.className] ?? doc) + '\n';
  const fn = signature(problem);
  const params = fn.params.map(({ name, type }) => `${name}: ${tsType(type)}`);
  const result = fn.result === 'double' ? 'number' : fn.result;
  const declaration = `function ${problem.functionName}(${params.join(', ')}): ${tsType(result)}`;
  const definitions = Object.entries(typeScriptNodes)
    .filter(([name]) => declaration.includes(name))
    .map(([name, constructor]) => `class ${name} {\n    ${constructor}\n}\n\n`).join('');
  const todo = result === 'void' ? '// 请在原数据上修改' : "throw new Error('请实现此函数');";
  return `${definitions}${declaration} {\n    ${todo}\n}\n`;
}

export function starterCode(problem, mode, lang) {
  const template = problem.templates[mode]?.[lang];
  if (template != null) return template;
  if (lang === 'typescript') {
    return mode === 'core' ? tsCoreTemplate(problem) : problem.templates.acm.javascript;
  }
  if (mode === 'core' && NATIVE_LANGS.has(lang)) return nativeTemplate(problem, lang);
  return mode === 'acm' ? defaultAcmTemplate(lang) : '';
}
