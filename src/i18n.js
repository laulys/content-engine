/**
 * Interface translations (EN/ES). This is UI language only — the language
 * of the generated strategy is a separate concern, chosen in the brief
 * ("Output language") and enforced by the prompt.
 *
 * Static elements are marked in index.html with:
 *   data-i18n             → textContent
 *   data-i18n-html        → innerHTML (trusted, static dictionary only)
 *   data-i18n-placeholder → placeholder attribute
 * Dynamic strings (rendered by JS) call t() directly.
 */

const STRINGS = {
  en: {
    docTitle: 'Content Engine — AI content-strategy generator',
    brandMeta: 'built by Laura Lys',

    heroLine1: 'A full content strategy.',
    heroLine2: 'From one brief. <em>In one minute.</em>',
    heroSub:
      'Describe the brand. The engine returns content pillars, a tone-of-voice guide and a ready-to-use weekly calendar.',
    marquee: 'PILLARS ×4  ·  TONE OF VOICE  ·  7-DAY CALENDAR  ·  EN / ES / PT  ·  ',

    plateInput: 'Input panel',
    labelBrand: 'Brand name',
    labelSector: 'Product/sector',
    labelAudience: 'Target audience',
    labelObjective: 'Main objective',
    labelTone: 'Desired tone',
    labelChannels: 'Channels',
    labelNotes: 'Notes',
    labelOptional: '(optional)',
    labelLanguage: 'Output language',
    phBrand: 'e.g. Rooted Ceramics',
    phSector: 'e.g. handmade tableware, direct to consumer',
    phAudience: 'e.g. design-conscious home cooks, 28–45, urban',
    phNotes: 'Anything the engine should know: launches, taboos, competitors…',
    objAwareness: 'Brand awareness',
    objCommunity: 'Community growth',
    objLeads: 'Lead generation',
    objSales: 'Direct sales',
    objLaunch: 'Launch a new product',
    toneWarm: 'Warm & close',
    toneExpert: 'Expert & trustworthy',
    toneBold: 'Bold & playful',
    tonePremium: 'Premium & minimal',
    toneInspiring: 'Inspiring & aspirational',
    gaugeLabel: 'Brief',
    gaugeAria: 'Brief completeness: {n} of 4 required fields',
    runButton: 'RUN ENGINE',

    plateMonitor: 'Process monitor',
    phase1: 'READING BRIEF',
    phase2: 'MAPPING AUDIENCE',
    phase3: 'DRAFTING PILLARS',
    phase4: 'CALIBRATING TONE',
    phase5: 'ASSEMBLING WEEK 01',

    outputWord: 'Output',
    batchWord: 'Batch',
    sectionPillars: '01 Content pillars',
    sectionTone: '02 Tone of voice',
    sectionCalendar: '03 Week one — content calendar',
    thDay: 'Day',
    thChannel: 'Channel',
    thIdea: 'Idea & hook',
    thFormat: 'Format',
    doLabel: 'Do',
    dontLabel: 'Don\u2019t',
    copyButton: 'Copy strategy as text',
    copied: 'Copied \u2713',
    copyFailed: 'Copy failed',
    rerunButton: 'Run again',

    plateFault: 'Fault',
    retryButton: 'Run again',
    errRequired: 'Brand name, product/sector and target audience are required.',
    errChannels: 'Select at least one channel.',
    errServer: 'The engine hit an unexpected fault. Run it again.',
    errNetwork: 'Could not reach the engine. Check your connection and run it again.',

    txtHeader: 'CONTENT ENGINE — STRATEGY',
    txtGenerated: 'Generated',
    txtAdjectives: 'Adjectives',
    txtIdea: 'Idea',
    txtHook: 'Hook',

    footerLine:
      'CONTENT ENGINE — an experiment from the lab of Laura Lys · <a href="https://github.com/laulys">github.com/laulys</a>',
  },

  es: {
    docTitle: 'Content Engine — generador de estrategias de contenido con IA',
    brandMeta: 'creado por Laura Lys',

    heroLine1: 'Una estrategia de contenido completa.',
    heroLine2: 'De un solo brief. <em>En un minuto.</em>',
    heroSub:
      'Describe la marca. El motor devuelve pilares de contenido, una guía de tono de voz y un calendario semanal listo para usar.',
    marquee: 'PILARES ×4  ·  TONO DE VOZ  ·  CALENDARIO DE 7 DÍAS  ·  EN / ES / PT  ·  ',

    plateInput: 'Panel de entrada',
    labelBrand: 'Nombre de la marca',
    labelSector: 'Producto/sector',
    labelAudience: 'Público objetivo',
    labelObjective: 'Objetivo principal',
    labelTone: 'Tono deseado',
    labelChannels: 'Canales',
    labelNotes: 'Notas',
    labelOptional: '(opcional)',
    labelLanguage: 'Idioma del resultado',
    phBrand: 'p. ej. Rooted Ceramics',
    phSector: 'p. ej. vajilla artesanal, venta directa',
    phAudience: 'p. ej. cocineros caseros con gusto por el diseño, 28–45, urbanos',
    phNotes: 'Todo lo que el motor deba saber: lanzamientos, tabúes, competidores…',
    objAwareness: 'Notoriedad de marca',
    objCommunity: 'Crecimiento de comunidad',
    objLeads: 'Generación de leads',
    objSales: 'Venta directa',
    objLaunch: 'Lanzar un producto nuevo',
    toneWarm: 'Cercano y cálido',
    toneExpert: 'Experto y fiable',
    toneBold: 'Atrevido y divertido',
    tonePremium: 'Premium y minimalista',
    toneInspiring: 'Inspirador y aspiracional',
    gaugeLabel: 'Brief',
    gaugeAria: 'Estado del brief: {n} de 4 campos obligatorios',
    runButton: 'INICIAR MOTOR',

    plateMonitor: 'Monitor de proceso',
    phase1: 'LEYENDO BRIEF',
    phase2: 'MAPEANDO AUDIENCIA',
    phase3: 'REDACTANDO PILARES',
    phase4: 'CALIBRANDO TONO',
    phase5: 'ENSAMBLANDO SEMANA 01',

    outputWord: 'Salida',
    batchWord: 'Lote',
    sectionPillars: '01 Pilares de contenido',
    sectionTone: '02 Tono de voz',
    sectionCalendar: '03 Semana uno — calendario de contenido',
    thDay: 'Día',
    thChannel: 'Canal',
    thIdea: 'Idea y hook',
    thFormat: 'Formato',
    doLabel: 'Haz',
    dontLabel: 'Evita',
    copyButton: 'Copiar estrategia como texto',
    copied: 'Copiado \u2713',
    copyFailed: 'Error al copiar',
    rerunButton: 'Volver a ejecutar',

    plateFault: 'Fallo',
    retryButton: 'Volver a ejecutar',
    errRequired: 'El nombre de la marca, el producto/sector y el público objetivo son obligatorios.',
    errChannels: 'Selecciona al menos un canal.',
    errServer: 'El motor ha fallado inesperadamente. Vuelve a ejecutarlo.',
    errNetwork: 'No se pudo contactar con el motor. Revisa tu conexión y vuelve a ejecutarlo.',

    txtHeader: 'CONTENT ENGINE — ESTRATEGIA',
    txtGenerated: 'Generada',
    txtAdjectives: 'Adjetivos',
    txtIdea: 'Idea',
    txtHook: 'Hook',

    footerLine:
      'CONTENT ENGINE — un experimento del laboratorio de Laura Lys · <a href="https://github.com/laulys">github.com/laulys</a>',
  },
};

const STORAGE_KEY = 'ce-ui-lang';

let currentLang = localStorage.getItem(STORAGE_KEY) === 'es' ? 'es' : 'en';

/** Translate one key in the current language (EN fallback for safety). */
export function t(key) {
  return STRINGS[currentLang][key] ?? STRINGS.en[key] ?? key;
}

export function getLang() {
  return currentLang;
}

/** Re-paint every marked element with the current language's strings. */
export function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.title = t('docTitle');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
}

/** Switch UI language, persist it, and repaint. */
export function setLang(lang) {
  currentLang = lang === 'es' ? 'es' : 'en';
  localStorage.setItem(STORAGE_KEY, currentLang);
  applyTranslations();
  document.querySelectorAll('.lang-button').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === currentLang));
  });
}
