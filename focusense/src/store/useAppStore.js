import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Returns today's date as "YYYY-MM-DD" */
const todayStr = () => new Date().toISOString().slice(0, 10)

/** Days between two "YYYY-MM-DD" strings */
const daysBetween = (a, b) => {
  const msPerDay = 86_400_000
  return Math.round((new Date(b) - new Date(a)) / msPerDay)
}

// ── Store ─────────────────────────────────────────────────────────────────────

const useAppStore = create(
  persist(
    (set, get) => ({

      // ════════════════════════════════════════════════
      // 1. ROADMAP
      // ════════════════════════════════════════════════

      /** @type {null | { id: string, source_filename: string, created_at: string, topics: Topic[] }} */
      roadmap: null,

      setRoadmap: (roadmap) => set({ roadmap }),

      clearRoadmap: () => set({ roadmap: null }),

      /**
       * Mark a topic as done or undone.
       * @param {string} topicId
       * @param {boolean} completed
       */
      updateTopicComplete: (topicId, completed) =>
        set((state) => {
          if (!state.roadmap) return {}
          return {
            roadmap: {
              ...state.roadmap,
              topics: state.roadmap.topics.map((t) =>
                t.id === topicId ? { ...t, completed } : t
              ),
            },
          }
        }),

      // ════════════════════════════════════════════════
      // 2. ACTIVE SESSION
      // ════════════════════════════════════════════════

      /**
       * @type {null | { topicId: string, startedAt: string, events: SessionEvent[] }}
       */
      activeSession: null,

      /**
       * @param {string} topicId
       */
      startSession: (topicId) =>
        set({
          activeSession: {
            topicId,
            startedAt: new Date().toISOString(),
            events: [],
          },
        }),

      /**
       * Append a detection event to the active session.
       * @param {{ type: string, timestamp: number, confidence: number }} event
       */
      addSessionEvent: (event) =>
        set((state) => {
          if (!state.activeSession) return {}
          return {
            activeSession: {
              ...state.activeSession,
              events: [...state.activeSession.events, event],
            },
          }
        }),

      /**
       * End the current session:
       *   - Compute focus score
       *   - Save to sessionHistory
       *   - Update streak
       *   - Clear activeSession
       */
      endSession: () => {
        const { activeSession, sessionHistory, updateStreak } = get()
        if (!activeSession) return

        const endedAt = new Date().toISOString()
        const durationMs = new Date(endedAt) - new Date(activeSession.startedAt)
        const durationMinutes = Math.round(durationMs / 60_000)

        // Derive detection counts
        const events = activeSession.events
        const posture_alerts   = events.filter((e) => e.type === 'bad_posture').length
        const phone_detections = events.filter((e) => e.type === 'phone_detected').length
        const distance_alerts  = events.filter((e) => e.type === 'too_close').length
        const absent_events    = events.filter((e) => e.type === 'user_absent').length

        // Simple focus score: start at 100, deduct per distraction
        const rawScore =
          100 -
          posture_alerts   * 2 -
          phone_detections * 5 -
          distance_alerts  * 1 -
          absent_events    * 3
        const focus_score = Math.max(0, Math.min(100, rawScore))

        const finishedSession = {
          id: crypto.randomUUID(),
          topicId:          activeSession.topicId,
          startedAt:        activeSession.startedAt,
          endedAt,
          durationMinutes,
          focus_score,
          posture_alerts,
          phone_detections,
          distance_alerts,
          absent_events,
          events,
        }

        set({
          sessionHistory: [finishedSession, ...sessionHistory],
          activeSession: null,
        })

        updateStreak()
      },

      // ════════════════════════════════════════════════
      // 3. SESSION HISTORY (persisted)
      // ════════════════════════════════════════════════

      /** @type {FinishedSession[]} */
      sessionHistory: [],

      clearHistory: () => set({ sessionHistory: [] }),

      // ════════════════════════════════════════════════
      // 4. STREAK
      // ════════════════════════════════════════════════

      streak: 0,
      lastStudyDate: null,

      /**
       * Called automatically at end of each session.
       * - Same day as last study → no change (already counted)
       * - 1 day gap → increment streak
       * - > 1 day gap → reset streak to 1
       */
      updateStreak: () => {
        const { lastStudyDate, streak } = get()
        const today = todayStr()

        if (!lastStudyDate) {
          // First ever session
          set({ streak: 1, lastStudyDate: today })
          return
        }

        const gap = daysBetween(lastStudyDate, today)

        if (gap === 0) {
          // Already studied today — just refresh lastStudyDate (no-op on streak)
          return
        } else if (gap === 1) {
          // Consecutive day
          set({ streak: streak + 1, lastStudyDate: today })
        } else {
          // Broke the streak
          set({ streak: 1, lastStudyDate: today })
        }
      },
    }),

    {
      name: 'focusense-storage',
      // Only persist these keys; activeSession is intentionally excluded
      // so a browser refresh during a session resets gracefully.
      partialize: (state) => ({
        roadmap:        state.roadmap,
        sessionHistory: state.sessionHistory,
        streak:         state.streak,
        lastStudyDate:  state.lastStudyDate,
      }),
    }
  )
)

export default useAppStore
