function normalizeNewlines(text) {
  return (text || '').replace(/\r\n/g, '\n')
}

function chunkText(text, options) {
  const opts = options || {}
  const maxChars = opts.maxChars || 2000
  const overlapChars = opts.overlapChars || 200

  const clean = normalizeNewlines(text).trim()
  if (!clean) return []

  const paragraphs = clean.split(/\n\n+/g).map((p) => p.trim()).filter(Boolean)

  const chunks = []
  let current = ''

  for (const p of paragraphs) {
    if (!current) {
      current = p
      continue
    }

    // If adding this paragraph is still small enough, add it.
    if ((current + '\n\n' + p).length <= maxChars) {
      current += '\n\n' + p
      continue
    }

    // Push current chunk
    chunks.push(current)

    // Start next chunk with overlap
    const overlap = current.slice(Math.max(0, current.length - overlapChars))
    current = overlap + '\n\n' + p

    // If current got too big (very long paragraph), hard cut.
    while (current.length > maxChars * 1.5) {
      chunks.push(current.slice(0, maxChars))
      current = current.slice(maxChars - overlapChars)
    }
  }

  if (current) chunks.push(current)

  // Final cleanup
  return chunks.map((c) => c.trim()).filter(Boolean)
}

module.exports = {
  chunkText,
}
