const { PDFParse } = require('pdf-parse')

async function extractPdfText(pdfBuffer) {
  if (!pdfBuffer) return ''

  const parser = new PDFParse({
    // pdf-parse v2 accepts Buffer and converts it internally
    data: pdfBuffer,
  })

  try {
    const result = await parser.getText()
    return result?.text || ''
  } finally {
    // cleanup worker/resources
    await parser.destroy().catch(() => {})
  }
}

module.exports = {
  extractPdfText,
}
