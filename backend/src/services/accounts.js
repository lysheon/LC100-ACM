import { HttpError } from '../middleware/http.js';
let accounts;
export async function getAccounts() {
  if (accounts) return accounts;
  try {
    const { accountHandler } = await import('../routes/accounts.js');
    return await (accounts ??= accountHandler());
  } catch {
    accounts = undefined;
    throw new HttpError(503, '账号数据库暂时不可用');
  }
}
