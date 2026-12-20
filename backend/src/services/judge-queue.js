import { availableParallelism } from 'node:os';
import { hosted, HttpError } from '../middleware/http.js';
const defaultConcurrency = hosted ? Math.max(1, Math.min(2, availableParallelism())) : 2;
const maxConcurrentJobs = Math.max(1, Number(process.env.LC100_JUDGE_CONCURRENCY) || defaultConcurrency);
const maxQueuedJobs = Math.max(0, Number(process.env.LC100_JUDGE_MAX_QUEUE ?? 16));
let activeJobs = 0;
const judgeQueue = [];

export function acquireJudgeSlot(signal) {
  if (activeJobs < maxConcurrentJobs) {
    activeJobs++;
    return Promise.resolve();
  }
  if (judgeQueue.length >= maxQueuedJobs) {
    return Promise.reject(new HttpError(429, '判题队列已满，请稍后重试'));
  }
  return new Promise((resolve, reject) => {
    const waiter = { resolve, reject };
    const onAbort = () => {
      const idx = judgeQueue.indexOf(waiter);
      if (idx !== -1) judgeQueue.splice(idx, 1);
      reject(signal.reason || new Error('判题请求已取消'));
    };
    if (signal.aborted) return onAbort();
    signal.addEventListener('abort', onAbort, { once: true });
    waiter.cleanup = () => signal.removeEventListener('abort', onAbort);
    judgeQueue.push(waiter);
  });
}

export function releaseJudgeSlot() {
  const next = judgeQueue.shift();
  if (next) {
    next.cleanup?.();
    next.resolve();
  } else {
    activeJobs = Math.max(0, activeJobs - 1);
  }
}


export function judgeStatus() {
  return { mode: hosted ? 'sandbox' : 'local', activeJobs, queuedJobs: judgeQueue.length };
}
