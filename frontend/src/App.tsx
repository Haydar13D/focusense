import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import UploadSyllabus from './pages/UploadSyllabus'
import RoadmapView from './pages/RoadmapView'

// Placeholder components for Phase 2+
function StudySession() {
  return <div className="p-8 text-center"><h1 className="text-3xl">Study Session (Coming Soon)</h1></div>
}

function ReportCard() {
  return <div className="p-8 text-center"><h1 className="text-3xl">Report Card (Coming Soon)</h1></div>
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="py-4 px-8 border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-blue-500 flex items-center justify-center font-bold text-lg">
              F
            </div>
            <span className="text-xl font-bold tracking-wide">FocuSense</span>
          </div>
        </div>
      </header>
      <main className="flex-1 w-full max-w-6xl mx-auto p-4">
        {children}
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<UploadSyllabus />} />
          <Route path="/roadmap" element={<RoadmapView />} />
          <Route path="/session/:topicId" element={<StudySession />} />
          <Route path="/report" element={<ReportCard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

export default App
