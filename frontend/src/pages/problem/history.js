import { submissionHistory } from '../../../../shared/records/learning.js';
import { getLearningState, refreshRecords, user } from '../../services/account.js';
import { mountSubmissionList } from '../../components/submission-list.js';
import { openSubmission } from './submission-detail.js';

export function mountHistory(workspace) {
  const { problem, state, session, $ } = workspace;
  const list = mountSubmissionList($('#console-history-list'), { onOpen });
  let dialog;
  let request = 0;

  function onOpen(item) {
    dialog?.close();
    dialog = openSubmission(workspace, item);
  }

  function entries() {
    const record = getLearningState().problems[problem.id];
    return submissionHistory(record)
      .reverse()
      .sort((a, b) => b.at - a.at);
  }

  function renderProblemHistory() {
    const token = ++request;
    const current = entries();
    list.update(current);
    if (!user) return;
    refreshRecords().then(ok => {
      if (!ok || session.disposed || token !== request || state.consoleTab !== 'history') return;
      const next = entries();
      if (JSON.stringify(current) !== JSON.stringify(next)) list.update(next);
    });
  }

  function openFromLink() {
    const params = new URLSearchParams(session.routeAtMount.split('?')[1]);
    const id = params.get('submission');
    if (!id && !params.has('history')) return;
    history.replaceState(null, '', '#/problem/' + problem.id);
    session.routeAtMount = location.hash;
    workspace.mobile.showMobileTab('result');
    workspace.console.setConsoleTab('history');
    const item = id && entries().find(entry => entry.submission?.id === id);
    if (item) onOpen(item);
  }

  return { renderProblemHistory, openFromLink, dispose: () => dialog?.close() };
}
