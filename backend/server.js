const path = require('path')
const crypto = require('crypto')

require('dotenv').config({
  path: path.join(__dirname, '.env'),
})

const express = require('express')
const cors = require('cors')
const multer = require('multer')

const { extractPdfText } = require('./pdfText')
const { chunkText } = require('./chunkText')
const { embedText, generateAnswer } = require('./gemini')
const { addDocument, getDocument, searchTopChunks } = require('./memoryStore')

const PORT = Number(process.env.PORT || 5000)
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const app = express()

app.use(
  cors({
    origin: FRONTEND_ORIGINS,
  })
)

app.use(express.json({ limit: '1mb' }))

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB
  },
})

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({
        error: 'Only PDF is supported for now (images/OCR later).',
      })
    }

    const pdfText = await extractPdfText(req.file.buffer)

    if (!pdfText || pdfText.trim().length === 0) {
      return res.status(400).json({
        error:
          'Could not read text from this PDF. It may be a scanned PDF (OCR not enabled yet).',
      })
    }

    const chunks = chunkText(pdfText, { maxChars: 2000, overlapChars: 200 })

    // Simple protection so we don\'t create too many embedding calls.
    const maxChunks = 60
    const finalChunks = chunks.slice(0, maxChunks)

    const docId = crypto.randomUUID()

    const embeddedChunks = []
    for (let i = 0; i < finalChunks.length; i++) {
      const text = finalChunks[i]
      const embedding = await embedText(text, 'RETRIEVAL_DOCUMENT')

      embeddedChunks.push({
        chunkIndex: i,
        text,
        embedding,
      })
    }

    addDocument(docId, {
      docId,
      filename: req.file.originalname,
      createdAt: Date.now(),
      chunks: embeddedChunks,
    })

    res.json({
      docId,
      filename: req.file.originalname,
      chunkCount: embeddedChunks.length,
      note: chunks.length > maxChunks ? 'PDF was long; only first chunks were indexed.' : undefined,
    })
  } catch (err) {
    res.status(500).json({ error: err.message || 'Upload failed' })
  }
})

app.post('/api/ask', async (req, res) => {
  try {
    const docId = req.body?.docId
    const question = req.body?.question

    if (!docId) {
      return res.status(400).json({ error: 'docId is required' })
    }

    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'question is required' })
    }

    const doc = getDocument(docId)
    if (!doc) {
      return res.status(404).json({ error: 'Document not found (session-only storage).' })
    }

    const questionEmbedding = await embedText(question, 'RETRIEVAL_QUERY')

    const topChunks = searchTopChunks(docId, questionEmbedding, 6)

    const contextText = topChunks
      .map((c) => `Chunk ${c.chunkIndex}:\n${c.text}`)
      .join('\n\n---\n\n')

    const answer = await generateAnswer(question, contextText)

    res.json({
      answer,
      sources: topChunks.map((c) => ({
        chunkIndex: c.chunkIndex,
        score: Number(c.score.toFixed(4)),
        snippet: c.text.slice(0, 200),
      })),
      filename: doc.filename,
    })
  } catch (err) {
    res.status(500).json({ error: err.message || 'Ask failed' })
  }
})

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`)
})
