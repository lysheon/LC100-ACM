import { createConnection } from 'node:net';
import { HttpError } from '../../backend/src/middleware/http.js';

export async function judgeInSandbox(job, signal) {
  const socket = createConnection({
    path: process.env.LC100_JUDGE_SOCKET || '/run/lc100-judge.sock',
    signal,
  });
  const chunks = [];
  let size = 0;
  try {
    socket.end(JSON.stringify(job));
    for await (const chunk of socket) {
      size += chunk.length;
      if (size > 8 * 1024 * 1024) throw new HttpError(413, '本次提交的总输出超出限制');
      chunks.push(chunk);
    }
    const result = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (
      !result ||
      typeof result !== 'object' ||
      (!Array.isArray(result.runs) && !result.compileError && !result.environmentError)
    ) {
      throw new Error('invalid response');
    }
    return result;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(503, '隔离判题服务暂时不可用，请稍后重试');
  } finally {
    socket.destroy();
  }
}
