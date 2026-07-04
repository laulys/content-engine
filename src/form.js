/**
 * Input panel: brief collection, validation, and the needle-dial gauge.
 * The dial tracks the 4 required inputs (brand, sector, audience, ≥1 channel);
 * the RUN button stays locked until the needle hits the last tick.
 */

import { t } from './i18n.js';

const REQUIRED_TEXT_FIELDS = ['brand', 'sector', 'audience'];

/** Arc length of the dial's semicircle path (radius 40 → π·40). */
const DIAL_ARC_LENGTH = 125.7;

const form = document.getElementById('brief-form');
const runButton = document.getElementById('run-button');
const dialFill = document.getElementById('dial-fill');
const needleGroup = document.getElementById('needle-group');
const gaugeReadout = document.getElementById('gauge-readout');
const formError = document.getElementById('form-error');

let wasArmed = false;

/** Count how many of the 4 required inputs are complete. */
function completedCount() {
  let count = 0;
  for (const name of REQUIRED_TEXT_FIELDS) {
    if (form.elements[name].value.trim()) count += 1;
  }
  if (form.querySelectorAll('input[name="channels"]:checked').length > 0) count += 1;
  return count;
}

/** Sync dial fill, needle angle, ticks, readout and button lock. */
function updateGauge() {
  const done = completedCount();
  const ratio = done / 4;

  // Fill the arc and swing the needle from -90° (empty) to +90° (full)
  dialFill.style.strokeDashoffset = String(DIAL_ARC_LENGTH * (1 - ratio));
  needleGroup.style.transform = `rotate(${-90 + ratio * 180}deg)`;

  // Light the ticks up to the current level
  for (let i = 0; i <= 4; i += 1) {
    document.getElementById(`tick-${i}`).classList.toggle('lit', i <= done);
  }

  gaugeReadout.textContent = `${done}/4`;
  runButton.disabled = done < 4;
  document.getElementById('gauge').setAttribute('aria-label', t('gaugeAria').replace('{n}', String(done)));

  // One-shot arming pulse the moment the brief becomes complete
  const armed = done === 4;
  if (armed && !wasArmed) {
    runButton.classList.remove('armed');
    void runButton.offsetWidth; // restart the animation if re-armed
    runButton.classList.add('armed');
  }
  wasArmed = armed;

  if (armed) hideFormError();
}

export function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

export function hideFormError() {
  formError.hidden = true;
}

/** Read the current brief from the form as a plain object. */
export function readBrief() {
  const channels = [...form.querySelectorAll('input[name="channels"]:checked')].map((el) => el.value);
  return {
    brand: form.elements.brand.value.trim(),
    sector: form.elements.sector.value.trim(),
    audience: form.elements.audience.value.trim(),
    objective: form.elements.objective.value,
    tone: form.elements.tone.value,
    channels,
    notes: form.elements.notes.value.trim(),
    language: form.elements.language.value,
  };
}

/** Validate the brief; returns a localized error string or null if valid. */
export function validateBrief(brief) {
  if (!brief.brand || !brief.sector || !brief.audience) {
    return t('errRequired');
  }
  if (brief.channels.length === 0) {
    return t('errChannels');
  }
  return null;
}

/** Wire up gauge updates and the submit handler. */
export function initForm(onSubmit) {
  form.addEventListener('input', updateGauge);
  form.addEventListener('change', updateGauge);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const brief = readBrief();
    const error = validateBrief(brief);
    if (error) {
      showFormError(error);
      return;
    }
    hideFormError();
    onSubmit(brief);
  });
  updateGauge();
}

/** Lock or unlock the panel while the engine runs. */
export function setFormBusy(busy) {
  runButton.disabled = busy || completedCount() < 4;
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.disabled = busy;
  });
}
