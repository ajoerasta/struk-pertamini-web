import { useEffect, useState } from 'react'

export default function Splash({ onDone }) {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 1200) // fade out bg
    const t2 = setTimeout(() => setPhase(2), 2000) // text QB APPS
    const t3 = setTimeout(() => onDone(), 2800)   // done
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onDone])

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden flex items-center justify-center"
      style={{
        background: '#000',
        opacity: phase >= 1 ? 0 : 1,
        transition: 'opacity 0.8s ease',
      }}>
      {/* Phase 0: QB APPS × DeepSeek */}
      {phase < 1 && (
        <div className="flex items-center gap-3 animate-pulse">
          <span className="font-black text-white text-3xl tracking-wider"
            style={{ textShadow: '0 0 20px rgba(45,212,191,.8)' }}>
            QB APPS
          </span>
          <span className="text-white/60 text-2xl">×</span>
          <img src="./logo-deepseek.png" alt="DeepSeek" className="w-12 h-12 object-contain" />
        </div>
      )}
    </div>
  )
}
