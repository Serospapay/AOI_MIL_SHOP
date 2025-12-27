import Link from 'next/link'
import Header from '@/components/layout/Header'
import Button from '@/components/ui/Button'

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="min-h-screen flex items-center justify-center bg-tactical-white py-16 px-4">
        <div className="card-tactical max-w-md text-center py-16">
          <h2 className="text-4xl font-bold text-matte-black mb-4 uppercase tracking-tactical-wide">404</h2>
          <p className="text-charcoal/70 mb-8 text-lg">
            Сторінку не знайдено
          </p>
          <Link href="/">
            <Button>На головну</Button>
          </Link>
        </div>
      </main>
    </>
  )
}
