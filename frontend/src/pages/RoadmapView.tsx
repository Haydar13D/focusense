import { useAppStore } from '../store/useAppStore'
import { useNavigate } from 'react-router-dom'

export default function RoadmapView() {
  const roadmap = useAppStore(state => state.roadmap)
  const navigate = useNavigate()

  if (!roadmap) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl text-[var(--color-text-muted)]">Belum ada roadmap.</h2>
        <button onClick={() => navigate('/')} className="mt-4 text-[var(--color-primary)] underline">Kembali ke Upload</button>
      </div>
    )
  }

  const completedCount = roadmap.topics.filter(t => t.completed).length
  const progress = Math.round((completedCount / roadmap.topics.length) * 100) || 0

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-[var(--color-primary)] bg-clip-text text-transparent">
            Roadmap Belajarmu
          </h1>
          <p className="text-[var(--color-text-muted)] mt-1">Sumber: {roadmap.source_filename}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-[var(--color-primary)]">{progress}%</p>
          <p className="text-sm text-[var(--color-text-muted)]">Selesai</p>
        </div>
      </div>

      <div className="w-full bg-black/40 rounded-full h-3 mb-10 overflow-hidden">
        <div 
          className="bg-[var(--color-primary)] h-3 rounded-full transition-all duration-500" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="grid gap-6">
        {roadmap.topics.map((topic, index) => (
          <div 
            key={topic.id} 
            className={`p-6 rounded-2xl border transition-all ${
              topic.completed 
                ? 'bg-[var(--color-surface)]/50 border-[var(--color-primary)]/30 opacity-70' 
                : 'bg-[var(--color-surface)] border-white/5 hover:border-[var(--color-primary)]/50 shadow-lg'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-8 h-8 rounded-full bg-black/30 flex items-center justify-center font-bold text-sm text-[var(--color-primary)]">
                    {index + 1}
                  </span>
                  <h2 className="text-xl font-bold">{topic.title}</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    topic.difficulty === 'mudah' ? 'bg-green-500/20 text-green-300' :
                    topic.difficulty === 'sedang' ? 'bg-yellow-500/20 text-yellow-300' :
                    'bg-red-500/20 text-red-300'
                  }`}>
                    {topic.difficulty.toUpperCase()}
                  </span>
                </div>
                <p className="text-[var(--color-text-muted)] mt-2 mb-4">
                  {topic.description}
                </p>
                <div className="bg-black/20 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-[var(--color-primary)] mb-2">Key Questions:</h4>
                  <ul className="list-disc pl-5 text-sm text-gray-300 space-y-1">
                    {topic.key_questions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between h-full min-h-[120px]">
                <div className="text-sm font-medium text-gray-400 bg-black/30 px-3 py-1 rounded-full flex items-center">
                  ⏱ {topic.estimated_minutes} min
                </div>
                
                <button 
                  onClick={() => navigate(`/session/${topic.id}`)}
                  className={`mt-6 px-6 py-2 rounded-xl font-semibold transition-all ${
                    topic.completed
                      ? 'bg-transparent border border-[var(--color-primary)] text-[var(--color-primary)]'
                      : 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white shadow-lg shadow-[var(--color-primary)]/20 hover:scale-105'
                  }`}
                >
                  {topic.completed ? 'Review Ulang' : 'Mulai Belajar'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
