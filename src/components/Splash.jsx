import { useEffect, useState } from 'react'

export default function Splash({ onDone }) {
  const [shrink, setShrink] = useState(false)
  const [fade, setFade] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setShrink(true), 600)
    const t2 = setTimeout(() => setFade(true), 1400)
    const t3 = setTimeout(() => onDone(), 2200)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onDone])

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden pointer-events-none transition-opacity duration-700"
      style={{
        opacity: fade ? 0 : 1,
        background: 'radial-gradient(circle at 20% 10%, #5b21b6 0%, transparent 45%), radial-gradient(circle at 80% 90%, #3b0764 0%, transparent 50%), linear-gradient(160deg, #0b0614 0%, #050507 60%, #000 100%)',
      }}
    >
      <div
        className="absolute rounded-full transition-all duration-1000"
        style={{
          left: shrink ? 34 : '50%',
          top: shrink ? 32 : '50%',
          width: shrink ? 50 : 220,
          height: shrink ? 50 : 220,
          transform: shrink ? 'none' : 'translate(-50%, -50%)',
          background: 'radial-gradient(circle, rgba(139,92,246,.55) 0%, transparent 70%)',
          filter: shrink ? 'blur(8px)' : 'blur(20px)',
          transitionTimingFunction: 'cubic-bezier(.65,0,.35,1)',
        }}
      />

      <div
        className="absolute font-black text-white select-none transition-all duration-1000"
        style={{
          left: shrink ? 20 : '50%',
          top: shrink ? 18 : '50%',
          transform: shrink ? 'none' : 'translate(-50%, -50%)',
          fontSize: shrink ? 26 : 96,
          letterSpacing: shrink ? 1 : 6,
          textShadow: shrink
            ? '0 0 10px rgba(168,85,247,.8)'
            : '0 0 24px rgba(168,85,247,.9), 0 0 60px rgba(124,58,237,.6)',
          transitionTimingFunction: 'cubic-bezier(.65,0,.35,1)',
          zIndex: 10,
        }}
      >
        QB
      </div>
    </div>
  )
}
