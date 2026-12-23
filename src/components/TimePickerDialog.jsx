import { useState } from 'react'

export default function TimePickerDialog({ initialHour = 0, initialMinute = 0, initialSecond = 0, onCancel, onOk }) {
  const [mode, setMode] = useState('hour') // hour | minute | second
  const [hour, setHour] = useState(initialHour)
  const [minute, setMinute] = useState(initialMinute)
  const [second, setSecond] = useState(initialSecond)

  // Clock face layout
  const radius = 96
  const center = 112
  const numbers = mode === 'hour'
    ? Array.from({ length: 12 }, (_, i) => i === 0 ? 12 : i)
    : Array.from({ length: 12 }, (_, i) => i * 5)

  function selectNumber(n) {
    if (mode === 'hour') {
      // Toggle 12/24 — kalau n <= 12, bisa AM atau PM (kita pakai 24 jam)
      // Mapping: 12→0, 1-11→1-11, 13-24 di ring luar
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

  // inner ring 12, 1-11 + outer ring 00, 13-23
  const innerNumbers = mode === 'hour'
    ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
  const outerNumbers = mode === 'hour'
    ? [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
    : null

  const active = mode === 'hour' ? hour : mode === 'minute' ? minute : second

  return (
    <div className="fixed inset-0 z-[300] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-purple-400 px-4 py-4">
          <div className="flex items-baseline justify-center gap-1 text-white">
            <button
              onClick={() => setMode('hour')}
              className={`text-5xl font-light ${mode === 'hour' ? '' : 'opacity-50'}`}>
              {String(hour).padStart(2, '0')}
            </button>
            <span className="text-5xl font-light opacity-50">:</span>
            <button
              onClick={() => setMode('minute')}
              className={`text-5xl font-light ${mode === 'minute' ? '' : 'opacity-50'}`}>
              {String(minute).padStart(2, '0')}
            </button>
            <span className="text-5xl font-light opacity-50">:</span>
            <button
              onClick={() => setMode('second')}
              className={`text-4xl font-light ${mode === 'second' ? '' : 'opacity-50'}`}>
              {String(second).padStart(2, '0')}
            </button>
          </div>
        </div>

        {/* Clock face */}
        <div className="relative flex justify-center py-4">
          <div className="relative" style={{ width: '224px', height: '224px' }}>
            {/* Background circle */}
            <div className="absolute inset-0 rounded-full bg-gray-100" />

            {/* Center dot */}
            <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-purple-500 rounded-full -translate-x-1/2 -translate-y-1/2 z-10" />

            {/* Hand */}
            <div
              className="absolute top-1/2 left-1/2 bg-purple-500 z-10 origin-left"
              style={{
                width: radius + 'px',
                height: '2px',
                transform: `rotate(${
                  mode === 'hour'
                    ? ((hour % 12) * 30 - 90)
                    : mode === 'minute'
                    ? (minute * 6 - 90)
                    : (second * 6 - 90)
                }deg)`
              }}
            />

            {/* Inner numbers */}
            {innerNumbers.map((n, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180)
              const x = center + Math.cos(angle) * (radius * 0.7)
              const y = center + Math.sin(angle) * (radius * 0.7)
              const isActive = mode === 'hour' ? (hour % 12 === (n === 12 ? 0 : n)) : active === n
              return (
                <button
                  key={`inner-${n}`}
                  onClick={() => selectNumber(n)}
                  className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium -translate-x-1/2 -translate-y-1/2 ${
                    isActive ? 'bg-purple-500 text-white' : 'text-gray-900'
                  }`}
                  style={{ left: x, top: y }}
                >
                  {n}
                </button>
              )
            })}

            {/* Outer numbers (hour mode only) */}
            {outerNumbers && outerNumbers.map((n, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180)
              const x = center + Math.cos(angle) * (radius * 0.95)
              const y = center + Math.sin(angle) * (radius * 0.95)
              const isActive = hour === n
              return (
                <button
                  key={`outer-${n}`}
                  onClick={() => selectNumber(n)}
                  className={`absolute w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium -translate-x-1/2 -translate-y-1/2 ${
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

        {/* Actions */}
        <div className="flex justify-end gap-2 px-4 pb-4">
          <button onClick={onCancel} className="px-4 py-2 text-purple-600 font-medium">
            BATAL
          </button>
          <button onClick={() => onOk(hour, minute, second)} className="px-4 py-2 text-purple-600 font-medium">
            OKE
          </button>
        </div>
      </div>
    </div>
  )
}
