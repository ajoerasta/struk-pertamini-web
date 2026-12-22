export default function LineKV({ label, value }) {
  return (
    <div className="flex items-start">
      <span className="w-[74px] shrink-0">{label}</span>
      <span className="w-3 shrink-0">:</span>
      <span className="flex-1 break-words">{value ?? ''}</span>
    </div>
  )
}
