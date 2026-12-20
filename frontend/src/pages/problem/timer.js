export function mountTimer(workspace) {
  const { $ } = workspace;
  // 做题计时器
  const timerToggle = $('#timer-toggle');
  const timerDisplay = $('#timer-display');
  const timerReset = $('#timer-reset');
  let timerSec = 0;
  let timerInterval = null;

  function renderTimer() {
    const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
    const s = String(timerSec % 60).padStart(2, '0');
    timerDisplay.textContent = `${m}:${s}`;
    timerToggle.setAttribute('aria-pressed', String(Boolean(timerInterval)));
    timerToggle.setAttribute(
      'aria-label',
      timerDisplay.textContent + (timerInterval ? ' 暂停计时' : ' 开始计时'),
    );
    timerToggle.classList.toggle('running', Boolean(timerInterval));
    timerReset.hidden = timerSec === 0;
  }
  timerToggle.addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    } else {
      timerInterval = setInterval(() => {
        timerSec += 1;
        renderTimer();
      }, 1000);
    }
    renderTimer();
  });
  timerReset.addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerSec = 0;
    renderTimer();
  });

  function dispose() {
    if (timerInterval) clearInterval(timerInterval);
  }

  function pause() {
    if (!timerInterval) return;
    clearInterval(timerInterval);
    timerInterval = null;
    renderTimer();
  }
  return {
    get seconds() {
      return timerSec;
    },
    pause,
    dispose,
  };
}
