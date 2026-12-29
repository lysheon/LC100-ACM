import { judgeLocally, maxBodyBytes, validSubmission } from '../../../judge/runners/local.js';
import { hosted, isSiteRequest, json, readJsonBody } from '../middleware/http.js';
import { judgeInSandbox } from '../../../judge/sandbox/client.js';
import { acquireJudgeSlot, releaseJudgeSlot, judgeStatus } from '../services/judge-queue.js';
import { getAccounts } from '../services/accounts.js';
export async function handleJudge(req, res) {
  if (!isSiteRequest(req)) return json(res, 403, { error: '判题请求来源无效' });
  if (req.method === 'GET') return json(res, 200, judgeStatus());
  if (req.method !== 'POST') return res.writeHead(405, { Allow: 'GET, POST' }).end();
  if (hosted && !(await getAccounts()).currentUser(req))
    return json(res, 401, { error: '请先登录，再使用服务器编译判题' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return json(res, 415, { error: '需要 JSON 请求' });
  const controller = new AbortController();
  res.once('close', () => {
    if (!res.writableEnded) controller.abort();
  });
  const timer = setTimeout(() => controller.abort(new Error('整次判题超时')), 120000);
  let acquired = false;
  try {
    const job = await readJsonBody(req, maxBodyBytes);
    if (!validSubmission(job))
      return json(res, 400, { error: '判题语言、源码或用例无效，最多支持 64 组输入' });
    await acquireJudgeSlot(controller.signal);
    acquired = true;
    const result = hosted
      ? await judgeInSandbox(job, controller.signal)
      : await judgeLocally(job, controller.signal);
    json(res, 200, result);
  } catch (error) {
    if (!res.destroyed)
      json(res, error.status || 500, {
        error: controller.signal.aborted ? '整次判题已中止或超时' : error.message,
      });
  } finally {
    clearTimeout(timer);
    if (acquired) releaseJudgeSlot();
  }
}
