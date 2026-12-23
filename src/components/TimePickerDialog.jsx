import { useState, useRef, useEffect } from 'react'

export default function TimePickerDialog({ initialHour = 0, initialMinute = 0, initialSecond = 0, onCancel, onOk }) {
  const [mode, setMode] = useState('hour')
  const [hour, setHour] = useState(initialHour)
  const [minute, setMinute] = useState(initialMinute)
  const [second, setSecond] = useState(initialSecond)
  const faceRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const size = 224
  const center = size / 2
  const radius = 96

  function getAngleFromPoint(clientX, clientY) {
    const rect = faceRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = clientX - cx
    const dy = clientY - cy
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90
    if (angle < 0) angle += 360
    return angle
  }

  function angleToValue(angle) {
    if (mode === 'hour') {
      const h = Math.round(angle / 30) % 12
      return h === 0 ? 12 : h
    } else {
      return Math.round(angle / 6) % 60
    }
  }

  function handleMove(clientX, clientY) {
    const angle = getAngleFromPoint(clientX, clientY)
    const val = angleToValue(angle)
    if (mode === 'hour') {
      if (val === 12) setHour(hour >= 12 ? 0 : 12)
      else setHour(hour >= 12 ? val + 12 : val)
    } else if (mode === 'minute') {
      setMinute(val)
    } else {
      setSecond(val)
    }
  }

  function onTouchStart(e) {
    setDragging(true)
    const t = e.touches[0]
    handleMove(t.clientX, t.clientY)
  }
  function onTouchMove(e) {
    if (!dragging) return
    e.preventDefault()
    const t = e.touches[0]
    handleMove(t.clientX, t.clientY)
  }
  function onTouchEnd() {
    setDragging(false)
    if (mode === 'hour') setMode('minute')
    else if (mode === 'minute') setMode('second')
  }

  function onMouseDown(e) {
    setDragging(true)
    handleMove(e.clientX, e.clientY)
  }
  function onMouseMove(e) {
    if (!dragging) return
    handleMove(e.clientX, e.clientY)
  }
  function onMouseUp() {
    if (!dragging) return
    setDragging(false)
    if (mode === 'hour') setMode('minute')
    else if (mode === 'minute') setMode('second')
  }

  useEffect(() => {
    if (dragging) {
      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
      return () => {
        document.removeEventListener('mousemove', onMouseMove)
        document.removeEventListener('mouseup', onMouseUp)
      }
    }
  }, [dragging])

  function selectValue(n) {
    if (mode === 'hour') {
      if (n === 12) setHour(hour >= 12 ? 0 : 12)
      else setHour(hour >= 12 ? n + 12 : n)
      setMode('minute')
    } else if (mode === 'minute') {
      setMinute(n)
      setMode('second')
    } else {
      setSecond(n)
    }
  }

  const innerNumbers = mode === 'hour'
    ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
  const outerNumbers = mode === 'hour'
    ? [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
    : null

  const active = mode === 'hour' ? hour : mode === 'minute' ? minute : second

  // Hand angle
  const handAngle = mode === 'hour'
    ? ((hour % 12) * 30)
    : mode === 'minute'
    ? (minute * 6)
    : (second * 6)

  return (
    <div className="fixed inset-0 z-[300] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
        <div className="bg-purple-400 px-4 py-4">
          <div className="flex items-baseline justify-center gap-1 text-white">
            <button onClick={() => setMode('hour')}
              className={`text-5xl font-light ${mode === 'hour' ? '' : 'opacity-50'}`}>
              {String(hour).padStart(2, '0')}
            </button>
            <span className="text-5xl font-light opacity-50">:</span>
            <button onClick={() => setMode('minute')}
              className={`text-5xl font-light ${mode === 'minute' ? '' : 'opacity-50'}`}>
              {String(minute).padStart(2, '0')}
            </button>
            <span className="text-5xl font-light opacity-50">:</span>
            <button onClick={() => setMode('second')}
              className={`text-4xl font-light ${mode === 'second' ? '' : 'opacity-50'}`}>
              {String(second).padStart(2, '0')}
            </button>
          </div>
        </div>

        <div className="relative flex justify-center py-4">
          <div
            ref={faceRef}
            className="relative select-none touch-none"
            style={{ width: size + 'px', height: size + 'px' }}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onMouseDown={onMouseDown}
          >
            <div className="absolute inset-0 rounded-full bg-gray-100" />

            {/* Hand */}
            <div
              className="absolute top-1/2 left-1/2 bg-purple-500 z-10 origin-left pointer-events-none"
              style={{
                width: radius + 'px',
                height: '2px',
                transform: `rotate(${handAngle - 90}deg)`
              }}
            />

            <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-purple-500 rounded-full -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none" />

            {/* Inner numbers */}
            {innerNumbers.map((n, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180)
              const x = center + Math.cos(angle) * (radius * 0.7)
              const y = center + Math.sin(angle) * (radius * 0.7)
              const isActive = mode === 'hour' ? (hour % 12 === (n === 12 ? 0 : n)) : active === n
              return (
                <button
                  key={`inner-${n}`}
                  onClick={() => selectValue(n)}
                  className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium -translate-x-1/2 -translate-y-1/2 pointer-events-none ${
                    isActive ? 'bg-purple-500 text-white' : 'text-gray-900'
                  }`}
                  style={{ left: x, top: y }}
                >
                  {n}
                </button>
              )
            })}

            {/* Outer numbers */}
            {outerNumbers && outerNumbers.map((n, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180)
              const x = center + Math.cos(angle) * (radius * 0.95)
              const y = center + Math.sin(angle) * (radius * 0.95)
              const isActive = hour === n
              return (
                <button
                  key={`outer-${n}`}
                  onClick={() => selectValue(n)}
                  className={`absolute w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium -translate-x-1/2 -translate-y-1/2 pointer-events-none ${
                    isActive ? 'bg-purple-500 text-white' : 'text-gray-700'
                  }`}
                  style={{ left: x, top: y }}
                >
                  {n === 0 ? '00' : n}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-4 pb-4">
          <button onClick={onCancel} className="px-4 py-2 text-purple-600 font-medium">BATAL</button>
          <button onClick={() => onOk(hour, minute, second)} className="px-4 py-2 text-purple-600 font-medium">OKE</button>
        </div>
      </div>
    </div>
  )
}
