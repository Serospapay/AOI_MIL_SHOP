import Header from '@/components/layout/Header'

export default function ProductLoading() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-tactical-white py-12">
        <div className="container-tactical">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="card-tactical">
              <div className="w-full h-[500px] bg-charcoal/10 animate-pulse"></div>
            </div>
            <div className="card-tactical space-y-6">
              <div className="h-6 bg-charcoal/10 animate-pulse w-1/3"></div>
              <div className="h-10 bg-charcoal/10 animate-pulse w-2/3"></div>
              <div className="h-8 bg-charcoal/10 animate-pulse w-1/4"></div>
              <div className="h-4 bg-charcoal/10 animate-pulse w-full"></div>
              <div className="h-4 bg-charcoal/10 animate-pulse w-3/4"></div>
              <div className="h-12 bg-charcoal/10 animate-pulse w-full"></div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
