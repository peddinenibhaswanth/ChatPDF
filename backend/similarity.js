function dot(a, b) {
  let sum = 0
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i]
  }
  return sum
}

function norm(a) {
  return Math.sqrt(dot(a, a))
}

function cosineSimilarity(a, b) {
  const na = norm(a)
  const nb = norm(b)
  if (na === 0 || nb === 0) return 0
  return dot(a, b) / (na * nb)
}

module.exports = {
  cosineSimilarity,
}
