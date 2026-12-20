// 校验进程隔离于服务端。让真实判题器在本机执行同一份请求，禁止回退到外部服务。
import { judgeLocally, validSubmission } from '../../judge/runners/local.js';

export async function withLocalJudge(check) {
  const previous = globalThis.fetch;
  const location = globalThis.location;
  globalThis.location = new URL('http://127.0.0.1/');
  globalThis.fetch = async (url, options) => {
    if (url !== '/api/judge' || options?.method !== 'POST') throw new Error('题库校验只允许本地判题');
    const job = JSON.parse(options.body);
    if (!validSubmission(job)) return Response.json({ error: '判题请求无效' }, { status: 400 });
    return Response.json(await judgeLocally(job, options.signal));
  };
  try {
    const { judge } = await import('../../judge/engine/index.js');
    await check(judge);
  } finally {
    globalThis.fetch = previous;
    if (location === undefined) delete globalThis.location;
    else globalThis.location = location;
  }
}
