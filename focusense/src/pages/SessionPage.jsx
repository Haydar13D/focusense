import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Construction } from 'lucide-react'
import useAppStore from '../store/useAppStore'

export default function SessionPage() {
  const activeSession = useAppStore((s) => s.activeSession)
  const navigate = useNavigate()

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md"
      >
        <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center mx-auto mb-6">
          <Construction size={28} className="text-accent" />
        </div>

        <h1 className="font-display text-3xl font-bold mb-3">
          {activeSession?.title ?? 'Sesi Belajar'}
        </h1>
        <p className="text-white/40 text-sm leading-relaxed mb-8">
          Fitur Study Session (Camera Guardian + AI Companion) sedang dalam pengembangan.
          Akan hadir di Phase 2! 🚀
        </p>

        <button
          onClick={() => navigate('/roadmap')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface2 border border-muted/40 text-sm font-medium hover:border-primary/50 hover:text-primary transition-all"
        >
          <ArrowLeft size={15} />
          Kembali ke Roadmap
        </button>
      </motion.div>
    </main>
  )
}
