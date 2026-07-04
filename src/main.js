/**
 * App bootstrap: wires the input panel, the generation sequence and the
 * output panel together. Holds the only piece of session state: the batch
 * counter, which increments once per successful generation.
 */
import { initForm, setFormBusy } from './form.js';
import { startSequence, stopSequence } from './sequence.js';
import { showOutput, hideOutput, initCopyButton, refreshOutputLanguage } from './output.js';
import { t, getLang, setLang, applyTranslations } from './i18n.js';

const errorPanel = document.getElementById('error-panel');
const errorMessage = document.getElementById('error-message');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior = () => (prefersReducedMotion.matches ? 'auto' : 'smooth');

let batchNumber = 0;
let running = false;

function showError(message) {
  errorMessage.textContent = message;
  errorPanel.hidden = false;
  errorPanel.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
}

function hideError() {
  errorPanel.hidden = true;
}

/** Full generation cycle: brief in, strategy out (or a friendly fault). */
async function generate(brief) {
  if (running) return;
  running = true;

  hideError();
  hideOutput();
  setFormBusy(true);
  startSequence();

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(brief),
    });

    // The API always returns JSON, but guard against proxies/outages that don't.
    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.strategy) {
      // Server messages arrive in English; in Spanish UI show the generic
      // localized fault instead of mixing languages.
      showError(getLang() === 'en' && data?.error ? data.error : t('errServer'));
      return;
    }

    batchNumber += 1;
    showOutput(data.strategy, batchNumber);
  } catch {
    showError(t('errNetwork'));
  } finally {
    stopSequence();
    setFormBusy(false);
    running = false;
  }
}

/** Scroll back to the input panel for another run. */
function runAgain() {
  hideError();
  document.getElementById('brand').focus();
  document.querySelector('.input-panel').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
}

/** Language toggle: repaint static UI and any visible output. */
function initLangToggle() {
  document.querySelectorAll('.lang-button').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === getLang()));
    btn.addEventListener('click', () => {
      setLang(btn.dataset.lang);
      refreshOutputLanguage();
    });
  });
}

applyTranslations();
initLangToggle();
initForm(generate);
initCopyButton();
document.getElementById('rerun-button').addEventListener('click', runAgain);
document.getElementById('retry-button').addEventListener('click', runAgain);
