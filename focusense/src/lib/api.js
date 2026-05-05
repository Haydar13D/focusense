import axios from 'axios'

// ── Axios Instance ────────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 30000,                   // 30 s — AI calls can be slow
  headers: { 'Content-Type': 'application/json' },
})

// ── Response Interceptor — log all errors ─────────────────────────────────────

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const endpoint = error.config?.url ?? 'unknown endpoint'
    const status   = error.response?.status ?? 'network error'
    let detail   = error.response?.data?.detail ?? error.message

    if (error.code === 'ECONNABORTED') {
      detail = "Silabusnya panjang banget, sabar ya... masih proses 🕐"
    }

    console.error(`[FocuSense API] ${status} on ${endpoint}:`, detail)
    return Promise.reject(error)
  }
)

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Extract a friendly message from an axios error */
const friendlyError = (err) => {
  return (
    err?.response?.data?.detail ??
    err?.message ??
    'Terjadi kesalahan. Coba lagi.'
  )
}

// ── API Functions ─────────────────────────────────────────────────────────────

/**
 * Parse a PDF syllabus and return a Learning Roadmap from AI.
 *
 * @param {File} file
 * @returns {Promise<{ roadmap: { id: string, source_filename: string, created_at: string, topics: Topic[] } }>}
 */
export async function parseSyllabus(file) {
  const formData = new FormData()
  formData.append('file', file)

  try {
    const { data } = await api.post('/parse-syllabus', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data                          // { roadmap: { ... } }
  } catch (err) {
    throw new Error(friendlyError(err))
  }
}

/**
 * Send a message to the AI Companion (context-aware chat).
 *
 * @param {string}  message
 * @param {string}  currentTopic            - title of the active topic
 * @param {Array<{ role: 'user'|'assistant', content: string }>} conversationHistory
 * @returns {Promise<{ reply: string }>}
 */
export async function sendChat(message, currentTopic, conversationHistory = []) {
  try {
    const { data } = await api.post('/chat', {
      message,
      current_topic:        currentTopic,
      conversation_history: conversationHistory,
    })
    return data                          // { reply: "..." }
  } catch (err) {
    throw new Error(friendlyError(err))
  }
}

/**
 * Get a quick AI explanation for a topic (used on session start).
 *
 * @param {string} topicTitle
 * @param {string} topicDescription
 * @returns {Promise<{ explanation: string }>}
 */
export async function explainTopic(topicTitle, topicDescription) {
  try {
    const { data } = await api.post('/explain-topic', {
      title:       topicTitle,
      description: topicDescription,
    })
    return data                          // { explanation: "..." }
  } catch (err) {
    throw new Error(friendlyError(err))
  }
}

export default api
