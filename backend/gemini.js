const GEMINI_API_KEY = process.env.GEMINI_API_KEY
const GEMINI_CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || 'gemini-3.5-flash'
const GEMINI_EMBED_MODEL = process.env.GEMINI_EMBED_MODEL || 'gemini-embedding-001'
const GEMINI_TEMPERATURE = Number(process.env.GEMINI_TEMPERATURE || 0.2)
const GEMINI_MAX_OUTPUT_TOKENS = Number(process.env.GEMINI_MAX_OUTPUT_TOKENS || 1024)

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models'

function requireApiKey() {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is missing. Put it in backend/.env')
  }
}

function safeTrim(text, maxChars) {
  if (!text) return ''
  if (text.length <= maxChars) return text
  return text.slice(0, maxChars)
}

async function embedText(text, taskType) {
  requireApiKey()

  const url = `${BASE_URL}/${GEMINI_EMBED_MODEL}:embedContent?key=${GEMINI_API_KEY}`

  // Keep it simple: just send text in parts.text
  const body = {
    content: {
      parts: [{ text: safeTrim(text, 12000) }],
    },
  }

  // For gemini-embedding-001 this is supported and improves retrieval.
  if (taskType) {
    body.taskType = taskType
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const json = await res.json().catch(() => ({}))

  if (!res.ok) {
    const msg = json?.error?.message || 'Gemini embedContent request failed'
    throw new Error(msg)
  }

  const values = json?.embedding?.values
  if (!Array.isArray(values)) {
    throw new Error('Gemini embedding response did not include embedding.values')
  }

  return values
}

function getTextFromGenerateResponse(json) {
  const parts = json?.candidates?.[0]?.content?.parts
  if (!Array.isArray(parts)) return ''

  let out = ''
  for (const p of parts) {
    if (typeof p.text === 'string') out += p.text
  }
  return out
}

async function generateAnswer(question, contextText) {
  requireApiKey()

  const url = `${BASE_URL}/${GEMINI_CHAT_MODEL}:generateContent?key=${GEMINI_API_KEY}`

  const prompt =
    'You are a helpful assistant. Answer ONLY using the CONTEXT.\n' +
    'If the answer is not in the context, say: "I could not find that in the PDF."\n\n' +
    `CONTEXT:\n${contextText}\n\n` +
    `QUESTION:\n${question}\n\n` +
    'ANSWER:'

  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: Number.isFinite(GEMINI_TEMPERATURE) ? GEMINI_TEMPERATURE : 0.2,
      maxOutputTokens: Number.isFinite(GEMINI_MAX_OUTPUT_TOKENS) ? GEMINI_MAX_OUTPUT_TOKENS : 1024,
    },
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const json = await res.json().catch(() => ({}))

  if (!res.ok) {
    const msg = json?.error?.message || 'Gemini generateContent request failed'
    throw new Error(msg)
  }

  const answerText = getTextFromGenerateResponse(json)
  if (!answerText) {
    throw new Error('Gemini response did not include any text')
  }

  return answerText
}

module.exports = {
  embedText,
  generateAnswer,
}
