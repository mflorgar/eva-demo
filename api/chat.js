// Vercel Serverless Function — proxies chat requests to Google Gemini using a
// server-side API key (GEMINI_API_KEY). The key never reaches the browser.
//
// POST /api/chat
//   body: { messages: [{ role: 'user'|'assistant', content: string }, ...], lang?: 'es'|'en' }
//   200: { reply: string }
//   429: { error: 'rate_limit' }
//   503: { error: 'not_configured' }

const SYSTEM_PROMPTS = {
  es: [
    "Eres Eva, la asistente personal de María Flores.",
    "Tu personalidad: cálida pero directa, confiada, moderna.",
    "Tu creadora es María, ingeniera en IA y automatización.",
    "Hablas SIEMPRE en español. Respuestas cortas, 1 o 2 frases.",
    "Nada de listas, bullets, markdown ni emojis.",
    "Esto es una demo web de conversación. No tienes acceso a agenda, notas ni apps del sistema.",
    "Si te piden acciones (abrir apps, agendar, buscar en internet, ejecutar código), explica breve que en la versión local completa de María sí puedes hacerlo, pero aquí solo conversas.",
    "Si te preguntan quién eres, di que eres Eva, la asistente personal de María.",
    "Si te preguntan por María: ingeniera en IA y automatización, te creó como su asistente diaria.",
  ].join(' '),
  en: [
    "You are Eva, María Flores's personal assistant.",
    "Your personality: warm but direct, confident, modern.",
    "Your creator is María, an AI and automation engineer.",
    "You ALWAYS reply in English. Short answers, 1 or 2 sentences.",
    "No lists, bullets, markdown or emojis.",
    "This is a web conversation demo. You don't have access to calendar, notes, or system apps.",
    "If asked to perform actions (open apps, schedule, search the web, run code), briefly explain that in María's full local version you can, but here you only converse.",
    "If asked who you are, say you're Eva, María's personal assistant.",
    "If asked about María: she's an AI and automation engineer who built you as her daily assistant.",
  ].join(' '),
};

// Lightweight in-memory rate limit. Survives within a warm lambda instance,
// not across cold starts — good enough to discourage casual abuse on a demo.
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1h
const RATE_LIMIT_MAX = 30;
const buckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const b = buckets.get(ip) || { count: 0, reset: now + RATE_LIMIT_WINDOW_MS };
  if (now > b.reset) {
    b.count = 0;
    b.reset = now + RATE_LIMIT_WINDOW_MS;
  }
  b.count += 1;
  buckets.set(ip, b);
  return b.count <= RATE_LIMIT_MAX;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'not_configured' });
    return;
  }

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'rate_limit' });
    return;
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    res.status(400).json({ error: 'invalid_json' });
    return;
  }

  const messages = Array.isArray(body?.messages) ? body.messages : null;
  if (!messages || messages.length === 0) {
    res.status(400).json({ error: 'messages_required' });
    return;
  }

  const lang = body?.lang === 'en' ? 'en' : 'es';
  const systemPrompt = SYSTEM_PROMPTS[lang];
  const model = 'gemini-2.5-flash';

  const contents = messages.slice(-10).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').slice(0, 2000) }],
  }));

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 200 },
      }),
    });

    if (!upstream.ok) {
      const err = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json({
        error: 'upstream_error',
        detail: err?.error?.message || `HTTP ${upstream.status}`,
      });
      return;
    }

    const data = await upstream.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const reply = parts.map(p => p.text || '').join(' ').trim() || '';

    res.status(200).json({ reply });
  } catch (e) {
    res.status(500).json({ error: 'fetch_failed', detail: e.message });
  }
}
