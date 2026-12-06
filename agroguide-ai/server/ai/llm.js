// Thin Claude wrapper (plain fetch, no SDK). Returns null when no key so callers can fall back to rules.
const cfg = require('../config');
exports.available = () => !!cfg.anthropicKey;
exports.ask = async function ({ system, messages, maxTokens = 900, json = false }) {
  if (!cfg.anthropicKey) return null;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': cfg.anthropicKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: cfg.anthropicModel, max_tokens: maxTokens, system, messages })
  });
  if (!r.ok) throw new Error('LLM error ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  const text = (j.content || []).map(c => c.text || '').join('').trim();
  if (!json) return text;
  const m = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  try { return JSON.parse(m ? m[0] : text); } catch { return null; }
};
