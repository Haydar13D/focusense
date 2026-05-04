import { useState } from 'react'
import { useAppStore, type Roadmap } from '../store/useAppStore'
import { useNavigate } from 'react-router-dom'

export default function UploadSyllabus() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const setRoadmap = useAppStore(state => state.setRoadmap)
  const navigate = useNavigate()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])
      setError(null)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError("Silakan pilih file PDF terlebih dahulu.")
      return
    }

    setLoading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('http://localhost:8000/parse-syllabus', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Gagal memproses silabus. Pastikan backend menyala dan file valid.")
      }

      const data = await response.json()
      setRoadmap(data.roadmap as Roadmap)
      navigate('/roadmap')
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan yang tidak diketahui.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto mt-20 p-8 bg-[var(--color-surface)] rounded-2xl shadow-xl border border-white/5">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-[var(--color-primary)] to-blue-400 bg-clip-text text-transparent">
          Belajar Lebih Cerdas, Bukan Lebih Keras
        </h1>
        <p className="text-[var(--color-text-muted)] text-lg">
          Upload silabus, slide, atau modulmu. Biarkan AI kami yang menyusun Roadmap belajarnya.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-[var(--color-primary)]/40 rounded-xl bg-black/20 transition-all hover:border-[var(--color-primary)]">
        <div className="mb-6 text-[var(--color-primary)]">
          <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        
        <label className="cursor-pointer bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white px-6 py-3 rounded-full font-semibold transition-colors">
          Pilih File PDF
          <input 
            type="file" 
            accept=".pdf" 
            className="hidden" 
            onChange={handleFileChange}
          />
        </label>
        
        {file && (
          <div className="mt-4 text-sm text-[var(--color-text-muted)] bg-black/30 px-4 py-2 rounded-lg flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {file.name}
          </div>
        )}
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-center">
          {error}
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <button 
          onClick={handleUpload}
          disabled={!file || loading}
          className={`px-10 py-4 rounded-xl font-bold text-lg flex items-center transition-all ${
            (!file || loading) 
              ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
              : 'bg-white text-[var(--color-background)] hover:scale-105 shadow-[0_0_20px_rgba(139,92,246,0.3)]'
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Memproses AI...
            </>
          ) : (
            'Buat Roadmap Belajarku'
          )}
        </button>
      </div>
    </div>
  )
}
