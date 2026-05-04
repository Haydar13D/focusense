import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Topic {
  id: string
  title: string
  description: string
  estimated_minutes: number
  difficulty: "mudah" | "sedang" | "sulit"
  key_questions: string[]
  order: number
  completed: boolean
}

export interface Roadmap {
  id: string
  source_filename: string
  created_at: string
  topics: Topic[]
}

interface AppState {
  roadmap: Roadmap | null
  setRoadmap: (roadmap: Roadmap) => void
  clearRoadmap: () => void
  markTopicCompleted: (topicId: string) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      roadmap: null,
      setRoadmap: (roadmap) => set({ roadmap }),
      clearRoadmap: () => set({ roadmap: null }),
      markTopicCompleted: (topicId) => set((state) => {
        if (!state.roadmap) return state
        
        return {
          roadmap: {
            ...state.roadmap,
            topics: state.roadmap.topics.map(t => 
              t.id === topicId ? { ...t, completed: true } : t
            )
          }
        }
      })
    }),
    {
      name: 'focusense-storage', // name of the item in the storage (must be unique)
    }
  )
)
