import { useAppStore } from '../store/useAppStore'

export default function ToggleRow({ label, fieldKey, placeholder }) {
  const s = useAppStore()
  return (
    <div className="flex items-center gap-3 mb-3">
      <button
        onClick={() => s.toggleField(fieldKey)}
        className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields[fieldKey] ? 'bg-primary' : 'bg-gray-300'}`}
      >
        <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields[fieldKey] ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
      <div className="flex-1 text-sm font-medium">{label}</div>
      {placeholder !== undefined && (
        <input
          type="text"
          placeholder={placeholder}
          value={s[fieldKey] || ''}
          onChange={(e) => s.setField(fieldKey, e.target.value)}
          className="w-32 border border-gray-400 rounded-xl px-2 py-1.5 text-sm"
        />
      )}
    </div>
  )
}
