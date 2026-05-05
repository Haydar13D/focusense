import { NavLink, useNavigate } from 'react-router-dom'
import useAppStore from '../../store/useAppStore'
import { Cpu, Trash2 } from 'lucide-react'

export default function Navbar() {
  const roadmap = useAppStore((s) => s.roadmap)
  const clearRoadmap = useAppStore((s) => s.clearRoadmap)
  const navigate = useNavigate()

  const handleReset = () => {
    clearRoadmap()
    navigate('/')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-muted/30 bg-dark/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Cpu size={16} className="text-dark" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            Focu<span className="text-primary">Sense</span>
          </span>
        </NavLink>

        {/* Nav links */}
        <nav className="flex items-center gap-6 text-sm font-medium">
          {roadmap && (
            <>
              <NavLink
                to="/roadmap"
                className={({ isActive }) =>
                  isActive ? 'text-primary' : 'text-white/60 hover:text-white transition-colors'
                }
              >
                Roadmap
              </NavLink>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 text-white/40 hover:text-red-400 transition-colors text-xs"
                title="Reset roadmap"
              >
                <Trash2 size={13} />
                Reset
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
