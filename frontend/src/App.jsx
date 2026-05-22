import { useState } from 'react'
import './App.css'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

function App() {
  const [file, setFile] = useState(null)
  const [docId, setDocId] = useState('')
  const [uploadStatus, setUploadStatus] = useState('')

  const [question, setQuestion] = useState('')
  const [lastQuestion, setLastQuestion] = useState('')
  const [answer, setAnswer] = useState('')

  const [loading, setLoading] = useState(false)

  async function uploadPdf() {
    try {
      setAnswer('')
      setLastQuestion('')

      if (!file) {
        setUploadStatus('Please choose a PDF file first.')
        return
      }

      if (file.type !== 'application/pdf') {
        setUploadStatus('Only PDF is supported right now.')
        return
      }

      setUploadStatus('Uploading and indexing...')
      setLoading(true)

      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) {
        setUploadStatus(data?.error || 'Upload failed')
        return
      }

      setDocId(data.docId)
      setUploadStatus(`Uploaded: ${data.filename} (chunks: ${data.chunkCount})`)
    } catch (err) {
      setUploadStatus(err?.message || 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  async function askQuestion() {
    try {
      if (!docId) {
        setAnswer('Upload a PDF first.')
        return
      }

      const q = question.trim()
      if (!q) {
        setAnswer('Type a question first.')
        return
      }

      setLoading(true)
      setLastQuestion(q)
      setQuestion('')
      setAnswer('Thinking...')

      const res = await fetch(`${API_BASE}/api/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docId,
          question: q,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setAnswer(data?.error || 'Request failed')
        return
      }

      setAnswer(data.answer)
    } catch (err) {
      setAnswer(err?.message || 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <h1>ChatPDF</h1>
      <p className="sub">Upload a text PDF and ask questions.</p>

      <div className="box">
        <h2>1) Upload PDF</h2>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          disabled={loading}
        />
        <button onClick={uploadPdf} disabled={loading}>
          Upload
        </button>
        <p className="status">{uploadStatus}</p>
        {docId ? <p className="small">docId: {docId}</p> : null}
      </div>

      <div className="box">
        <h2>2) Ask</h2>
        <input
          type="text"
          placeholder="Ask something about the PDF..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (!loading) askQuestion()
            }
          }}
          disabled={loading}
        />
        <button onClick={askQuestion} disabled={loading}>
          Ask
        </button>

        <h3>Answer</h3>
        <div className="answer">{lastQuestion ? `Q: ${lastQuestion}\n\nA: ${answer}` : answer}</div>
      </div>
    </div>
  )
}

export default App
