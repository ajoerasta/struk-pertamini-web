import { useEffect, useState } from 'react'

export default function Splash({ onDone }) {
  const [slideUp, setSlideUp] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setSlideUp(true), 1500)
    const t2 = setTimeout(() => onDone(), 2100)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [onDone])

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden flex items-center justify-center bg-black"
      style={{
        transform: slideUp ? 'translateY(-100%)' : 'translateY(0)',
        transition: 'transform 0.6s cubic-bezier(0.65, 0, 0.35, 1)',
      }}
    >
      <div className="flex items-center gap-3 animate-pulse">
        <span className="font-black text-white text-3xl tracking-wider"
          style={{ textShadow: '0 0 20px rgba(45,212,191,.8)' }}>
          QB APPS
        </span>
        <span className="text-white/60 text-2xl">×</span>
        <img src="./logo-deepseek.png" alt="DeepSeek" className="w-12 h-12 object-contain" />
      </div>
    </div>
  )
}
