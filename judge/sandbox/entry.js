// 该入口只由一次性判题沙箱启动。标准输入和输出传递一份提交。
import { judgeLocally, maxBodyBytes, validSubmission } from '../runners/local.js';
import { cp } from 'node:fs/promises';

const chunks = [];
let size = 0;
for await (const chunk of process.stdin) {
  size += chunk.length;
  if (size > maxBodyBytes) throw new Error('判题请求过大');
  chunks.push(chunk);
}
const job = JSON.parse(Buffer.concat(chunks).toString('utf8'));
if (!validSubmission(job)) throw new Error('判题请求无效');
if (job.lang === 'go' && process.env.LC100_GO_CACHE_SEED) {
  // Each job gets a writable copy of the prepared standard library cache.
  await cp(process.env.LC100_GO_CACHE_SEED, process.env.GOCACHE, { recursive: true });
}
const result = await judgeLocally(job, AbortSignal.timeout(115000));
process.stdout.write(JSON.stringify(result));
