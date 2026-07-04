/**
 * Output panel: renders the strategy, runs the staggered "machine prints
 * output" reveal, and formats the plain-text export for the clipboard.
 */
import { t, getLang } from './i18n.js';

const REVEAL_STEP_MS = 150;

const panel = document.getElementById('output-panel');
const body = document.getElementById('output-body');
const batchEl = document.getElementById('batch-number');
const timestampEl = document.getElementById('output-timestamp');
const copyButton = document.getElementById('copy-button');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let lastStrategy = null;
let lastBatch = 0;

/** Escape user/model text before inserting into HTML. */
function esc(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

/** Build the output DOM for one strategy. */
function renderStrategy(strategy) {
  const pillars = strategy.pillars
    .map(
      (p, i) => `
      <article class="pillar reveal">
        <span class="pillar-index">${String(i + 1).padStart(2, '0')}</span>
        <h4>${esc(p.n)}</h4>
        <p>${esc(p.d)}</p>
      </article>`
    )
    .join('');

  const adjectives = (strategy.tone.adjectives || [])
    .map((a) => `<span class="tone-chip">${esc(a)}</span>`)
    .join('');

  const calendarRows = strategy.calendar
    .map(
      (entry) => `
      <tr class="reveal">
        <td class="cal-day">${esc(entry.day)}</td>
        <td class="cal-channel">${esc(entry.channel)}</td>
        <td class="cal-idea">${esc(entry.idea)}<span class="cal-hook">&ldquo;${esc(entry.hook)}&rdquo;</span></td>
        <td class="cal-format">${esc(entry.format)}</td>
      </tr>`
    )
    .join('');

  body.innerHTML = `
    <div class="output-section reveal">
      <h3 class="plate plate-sub">${t('sectionPillars')}</h3>
      <div class="pillar-grid">${pillars}</div>
    </div>

    <div class="output-section reveal">
      <h3 class="plate plate-sub">${t('sectionTone')}</h3>
      <div class="tone-block">
        <div class="tone-chips">${adjectives}</div>
        <dl class="tone-rules">
          <div class="tone-rule"><dt>${t('doLabel')}</dt><dd>${esc(strategy.tone.do)}</dd></div>
          <div class="tone-rule"><dt>${t('dontLabel')}</dt><dd>${esc(strategy.tone.dont)}</dd></div>
        </dl>
      </div>
    </div>

    <div class="output-section reveal">
      <h3 class="plate plate-sub">${t('sectionCalendar')}</h3>
      <table class="calendar">
        <thead>
          <tr><th scope="col">${t('thDay')}</th><th scope="col">${t('thChannel')}</th><th scope="col">${t('thIdea')}</th><th scope="col">${t('thFormat')}</th></tr>
        </thead>
        <tbody>${calendarRows}</tbody>
      </table>
    </div>
  `;
}

/**
 * Staggered reveal: sections print in top-to-bottom, calendar rows last.
 * One-time and fast. Under reduced motion everything appears instantly.
 */
function runReveal() {
  const items = body.querySelectorAll('.reveal');
  if (prefersReducedMotion.matches) {
    items.forEach((el) => el.classList.add('revealed'));
    return;
  }
  items.forEach((el, i) => {
    setTimeout(() => el.classList.add('revealed'), i * REVEAL_STEP_MS);
  });
}

/** Display a freshly generated strategy. */
export function showOutput(strategy, batchNumber) {
  lastStrategy = strategy;
  lastBatch = batchNumber;
  batchEl.textContent = `${t('batchWord')} #${String(batchNumber).padStart(3, '0')}`;
  timestampEl.textContent = new Date().toLocaleString(getLang(), {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  renderStrategy(strategy);
  panel.hidden = false;
  runReveal();
  panel.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
}

/**
 * Re-paint the visible output in the current UI language (called after a
 * language switch). No reveal animation: this is a repaint, not a print.
 */
export function refreshOutputLanguage() {
  if (panel.hidden || !lastStrategy) return;
  batchEl.textContent = `${t('batchWord')} #${String(lastBatch).padStart(3, '0')}`;
  renderStrategy(lastStrategy);
  body.querySelectorAll('.reveal').forEach((el) => el.classList.add('revealed'));
}

export function hideOutput() {
  panel.hidden = true;
  body.innerHTML = '';
  lastStrategy = null;
}

/** Format the current strategy as portable plain text (in the UI language). */
function strategyAsText(strategy) {
  const lines = [];
  lines.push(t('txtHeader'));
  lines.push(`${t('txtGenerated')} ${new Date().toLocaleString(getLang())}`);
  lines.push('');
  lines.push(t('sectionPillars').toUpperCase());
  strategy.pillars.forEach((p, i) => lines.push(`${i + 1}. ${p.n} — ${p.d}`));
  lines.push('');
  lines.push(t('sectionTone').toUpperCase());
  lines.push(`${t('txtAdjectives')}: ${(strategy.tone.adjectives || []).join(', ')}`);
  lines.push(`${t('doLabel')}: ${strategy.tone.do}`);
  lines.push(`${t('dontLabel')}: ${strategy.tone.dont}`);
  lines.push('');
  lines.push(t('sectionCalendar').toUpperCase());
  strategy.calendar.forEach((e) => {
    lines.push(`${e.day} · ${e.channel} · ${e.format}`);
    lines.push(`   ${t('txtIdea')}: ${e.idea}`);
    lines.push(`   ${t('txtHook')}: "${e.hook}"`);
  });
  return lines.join('\n');
}

/** Wire up the copy-to-clipboard action with a brief confirmation state. */
export function initCopyButton() {
  copyButton.addEventListener('click', async () => {
    if (!lastStrategy) return;
    try {
      await navigator.clipboard.writeText(strategyAsText(lastStrategy));
      copyButton.textContent = t('copied');
      setTimeout(() => {
        copyButton.textContent = t('copyButton');
      }, 1600);
    } catch {
      copyButton.textContent = t('copyFailed');
    }
  });
}
