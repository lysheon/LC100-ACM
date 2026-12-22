import { cMethod, typeName } from '../../engine/signature.js';

const headers = `#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <stddef.h>
#include <ctype.h>
#include <stdint.h>
#include <limits.h>
#include <string.h>
#include <math.h>`;

const helpers = String.raw`
static int lc_num(void) {
    int v;
    if (scanf("%d", &v) != 1) exit(1);
    return v;
}
static void *lc_alloc(int n, size_t size) {
    void *p = calloc(n ? n : 1, size);
    if (!p) exit(1);
    return p;
}
static char *lc_str(void) {
    int n = lc_num();
    char *s = lc_alloc(n + 1, 1);
    for (int i = 0; i < n; i++) s[i] = (char)lc_num();
    return s;
}
static int *lc_ints(int *n) {
    *n = lc_num();
    int *a = lc_alloc(*n, sizeof(int));
    for (int i = 0; i < *n; i++) a[i] = lc_num();
    return a;
}
static void lc_quote(const char *s) {
    if (!s) { fputs("null", stdout); return; }
    putchar('"');
    for (const unsigned char *p = (const unsigned char*)s; *p; p++) {
        if (*p < 32) printf("\\u%04x", *p);
        else { if (*p == '"' || *p == '\\') putchar('\\'); putchar(*p); }
    }
    putchar('"');
}
static void lc_error(const char *s) { fputs("{\"error\":", stdout); lc_quote(s); putchar('}'); }
static void lc_begin(void) { fputs("\n@@JUDGE@@", stdout); }
`;

function nodeDefinition({ node }) {
  if (!node) return '';
  const fields = node === 'TreeNode' ? '*left, *right' : node === 'Node' ? '*next, *random' : '*next';
  return `typedef struct ${node} { int val; struct ${node} ${fields}; } ${node};`;
}

function nodeHelpers({ node, graph, kind }) {
  let code = '';
  if (graph)
    code += `
static int lc_count, (*lc_rows)[3];
static ${node} **lc_nodes;
static void lc_graph(void) {
    lc_count = lc_num();
    lc_rows = lc_alloc(lc_count + 1, sizeof(*lc_rows));
    lc_nodes = lc_alloc(lc_count + 1, sizeof(*lc_nodes));
    for (int i = 1; i <= lc_count; i++) {
        for (int j = 0; j < 3; j++) lc_rows[i][j] = lc_num();
        lc_nodes[i] = lc_alloc(1, sizeof(${node}));
        lc_nodes[i]->val = lc_rows[i][0];
    }
    for (int i = 1; i <= lc_count; i++) {
        lc_nodes[i]->${node === 'TreeNode' ? 'left' : 'next'} = lc_nodes[lc_rows[i][1]];
        ${node === 'ListNode' ? '' : `lc_nodes[i]->${node === 'TreeNode' ? 'right' : 'random'} = lc_nodes[lc_rows[i][2]];`}
    }
}
static int lc_identity(${node} *p) {
    for (int i = 0; i <= lc_count; i++) if (lc_nodes[i] == p) return i;
    return -1;
}
`;
  if (kind === 'list')
    code += `
static void lc_serialize(ListNode *p) {
    ListNode *slow = p, *fast = p;
    while (fast && fast->next) {
        slow = slow->next; fast = fast->next->next;
        if (slow == fast) { lc_error("返回链表包含环"); return; }
    }
    putchar('[');
    for (int i = 0; p; p = p->next, i++) printf("%s%d", i ? "," : "", p->val);
    putchar(']');
}
`;
  if (kind === 'tree' || kind === 'inputTree')
    code += `
static void lc_serialize(TreeNode *root) {
    TreeNode **q = lc_alloc(200001, sizeof(*q));
    int n = 1;
    q[0] = root;
    for (int i = 0; i < n; i++) if (q[i]) {
        if (n >= 200001) { lc_error("二叉树包含环或过大"); free(q); return; }
        q[n++] = q[i]->left; q[n++] = q[i]->right;
    }
    while (n && !q[n-1]) n--;
    putchar('[');
    for (int i = 0; i < n; i++) {
        if (i) putchar(',');
        if (q[i]) printf("%d", q[i]->val); else fputs("null", stdout);
    }
    putchar(']');
    free(q);
}
`;
  if (kind === 'randomList')
    code += `
static void lc_serialize(Node *head) {
    for (int i = 1; i <= lc_count; i++) {
        Node *p = lc_nodes[i];
        if (p->val != lc_rows[i][0] || p->next != lc_nodes[lc_rows[i][1]] || p->random != lc_nodes[lc_rows[i][2]]) {
            lc_error("调用后不得修改输入链表"); return;
        }
    }
    Node **copy = lc_alloc(lc_count, sizeof(*copy));
    int *ids = lc_alloc(lc_count, sizeof(int));
    int n = 0;
    for (Node *p = head; p; p = p->next) {
        if (n >= lc_count) { lc_error("链表包含环或过长"); return; }
        if (lc_identity(p) > 0) { lc_error("必须返回由全新节点组成的深拷贝"); return; }
        copy[n++] = p;
    }
    for (int i = 0; i < n; i++) {
        if (!copy[i]->random) { ids[i] = -1; continue; }
        int j = 0;
        while (j < n && copy[j] != copy[i]->random) j++;
        if (j == n) { lc_error("随机指针必须指向复制链表内部"); return; }
        ids[i] = j;
    }
    putchar('[');
    for (int i = 0; i < n; i++) {
        printf("%s[%d,", i ? "," : "", copy[i]->val);
        if (ids[i] < 0) fputs("null", stdout); else printf("%d", ids[i]);
        putchar(']');
    }
    putchar(']');
    free(ids); free(copy);
}
`;
  return code;
}

