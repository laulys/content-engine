/**
 * PROMPT v1.0 — the system prompt for Content Engine.
 *
 * This file is versioned deliberately: the prompt IS the product.
 * Every constraint below exists to make the output (a) machine-parseable
 * and (b) genuinely useful to a marketer, not generic AI filler.
 *
 * Change log:
 *   v1.0 — initial release. Strict minified JSON, 4 pillars, 7-day calendar.
 */

/** Human-readable labels for the objective select values. */
const OBJECTIVES = {
  awareness: 'Brand awareness',
  community: 'Community growth',
  leads: 'Lead generation',
  sales: 'Direct sales',
  launch: 'Launch a new product',
};

/** Human-readable labels for the tone select values. */
const TONES = {
  warm: 'Warm & close',
  expert: 'Expert & trustworthy',
  bold: 'Bold & playful',
  premium: 'Premium & minimal',
  inspiring: 'Inspiring & aspirational',
};

/** Output languages the engine can write in. */
const LANGUAGES = {
  en: 'English',
  es: 'Spanish (Español)',
  pt: 'Portuguese (Português)',
};

/**
 * Build the full prompt for one brief.
 *
 * @param {object} brief - validated brief from the frontend
 * @param {string} brief.brand     - brand name
 * @param {string} brief.sector    - product / sector
 * @param {string} brief.audience  - target audience
 * @param {string} brief.objective - key of OBJECTIVES
 * @param {string} brief.tone      - key of TONES
 * @param {string[]} brief.channels - selected channels (1–6)
 * @param {string} [brief.notes]   - optional free-text notes
 * @param {string} brief.language  - key of LANGUAGES
 * @returns {string} the complete user prompt sent to Claude
 */
export function buildPrompt(brief) {
  const objective = OBJECTIVES[brief.objective] || brief.objective;
  const tone = TONES[brief.tone] || brief.tone;
  const language = LANGUAGES[brief.language] || 'English';
  const channels = brief.channels.join(', ');

  // The prompt is assembled in blocks:
  //   1. Role + task        — anchors Claude as a strategist, not a chatbot.
  //   2. The brief          — the user's actual input, clearly delimited.
  //   3. Output contract    — the exact JSON shape, shown as a literal example.
  //   4. Hard rules         — numbered constraints; each fixes a known failure mode.
  return `You are a senior content strategist. Produce a content strategy for the brand described below.

## THE BRIEF
- Brand name: ${brief.brand}
- Product / sector: ${brief.sector}
- Target audience: ${brief.audience}
- Main objective: ${objective}
- Desired tone: ${tone}
- Channels to use: ${channels}
${brief.notes ? `- Additional notes: ${brief.notes}` : ''}

## OUTPUT FORMAT
Respond with ONLY minified JSON in exactly this shape — no markdown fences, no preamble, no trailing text:
{"pillars":[{"n":"pillar name","d":"one-sentence description"}],"tone":{"adjectives":["a","b","c"],"do":"one guideline sentence","dont":"one thing to avoid"},"calendar":[{"day":"Mon","channel":"...","idea":"specific post idea","format":"Reel/Carousel/Post/Article/Email","hook":"opening line"}]}

## RULES
1. Exactly 4 pillars. Not 3, not 5. (Four is enough to cover a strategy without diluting it.)
2. Exactly 7 calendar entries, one per day, "day" values in order: Mon, Tue, Wed, Thu, Fri, Sat, Sun.
3. Every calendar "channel" must be one of: ${channels}. Never invent a channel the brand did not select.
4. Every idea must be specific to ${brief.brand} and its audience — reference the actual product, sector or audience pain point. Generic ideas like "share a tip" or "behind the scenes" without brand context are a failure.
5. Choose each "format" appropriately for its channel (e.g. Reel/Carousel for Instagram, Article for Blog/SEO, Email for Newsletter).
6. The "hook" is the literal opening line of the post, written to stop the scroll — not a description of a hook.
7. Keep every field short: pillar descriptions and guidelines one sentence; ideas under 20 words; hooks under 15 words.
8. "tone.adjectives" is exactly 3 adjectives that define the voice.
9. Write ALL text values in ${language}. Keys stay in English; "day" values stay Mon–Sun.
10. Output raw JSON only. If you output anything else, the machine reading you will fail.`;
}
