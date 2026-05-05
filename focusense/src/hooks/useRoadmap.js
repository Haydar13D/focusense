import { useState, useCallback } from 'react'
import useAppStore from '../store/useAppStore'
import { parseSyllabus } from '../lib/api'

/**
 * Custom hook for uploading a syllabus PDF and getting a roadmap back.
 * Usage:
 *   const { isLoading, error, upload } = useRoadmap()
 *   upload(file)  →  sets roadmap in global store, returns roadmap
 */
export function useRoadmap() {
  const setRoadmap = useAppStore((s) => s.setRoadmap)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const upload = useCallback(
    async (file) => {
      if (!file) return
      setIsLoading(true)
      setError(null)
      try {
        const { roadmap } = await parseSyllabus(file)
        setRoadmap(roadmap)
        return roadmap
      } catch (err) {
        const msg =
          err?.response?.data?.detail ||
          err?.message ||
          'Gagal memproses silabus. Coba lagi.'
        setError(msg)
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [setRoadmap]
  )

  return { isLoading, error, upload }
}