// C 不保证实参求值顺序，先分别读取每个参数，再调用用户函数。
function argument(type, name) {
  const t = typeName('c', type);
  if (!type.endsWith('[]')) {
    const value = type === 'number' ? 'lc_num()' : type === 'string' ? 'lc_str()' : 'lc_nodes[lc_num()]';
    return `${t} ${name} = ${value};`;
  }
  const n = name + 'Size',
    cols = name + 'Cols';
  if (type === 'number[]') return `int ${n}; int * ${name} = lc_ints(&${n});`;
  const row =
    type === 'number[][]'
      ? `lc_ints(&${cols}[i])`
      : type === 'ListNode[]'
        ? 'lc_nodes[lc_num()]'
        : 'lc_str()';
  return `int ${n} = lc_num();
    ${t} ${name} = lc_alloc(${n}, sizeof(*${name}));
    ${type.endsWith('[][]') ? `int *${cols} = lc_alloc(${n}, sizeof(int));` : ''}
    for (int i = 0; i < ${n}; i++) {
        ${name}[i] = ${row};
        ${type === 'character[][]' ? `${cols}[i] = (int)strlen(${name}[i]);` : ''}
    }`;
}

function printValue(type, v, n, cols) {
  if (type === 'string') return `lc_quote(${v});`;
  if (type === 'boolean') return `fputs(${v} ? "true" : "false", stdout);`;
  if (type === 'number' || type === 'double') return `printf("${type === 'double' ? '%.17g' : '%d'}", ${v});`;
  const i = cols ? 'i' : 'j';
  const inner = printValue(type.slice(0, -2), `${v}[${i}]`, cols && `${cols}[i]`);
  return `if (${n} < 0 || (${n} && (!${v}${cols ? ' || !' + cols : ''}))) { lc_error("请正确设置返回数组长度"); return; }
    putchar('[');
    for (int ${i} = 0; ${i} < ${n}; ${i}++) {
        if (${i}) putchar(',');
        ${inner}
    }
    putchar(']');`;
}

function designBody(sig) {
  const args = m => m.params.map((_, i) => 'a' + i);
  const decls = m => m.params.map(({ type }, i) => argument(type, 'a' + i)).join('\n        ');
  const ctor = sig.methods[0];
  const cases = sig.methods.slice(1).map((m, i) => {
    const call = `${cMethod(sig.name, m.name)}(${['obj', ...args(m)].join(', ')})`;
    const value =
      m.result === 'void'
        ? `${call}; strcpy(result[k], "null");`
        : m.result === 'boolean'
          ? `strcpy(result[k], ${call} ? "true" : "false");`
          : `snprintf(result[k], 48, "${m.result === 'double' ? '%.17g' : '%d'}", ${call});`;
    return `case ${i + 1}: { ${decls(m)} ${value} break; }`;
  });
  return `int count = lc_num();
    ${decls(ctor)}
    ${sig.name} *obj = ${cMethod(sig.name, sig.name)}(${args(ctor).join(', ')});
    char (*result)[48] = lc_alloc(count, 48);
    for (int k = 0; k < count; k++) switch (lc_num()) {
        ${cases.join('\n        ')}
    }
    lc_begin();
    fputs("[null", stdout);
    for (int i = 0; i < count; i++) printf(",%s", result[i]);
    putchar(']');
    free(result);`;
}

function body(sig) {
  if (sig.methods) return designBody(sig);
  const decls = sig.params.map(({ type }, i) => argument(type, 'a' + i));
  const args = sig.params.flatMap(({ type }, i) => {
    const name = 'a' + i;
    const values = [name];
    if (type.endsWith('[]')) values.push(name + 'Size');
    if (type.endsWith('[][]')) values.push(name + 'Cols');
    return values;
  });
  if (sig.result.endsWith('[]')) {
    decls.push('int gotSize = 0;');
    args.push('&gotSize');
  }
  if (sig.result.endsWith('[][]')) {
    decls.push('int *gotCols = NULL;');
    args.push('&gotCols');
  }
  const name = sig.mutates ? 'a0' : 'got';
  const type = sig.mutates ? sig.params[0].type : sig.result;
  let output;
  if (['nodeIndex', 'nodeVal'].includes(sig.kind)) output = 'printf("%d", lc_identity(got));';
  else if (['list', 'tree', 'inputTree', 'randomList'].includes(sig.kind)) output = `lc_serialize(${name});`;
  else output = printValue(type, name, name + 'Size', type.endsWith('[][]') ? name + 'Cols' : null);
  return `${sig.graph ? 'lc_graph();' : ''}
    ${decls.join('\n    ')}
    ${sig.mutates ? '' : typeName('c', type) + ' got = '}${sig.name}(${args.join(', ')});
    lc_begin();
    ${output}`;
}

export function source(sig, code) {
  return `${headers}
${nodeDefinition(sig)}
#line 1 "solution"
${code}
#line 1 "driver"
${helpers}
${nodeHelpers(sig)}
static void lc_test(void) {
    ${body(sig)}
}
int main(void) {
    for (int count = lc_num(); count > 0; count--) {
        lc_test();
        putchar('\\n'); fflush(stdout);
    }
    return 0;
}
`;
}
