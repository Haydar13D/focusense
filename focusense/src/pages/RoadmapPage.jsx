import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronDown, RotateCcw } from 'lucide-react'
import useAppStore from '../store/useAppStore'

// ── Animation variants ────────────────────────────────────────────────────────

const cardVariant = {
  hidden: { opacity: 0, y: 20 },
  show:   (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
}

const DIFFICULTY = {
  mudah:  { label: 'Mudah',  bg: '#16a34a22', border: '#22c55e55', text: '#22c55e' },
  sedang: { label: 'Sedang', bg: '#ca8a0422', border: '#eab30855', text: '#eab308' },
  sulit:  { label: 'Sulit',  bg: '#dc262622', border: '#ef444455', text: '#ef4444' },
}

// ── Sub-components ────────────────────────────────────────────────────────────

function DifficultyBadge({ level }) {
  const d = DIFFICULTY[level] ?? DIFFICULTY.sedang
  return (
    <span
      className="text-[11px] font-semibold px-3 py-1 rounded-full shrink-0"
      style={{ background: d.bg, border: `1px solid ${d.border}`, color: d.text }}
    >
      {d.label}
    </span>
  )
}

function KeyQuestions({ questions }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-3">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v) }}
        className="flex items-center gap-2 text-xs font-medium text-white/40 hover:text-white/70 transition-colors"
      >
        <span>💡 Pertanyaan Kunci</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={14} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="questions"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ul className="mt-3 flex flex-col gap-2">
              {questions.map((q, i) => (
                <li
                  key={i}
                  className="text-xs italic text-white/50 px-4 py-2.5 rounded-lg"
                  style={{ background: '#1C1C28', border: '1px solid #3A3A5250' }}
                >
                  {q}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function TopicCard({ topic, index, isLast, onStart, onRepeat }) {
  const completed = topic.completed
  const numStr    = String(topic.order ?? index + 1).padStart(2, '0')

  return (
    <div className="relative flex gap-5">
      {/* Left column: number + connector line */}
      <div className="flex flex-col items-center shrink-0">
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 relative"
          style={{
            background:  completed ? '#0FFF8F15' : '#1C1C28',
            border:      `2px solid ${completed ? '#0FFF8F55' : '#3A3A52'}`,
          }}
        >
          {completed ? (
            <span style={{ fontSize: '18px' }}>✅</span>
          ) : (
            <span
              className="font-display font-bold text-sm"
              style={{ color: '#0FFF8F' }}
            >
              {numStr}
            </span>
          )}
        </div>
        {!isLast && (
          <div
            className="flex-1 mt-2"
            style={{ width: '1px', minHeight: '24px', borderLeft: '2px dashed #3A3A5260' }}
          />
        )}
      </div>

      {/* Right: card */}
      <motion.div
        custom={index}
        variants={cardVariant}
        initial="hidden"
        animate="show"
        className="flex-1 mb-4 p-5 rounded-2xl transition-all duration-300"
        style={{
          background:  '#12121A',
          border:      `1px solid ${completed ? 'rgba(15,255,143,0.30)' : '#3A3A52'}`,
          opacity:     completed ? 0.72 : 1,
        }}
      >
        {/* Top row: title + difficulty */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3
            className="font-display font-bold leading-tight"
            style={{ fontSize: '18px', color: '#fff' }}
          >
            {topic.title}
          </h3>
          <DifficultyBadge level={topic.difficulty} />
        </div>

        {/* Description */}
        <p className="text-white/40 text-sm leading-relaxed mb-1">
          {topic.description}
        </p>

        {/* Key questions (collapsible) */}
        {topic.key_questions?.length > 0 && (
          <KeyQuestions questions={topic.key_questions} />
        )}

        {/* Bottom row */}
        <div className="flex items-center justify-between mt-4 pt-4"
          style={{ borderTop: '1px solid #3A3A5240' }}>
          <span className="text-white/30 text-xs flex items-center gap-1.5">
            ⏱ <span>{topic.estimated_minutes} menit</span>
          </span>

          <div className="flex items-center gap-3">
            {completed ? (
              <>
                <span
                  className="text-xs font-semibold px-3 py-1 rounded-lg"
                  style={{ background: '#0FFF8F15', color: '#0FFF8F', border: '1px solid #0FFF8F30' }}
                >
                  ✅ Selesai
                </span>
                <button
                  onClick={() => onRepeat(topic)}
                  className="text-xs text-white/30 hover:text-white/60 flex items-center gap-1 transition-colors"
                >
                  <RotateCcw size={11} />
                  Ulangi
                </button>
              </>
            ) : (
              <button
                onClick={() => onStart(topic)}
                className="px-4 py-1.5 rounded-lg text-sm font-bold transition-all duration-200"
                style={{ background: '#0FFF8F', color: '#0A0A0F' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(15,255,143,0.35)'
                  e.currentTarget.style.transform  = 'scale(1.04)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'none'
                  e.currentTarget.style.transform  = 'scale(1)'
                }}
              >
                Pelajari Topik →
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function RoadmapPage() {
  const roadmap           = useAppStore((s) => s.roadmap)
  const setRoadmap        = useAppStore((s) => s.setRoadmap)
  const startSession      = useAppStore((s) => s.startSession)
  const updateTopicComplete = useAppStore((s) => s.updateTopicComplete)
  const navigate          = useNavigate()

  // Redirect if no roadmap
  useEffect(() => {
    if (!roadmap) navigate('/', { replace: true })
  }, [roadmap, navigate])

  if (!roadmap) return null

  // ── Calculations ────────────────────────────────────────────────────────────

  const sorted        = [...(roadmap.topics ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const total         = sorted.length
  const completedNum  = sorted.filter((t) => t.completed).length
  const totalMinutes  = sorted.reduce((acc, t) => acc + (t.estimated_minutes ?? 0), 0)
  const progressPct   = total ? Math.round((completedNum / total) * 100) : 0

  // ── Actions ─────────────────────────────────────────────────────────────────

  const handleStart = (topic) => {
    startSession(topic.id)
    navigate(`/session/${topic.id}`)
  }

  const handleRepeat = (topic) => {
    updateTopicComplete(topic.id, false)
    startSession(topic.id)
    navigate(`/session/${topic.id}`)
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen px-4 pt-24 pb-20 max-w-3xl mx-auto">

      {/* Header Actions */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-white/30 hover:text-white/70 text-sm transition-colors"
        >
          <ChevronLeft size={15} />
          Kembali
        </button>

        <button
          onClick={() => {
            setRoadmap(null)
            navigate('/')
          }}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all"
          style={{ border: '1px solid rgba(248,113,113,0.2)' }}
        >
          <RotateCcw size={12} />
          Muat ulang silabus
        </button>
      </div>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1
          className="font-display font-bold mb-1"
          style={{ fontSize: 'clamp(28px, 5vw, 40px)' }}
        >
          Roadmap Belajarmu
        </h1>
        <p className="text-white/30 text-sm truncate">
          dari file: {roadmap.source_filename}
        </p>

        {/* Progress bar */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/30 text-xs">Progress belajar</span>
            <span className="text-sm font-semibold" style={{ color: '#0FFF8F' }}>
              {progressPct}% selesai
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ background: '#1C1C28' }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #7B61FF, #0FFF8F)' }}
            />
          </div>
        </div>

        {/* Stat pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          {[
            `${total} Topik`,
            `${completedNum} Selesai`,
            `~${totalMinutes} menit`,
          ].map((label) => (
            <span
              key={label}
              className="text-xs px-3 py-1 rounded-full text-white/50"
              style={{ background: '#1C1C28', border: '1px solid #3A3A52' }}
            >
              {label}
            </span>
          ))}
        </div>
      </motion.div>

      {/* ── Topic list ─────────────────────────────────────────────────────── */}
      {total === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-24 text-center gap-5">
          <span style={{ fontSize: '64px' }}>🗺️</span>
          <p className="text-white/40 text-sm max-w-xs">
            Roadmap kosong. Coba upload ulang silabus yang lebih lengkap.
          </p>
          <button
            onClick={() => navigate('/')}
            className="text-sm font-medium px-5 py-2.5 rounded-xl transition-colors"
            style={{ background: '#1C1C28', border: '1px solid #3A3A52', color: '#fff' }}
          >
            ← Kembali Upload
          </button>
        </div>
      ) : (
        <div>
          {sorted.map((topic, i) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              index={i}
              isLast={i === sorted.length - 1}
              onStart={handleStart}
              onRepeat={handleRepeat}
            />
          ))}
        </div>
      )}
    </div>
  )
}
