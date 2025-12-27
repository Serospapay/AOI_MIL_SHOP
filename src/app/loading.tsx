export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-tactical-white">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-khaki-600"></div>
        <p className="mt-6 text-charcoal/70 font-medium">Завантаження...</p>
      </div>
    </div>
  )
}
