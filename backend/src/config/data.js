import { homedir } from 'node:os';
import { join } from 'node:path';
export function defaultDataDirectory() {
  if (process.platform === 'win32')
    return join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'LC100-ACM');
  if (process.platform === 'darwin') return join(homedir(), 'Library', 'Application Support', 'LC100-ACM');
  return join(process.env.XDG_DATA_HOME || join(homedir(), '.local', 'share'), 'LC100-ACM');
}
