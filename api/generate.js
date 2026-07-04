/**
 * POST /api/generate — the only server-side code in the project.
 *
 * Receives a brief, calls the Anthropic API, returns a parsed strategy.
 * The API key lives exclusively here (process.env.ANTHROPIC_API_KEY),
 * so it can never appear in the client bundle.
 */
import { buildPrompt } from './prompt.js';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';

const VALID_CHANNELS = ['Instagram', 'TikTok', 'LinkedIn', 'Blog/SEO', 'Newsletter', 'YouTube'];
const VALID_LANGUAGES = ['en', 'es', 'pt'];

/**
 * Light per-IP cooldown to protect API credits.
 * In-memory is fine here: serverless instances are short-lived, so this is a
 * soft limit, not a security boundary — exactly what a demo tool needs.
 */
const COOLDOWN_MS = 15_000;
const lastRequestByIp = new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  // --- Config check (clear message in dev instead of a cryptic 500) ---
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Server is not configured: ANTHROPIC_API_KEY is missing. Add it to .env (see .env.example) and restart `vercel dev`.',
    });
  }

  // --- Rate limit ---
  const ip = (req.headers['x-forwarded-for'] || 'local').toString().split(',')[0].trim();
  const last = lastRequestByIp.get(ip) || 0;
  const now = Date.now();
  if (now - last < COOLDOWN_MS) {
    const wait = Math.ceil((COOLDOWN_MS - (now - last)) / 1000);
    return res.status(429).json({ error: `The engine is cooling down. Try again in ${wait}s.` });
  }
  lastRequestByIp.set(ip, now);

  // --- Validate the brief (mirror of client-side validation; never trust the client) ---
  const brief = sanitizeBrief(req.body);
  if (!brief) {
    return res.status(400).json({ error: 'Invalid brief: brand name, sector, audience and at least one channel are required.' });
  }

  // --- Call Claude ---
  try {
    const response = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2048,
        messages: [{ role: 'user', content: buildPrompt(brief) }],
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error('Anthropic API error:', response.status, detail);
      return res.status(502).json({ error: 'The engine hit an upstream error. Run it again.' });
    }

    const data = await response.json();
    const text = data?.content?.[0]?.text;
    if (!text) {
      return res.status(502).json({ error: 'The engine returned an empty batch. Run it again.' });
    }

    const strategy = parseStrategy(text);
    if (!strategy) {
      console.error('Unparseable model output:', text.slice(0, 500));
      return res.status(502).json({ error: 'The engine produced a malformed batch. Run it again.' });
    }

    return res.status(200).json({ strategy });
  } catch (err) {
    console.error('Generation failed:', err);
    return res.status(500).json({ error: 'The engine stalled unexpectedly. Run it again.' });
  }
}

/**
 * Validate and normalise the incoming brief.
 * Returns a clean brief object, or null if required fields are missing.
 */
function sanitizeBrief(body) {
  if (!body || typeof body !== 'object') return null;

  const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const brand = str(body.brand, 100);
  const sector = str(body.sector, 200);
  const audience = str(body.audience, 300);
  const channels = Array.isArray(body.channels)
    ? body.channels.filter((c) => VALID_CHANNELS.includes(c))
    : [];

  if (!brand || !sector || !audience || channels.length === 0) return null;

  return {
    brand,
    sector,
    audience,
    channels,
    objective: str(body.objective, 40) || 'awareness',
    tone: str(body.tone, 40) || 'warm',
    notes: str(body.notes, 500),
    language: VALID_LANGUAGES.includes(body.language) ? body.language : 'en',
  };
}

/**
 * Parse the model's response into a strategy object.
 * Defensive on purpose: strips accidental ``` fences, then validates that the
 * structure we render actually exists. Returns null on any failure so the
 * handler can respond with a clean, retryable error.
 */
function parseStrategy(text) {
  // Strip markdown fences the model may add despite instructions.
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return null;
  }

  const validShape =
    Array.isArray(parsed?.pillars) &&
    parsed.pillars.length > 0 &&
    Array.isArray(parsed?.calendar) &&
    parsed.calendar.length > 0 &&
    parsed?.tone &&
    typeof parsed.tone === 'object';

  return validShape ? parsed : null;
}
