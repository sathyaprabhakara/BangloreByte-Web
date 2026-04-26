const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export async function askQuestion(question: string, locality: string) {
  const res = await fetch(`${BASE}/v1/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, locality: locality.toLowerCase() })
  })
  if (!res.ok) throw new Error('API error')
  return res.json()
}
