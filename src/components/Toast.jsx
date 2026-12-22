export default function Toast({ msg }) {
  if (!msg) return null
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-black/90 text-white text-sm px-4 py-2 rounded-full z-50 shadow-lg whitespace-nowrap">
      {msg}
    </div>
  )
}
