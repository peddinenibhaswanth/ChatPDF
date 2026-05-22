const { cosineSimilarity } = require('./similarity')

// Session-only storage.
// If you restart the backend, everything is lost.
const documents = new Map()

function addDocument(docId, doc) {
  documents.set(docId, doc)
}

function getDocument(docId) {
  return documents.get(docId)
}

function searchTopChunks(docId, questionEmbedding, topK) {
  const doc = getDocument(docId)
  if (!doc) return []

  const results = []
  for (const chunk of doc.chunks) {
    const score = cosineSimilarity(questionEmbedding, chunk.embedding)
    results.push({
      chunkIndex: chunk.chunkIndex,
      text: chunk.text,
      score,
    })
  }

  results.sort((a, b) => b.score - a.score)
  return results.slice(0, topK)
}

module.exports = {
  addDocument,
  getDocument,
  searchTopChunks,
}
