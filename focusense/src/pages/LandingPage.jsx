import { useState, useCallback, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { Loader2, CheckCircle2, AlertCircle, FileText } from 'lucide-react'
import useAppStore from '../store/useAppStore'
import { parseSyllabus } from '../lib/api'

// ── Animation variants ────────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

const fadeIn = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.5 } },
}

const stagger = (delayChildren = 0.1) => ({
  hidden: {},
  show:   { transition: { staggerChildren: delayChildren } },
})

const slideLeft = {
  hidden: { opacity: 0, x: -30 },
  show:   { opacity: 1, x: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

// ── Scroll-triggered wrapper ──────────────────────────────────────────────────

function InView({ children, variants = stagger(), className = '' }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px 0px' })
  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={isInView ? 'show' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ── HOW IT WORKS card data ────────────────────────────────────────────────────

const HOW_CARDS = [
  {
    num: '01',
    icon: '📤',
    title: 'Upload Silabus',
    desc: 'Upload PDF silabus atau modul kamu. AI langsung breakdown jadi topik-topik terstruktur.',
  },
  {
    num: '02',
    icon: '🗺️',
    title: 'Dapat Roadmap',
    desc: 'AI bikin urutan belajar yang logis, lengkap sama estimasi waktu dan pertanyaan kunci per topik.',
  },
  {
    num: '03',
    icon: '🎯',
    title: 'Belajar + Dipantau',
    desc: 'Kamera aktif selama sesi. AI temenin kamu, ingatkan kalau postur jelek atau HP kebuka.',
  },
]

const FEATURES = [
  'Kamera Guardian — deteksi postur, jarak, dan HP real-time',
  'AI Companion — kayak kakak tingkat yang selalu siap jawab pertanyaan',
  'Report Card — skor fokus dan postur setiap akhir sesi',
  '100% Private — semua proses kamera di browser kamu, tidak ada yang dikirim ke server',
]

// ── Main component ────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [file, setFile]           = useState(null)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const [validationError, setValidationError] = useState(null)

  const setRoadmap = useAppStore((s) => s.setRoadmap)
  const navigate   = useNavigate()

  const uploadRef = useRef(null)

  // Auto-dismiss API error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [error])

  // Scroll to upload zone when CTA is clicked
  const scrollToUpload = () =>
    uploadRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  // ── Dropzone ────────────────────────────────────────────────────────────────

  const onDrop = useCallback((accepted, rejected) => {
    setValidationError(null)
    
    // Check for dropzone rejections first
    if (rejected.length > 0) {
      setValidationError("Hanya file PDF yang diterima ya!")
      return
    }

    const selected = accepted[0]
    if (!selected) return

    // Manual size validation (10MB)
    if (selected.size > 10 * 1024 * 1024) {
      setValidationError("File-nya kegedean nih, maksimal 10MB")
      return
    }

    setFile(selected)
    setError(null)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: loading,
  })

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleAnalyse = async () => {
    if (!file || loading) return
    setLoading(true)
    setError(null)
    try {
      const { roadmap } = await parseSyllabus(file)
      setRoadmap(roadmap)
      navigate('/roadmap')
    } catch (err) {
      setError(err.message || 'Waduh, gagal analisa PDF-nya. Coba lagi ya!')
    } finally {
      setLoading(false)
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen overflow-x-hidden">
      
      {/* Loading Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-dark/80 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-6">
              {/* Spinner */}
              <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
              <div className="text-center">
                <h2 className="font-display text-2xl font-bold text-white mb-2">Lagi dianalisa...</h2>
                <p className="font-body text-white/50">AI lagi baca silabusmu, sebentar ya 🧠</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── SECTION 1 — Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
        {/* Radial glow background */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div
            style={{
              width: '800px',
              height: '800px',
              background: 'radial-gradient(circle, rgba(123,97,255,0.07) 0%, transparent 70%)',
            }}
          />
        </div>

        <motion.div
          variants={stagger(0.15)}
          initial="hidden"
          animate="show"
          className="relative z-10 text-center max-w-4xl mx-auto flex flex-col items-center"
        >
          {/* Badge */}
          <motion.div variants={fadeIn}>
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide mb-8"
              style={{ border: '1px solid #0FFF8F44', color: '#0FFF8F', background: '#0FFF8F0D' }}
            >
              🎓 AI Study Guardian
            </span>
          </motion.div>

          {/* Headline line 1 */}
          <motion.h1
            variants={fadeUp}
            className="font-display font-bold leading-tight text-white mb-0"
            style={{ fontSize: 'clamp(40px, 7vw, 72px)' }}
          >
            Belajar Lebih Cerdas,
          </motion.h1>

          {/* Headline line 2 */}
          <motion.h1
            variants={fadeUp}
            className="font-display font-bold leading-tight mb-6"
            style={{ fontSize: 'clamp(40px, 7vw, 72px)', color: '#0FFF8F' }}
          >
            Bukan Lebih Keras.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            className="text-white/50 max-w-xl mb-10 leading-relaxed"
            style={{ fontSize: '18px' }}
          >
            Upload silabusmu. FocuSense bangun roadmap belajarmu, jaga fokusmu lewat kamera, dan
            dampingi kamu seperti kakak kelas yang asik.
          </motion.p>

          {/* CTA */}
          <motion.div variants={fadeUp} className="flex flex-col items-center gap-3">
            <button
              id="hero-cta"
              onClick={scrollToUpload}
              className="px-10 py-4 rounded-xl font-bold text-lg transition-all duration-200"
              style={{
                background: '#0FFF8F',
                color: '#0A0A0F',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)'
                e.currentTarget.style.boxShadow = '0 0 32px rgba(15,255,143,0.4)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              Mulai Sekarang →
            </button>
            <span className="text-white/30 text-sm">
              (Gratis. Tanpa daftar. Langsung pakai.)
            </span>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            variants={fadeIn}
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="mt-20 text-white/20 text-xs tracking-widest uppercase"
          >
            ↓ scroll
          </motion.div>
        </motion.div>
      </section>

      {/* ── SECTION 2 — Upload Zone ───────────────────────────────────────── */}
      <section ref={uploadRef} id="upload" className="px-6 pb-28 max-w-2xl mx-auto">
        <InView variants={stagger(0.12)}>
          <motion.h2
            variants={fadeUp}
            className="font-display font-bold text-center mb-10"
            style={{ fontSize: 'clamp(24px, 4vw, 32px)' }}
          >
            Upload Silabusmu
          </motion.h2>

          {/* Dropzone */}
          <motion.div variants={fadeUp}>
            <div
              {...getRootProps()}
              id="dropzone"
              className="rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 select-none"
              style={{
                border: `2px dashed ${isDragActive ? '#0FFF8F' : '#3A3A52'}`,
                background: isDragActive ? 'rgba(15,255,143,0.04)' : '#12121A',
                boxShadow: isDragActive ? '0 0 24px rgba(15,255,143,0.08)' : 'none',
              }}
            >
              <input {...getInputProps()} />

              {file ? (
                /* File selected state */
                <div className="flex flex-col items-center gap-3">
                  <CheckCircle2 size={44} style={{ color: '#0FFF8F' }} />
                  <div>
                    <p className="font-semibold text-white text-base">{file.name}</p>
                    <p className="text-white/40 text-sm mt-0.5">
                      {(file.size / 1024).toFixed(1)} KB · Klik untuk ganti file
                    </p>
                  </div>
                </div>
              ) : isDragActive ? (
                /* Drag active state */
                <div className="flex flex-col items-center gap-3">
                  <span style={{ fontSize: '48px' }}>📄</span>
                  <p className="font-semibold" style={{ color: '#0FFF8F' }}>
                    Lepaskan file di sini!
                  </p>
                </div>
              ) : (
                /* Idle state */
                <div className="flex flex-col items-center gap-4">
                  <span style={{ fontSize: '48px' }}>📄</span>
                  <div>
                    <p className="font-semibold text-white text-base">
                      Drag &amp; drop PDF silabus kamu di sini
                    </p>
                    <p className="text-white/40 text-sm mt-1">Hanya file .pdf yang diterima</p>
                  </div>
                  <div className="flex items-center gap-3 text-white/30 text-sm w-full max-w-xs">
                    <div className="flex-1 h-px bg-white/10" />
                    atau
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                  <span
                    className="px-5 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{ background: '#1C1C28', border: '1px solid #3A3A52', color: '#fff' }}
                  >
                    Pilih File
                  </span>
                </div>
              )}
            </div>
          </motion.div>
          
          {/* Validation Error */}
          <AnimatePresence>
            {validationError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 flex items-center gap-2 justify-center text-xs font-medium text-red-400"
              >
                <AlertCircle size={14} />
                {validationError}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Small helper link */}
          <motion.p variants={fadeUp} className="text-center text-white/25 text-xs mt-3">
            Butuh contoh?{' '}
            <span className="underline cursor-pointer hover:text-white/50 transition-colors">
              Download contoh silabus
            </span>
          </motion.p>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex items-start gap-3 p-4 rounded-xl text-sm"
              style={{ background: '#ff444411', border: '1px solid #ff444430', color: '#ff8080' }}
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              {error}
            </motion.div>
          )}

          {/* Submit button */}
          <motion.div variants={fadeUp} className="mt-5">
            <button
              id="analyse-btn"
              onClick={handleAnalyse}
              disabled={!file || loading}
              className="w-full py-4 rounded-xl font-bold text-base transition-all duration-200 flex items-center justify-center gap-2"
              style={
                !file || loading
                  ? { background: '#1C1C28', color: '#3A3A52', cursor: 'not-allowed', border: '1px solid #3A3A52' }
                  : { background: '#0FFF8F', color: '#0A0A0F' }
              }
              onMouseEnter={(e) => {
                if (!file || loading) return
                e.currentTarget.style.boxShadow = '0 0 28px rgba(15,255,143,0.35)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Lagi dianalisa AI...
                </>
              ) : (
                'Analisa Silabus →'
              )}
            </button>
          </motion.div>
        </InView>
      </section>

      {/* ── SECTION 3 — How It Works ─────────────────────────────────────── */}
      <section className="px-6 pb-28 max-w-6xl mx-auto">
        <InView className="text-center mb-12">
          <motion.h2
            variants={fadeUp}
            className="font-display font-bold"
            style={{ fontSize: 'clamp(24px, 4vw, 32px)' }}
          >
            Gimana Cara Kerjanya?
          </motion.h2>
        </InView>

        <InView variants={stagger(0.1)} className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HOW_CARDS.map((card) => (
            <motion.div
              key={card.num}
              variants={fadeUp}
              className="relative p-6 rounded-2xl flex flex-col gap-4 transition-all duration-200 group"
              style={{ background: '#12121A', border: '1px solid #3A3A52' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#0FFF8F44'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#3A3A52'
              }}
            >
              {/* Number badge */}
              <span
                className="font-display font-bold text-xs tracking-widest"
                style={{ color: '#0FFF8F' }}
              >
                {card.num}
              </span>
              <span style={{ fontSize: '36px' }}>{card.icon}</span>
              <h3 className="font-display font-bold text-lg text-white">{card.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">{card.desc}</p>
            </motion.div>
          ))}
        </InView>
      </section>

      {/* ── SECTION 4 — Features Highlight ───────────────────────────────── */}
      <section className="px-6 pb-28 max-w-6xl mx-auto">
        <InView className="text-center mb-12">
          <motion.h2
            variants={fadeUp}
            className="font-display font-bold"
            style={{ fontSize: 'clamp(24px, 4vw, 32px)' }}
          >
            Yang Bikin FocuSense Beda
          </motion.h2>
        </InView>

        <InView
          variants={stagger(0.1)}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
        >
          {/* Left — animated visual placeholder */}
          <motion.div
            variants={fadeUp}
            className="rounded-2xl overflow-hidden"
            style={{ background: '#12121A', border: '1px solid #3A3A52', aspectRatio: '4/3' }}
          >
            <div
              className="w-full h-full flex items-center justify-center relative"
              style={{ background: 'linear-gradient(135deg, #12121A 0%, #1C1C28 50%, #12121A 100%)' }}
            >
              {/* Animated gradient blob */}
              <motion.div
                animate={{
                  background: [
                    'radial-gradient(circle at 30% 40%, rgba(123,97,255,0.15) 0%, transparent 60%)',
                    'radial-gradient(circle at 70% 60%, rgba(15,255,143,0.10) 0%, transparent 60%)',
                    'radial-gradient(circle at 30% 40%, rgba(123,97,255,0.15) 0%, transparent 60%)',
                  ],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0"
              />
              <div className="relative z-10 text-center px-8">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ fontSize: '64px' }}
                >
                  🎓
                </motion.div>
                <p className="text-white/30 text-sm mt-4 font-medium">
                  AI Study Guardian
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right — feature list */}
          <motion.ul variants={stagger(0.12)} className="flex flex-col gap-5">
            {FEATURES.map((feat, i) => (
              <motion.li
                key={i}
                variants={slideLeft}
                className="flex items-start gap-4 p-5 rounded-xl transition-all"
                style={{ background: '#12121A', border: '1px solid #3A3A52' }}
              >
                <span
                  className="shrink-0 mt-0.5 font-bold text-lg"
                  style={{ color: '#0FFF8F' }}
                >
                  ✦
                </span>
                <span className="text-white/70 text-sm leading-relaxed">{feat}</span>
              </motion.li>
            ))}
          </motion.ul>
        </InView>
      </section>

      {/* ── SECTION 5 — Footer ───────────────────────────────────────────── */}
      <footer className="border-t pb-12 pt-10 text-center px-6"
        style={{ borderColor: '#3A3A5230' }}>
        <p className="text-white/20 text-sm">
          FocuSense — dibuat dengan ❤️ untuk pelajar Indonesia
        </p>
      </footer>

    </div>
  )
}
