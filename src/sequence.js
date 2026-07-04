/**
 * Process monitor: the phase board shown while Claude works.
 * Phases advance WAIT → RUN → OK down the list; a scanner bar sweeps above.
 * Under reduced motion the scanner holds still but the phase states keep
 * updating as text, so progress stays readable.
 */

const PHASE_INTERVAL_MS = 2400;

const panel = document.getElementById('sequence-panel');
const phases = [...document.querySelectorAll('#phase-list .phase')];

let timer = null;

/** Paint one phase row's visual + text state. */
function setPhaseState(row, state) {
  row.classList.toggle('active', state === 'RUN');
  row.classList.toggle('done', state === 'OK');
  row.querySelector('.phase-state').textContent = state;
}

/** Mark phase `index` as running and everything before it as done. */
function activatePhase(index) {
  phases.forEach((row, i) => {
    setPhaseState(row, i < index ? 'OK' : i === index ? 'RUN' : 'WAIT');
  });
}

/** Show the monitor and start advancing phases. */
export function startSequence() {
  let index = 0;
  activatePhase(0);
  panel.hidden = false;

  timer = setInterval(() => {
    // Hold on the last phase rather than looping — a machine doesn't
    // re-read the brief mid-run.
    index = Math.min(index + 1, phases.length - 1);
    activatePhase(index);
  }, PHASE_INTERVAL_MS);
}

/** Stop the monitor and hide the panel. */
export function stopSequence() {
  clearInterval(timer);
  timer = null;
  panel.hidden = true;
}
