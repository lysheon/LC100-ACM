import { bindCodec } from '../../engine/codec.js';
import { runServerScript } from '../../runners/transport.js';
import { pyServerSource } from './source.js';
import { runPythonJob } from './worker.js';

export async function runPython(problem,mode,code,onStatus) {
const tests=mode==='core'?problem.tests:problem.acmTests;
const pyPayload = {
      mode,
      code: mode === 'core' ? bindCodec(problem, 'python', code) : code,
      testsJson: JSON.stringify(tests),
      fname: problem.functionName,
      argSpecJson: JSON.stringify(problem.argSpec || null),
      contractJson: JSON.stringify(problem.judgeContract || null),
      resultKind: problem.resultKind || 'plain',
      design: !!problem.design,
      cname: problem.className || null,
    };
    const raw = await runServerScript('python', pyServerSource(pyPayload), pyPayload.testsJson, onStatus);
    return raw ?? runPythonJob(pyPayload, onStatus);

}
