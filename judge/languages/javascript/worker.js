

function runJsWorker(src, timeoutMs) {
  return new Promise((resolve) => {
    const guarded = `(() => { const __judgeSend = globalThis.postMessage.bind(globalThis); Object.defineProperty(globalThis, 'postMessage', { value: () => { throw new Error('用户代码不得调用 postMessage'); }, writable: false, configurable: false }); ${src}\n})();`;
    const url = URL.createObjectURL(new Blob([guarded], { type: 'text/javascript' }));
    const worker = new Worker(url);
    let settled = false;
    const finish = (data) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(data);
    };
    const timer = setTimeout(() => finish({ timeout: true }), timeoutMs);
    worker.onmessage = (e) => finish(e.data);
    worker.onmessageerror = () => finish({ compileError: '判题结果不可序列化' });
    worker.onerror = (e) => {
      e.preventDefault();
      finish({ compileError: e.message || '代码存在语法错误', line: e.lineno > 0 ? e.lineno : null });
    };
  });
}


export { runJsWorker };
