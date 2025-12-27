'use client'

import { useState, useEffect } from 'react'
import SafeImage from '@/components/ui/SafeImage'

interface ProductImageGalleryProps {
  images?: string[] | null
  productName?: string
}

export default function ProductImageGallery({ images, productName = 'Товар' }: ProductImageGalleryProps) {
  const safeImages = Array.isArray(images) ? images : []
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)

  // Гарантуємо, що lightbox закритий при монтуванні
  useEffect(() => {
    setIsLightboxOpen(false)
  }, [])

  const mainImage = safeImages.length > 0
    ? safeImages[selectedImageIndex]
    : '/placeholder-product.jpg'

  useEffect(() => {
    if (!isLightboxOpen) {
      // Гарантуємо, що при закритті lightbox все відновлюється
      document.body.style.overflow = ''
      document.body.style.pointerEvents = ''
      return
    }

    // Блокуємо scroll при відкритті lightbox
    document.body.style.overflow = 'hidden'
    // НЕ блокуємо pointer-events на body, щоб не блокувати навігацію

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setSelectedImageIndex((prev) => (prev > 0 ? prev - 1 : safeImages.length - 1))
      } else if (e.key === 'ArrowRight') {
        setSelectedImageIndex((prev) => (prev < safeImages.length - 1 ? prev + 1 : 0))
      } else if (e.key === 'Escape') {
        closeLightbox()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      // Гарантуємо cleanup при unmount
      document.body.style.overflow = ''
      document.body.style.pointerEvents = ''
    }
  }, [isLightboxOpen, safeImages.length])

  const openLightbox = (index: number) => {
    setSelectedImageIndex(index)
    setIsLightboxOpen(true)
  }

  const closeLightbox = () => {
    setIsLightboxOpen(false)
    // Відновлюємо overflow та pointer-events одразу
    document.body.style.overflow = ''
    document.body.style.pointerEvents = ''
  }

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev < safeImages.length - 1 ? prev + 1 : 0))
  }

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev > 0 ? prev - 1 : safeImages.length - 1))
  }

  return (
    <>
      <div className="glass-smoked rounded-sm overflow-hidden border border-stealth-olive/30 w-full h-fit self-start relative z-0">
        {/* Головне зображення - клікабельне */}
        <div
          className="relative w-full h-[300px] sm:h-[400px] md:h-[450px] overflow-hidden bg-stealth-black cursor-pointer group z-0"
          onClick={(e) => {
            e.stopPropagation()
            if (safeImages.length > 0) {
              openLightbox(selectedImageIndex)
            }
          }}
        >
          <SafeImage
            src={mainImage}
            alt={productName}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            quality={90}
          />
          {safeImages.length > 0 && (
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300 flex items-center justify-center pointer-events-none">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Мініатюри */}
        {safeImages.length > 1 && (
          <div
            className="grid gap-2 p-2 w-full"
            style={{
              gridTemplateColumns: `repeat(${Math.min(safeImages.length + (safeImages.length > 4 ? 1 : 0), 5)}, minmax(0, 1fr))`
            }}
          >
            {safeImages.slice(0, 4).map((image, index) => {
              if (!image) return null
              const isSelected = index === selectedImageIndex
              return (
                <div
                  key={index}
                  className={`relative w-full aspect-square h-16 sm:h-20 overflow-hidden bg-stealth-black rounded-sm border transition-all duration-200 cursor-pointer ${isSelected
                      ? 'border-stealth-olive shadow-glow-olive scale-[1.02] z-10'
                      : 'border-stealth-olive/30 hover:border-stealth-olive/50 hover:scale-[1.01]'
                    }`}
                  onClick={() => setSelectedImageIndex(index)}
                >
                  <SafeImage
                    src={image}
                    alt={`${productName} ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 20vw, (max-width: 1024px) 15vw, 12.5vw"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 border-[1.5px] border-stealth-olive pointer-events-none rounded-sm" />
                  )}
                </div>
              )
            })}
            {safeImages.length > 4 && (
              <div
                className="relative w-full aspect-square h-16 sm:h-20 overflow-hidden bg-stealth-black rounded-sm border border-stealth-olive/30 cursor-pointer hover:border-stealth-olive/50 hover:scale-[1.01] transition-all duration-200 flex items-center justify-center"
                onClick={() => openLightbox(selectedImageIndex)}
              >
                <div className="text-center">
                  <div className="text-stealth-olive text-[10px] sm:text-xs font-bold mb-0.5">+{safeImages.length - 4}</div>
                  <div className="text-gray-400 text-[8px] uppercase tracking-wider">Більше</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && safeImages.length > 0 && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm"
          onClick={(e) => {
            // Закриваємо тільки при кліку на фон, не на зображення
            const target = e.target as HTMLElement
            if (target === e.currentTarget || target.closest('[data-lightbox-close]')) {
              closeLightbox()
            }
          }}
          data-lightbox
          style={{
            animation: 'fadeIn 0.2s ease-out',
            pointerEvents: 'auto'
          }}
        >
          {/* Кнопка закриття */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              closeLightbox()
            }}
            data-lightbox-close
            className="absolute top-4 right-4 z-[110] p-3 glass-smoked rounded-sm border border-stealth-olive/30 text-white hover:bg-stealth-olive/20 transition-all duration-300"
            aria-label="Закрити"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Навігація */}
          {safeImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  prevImage()
                }}
                className="absolute left-4 z-10 p-3 glass-smoked rounded-sm border border-stealth-olive/30 text-white hover:bg-stealth-olive/20 transition-all duration-300"
                aria-label="Попереднє зображення"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  nextImage()
                }}
                className="absolute right-4 z-10 p-3 glass-smoked rounded-sm border border-stealth-olive/30 text-white hover:bg-stealth-olive/20 transition-all duration-300"
                aria-label="Наступне зображення"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}

          {/* Зображення */}
          <div
            className="relative max-w-[90vw] max-h-[90vh] mx-auto"
            onClick={(e) => e.stopPropagation()}
            data-lightbox-image
            style={{ animation: 'slideIn 0.3s ease-out' }}
          >
            <img
              src={safeImages[selectedImageIndex]}
              alt={`${productName} ${selectedImageIndex + 1}`}
              className="max-w-full max-h-[90vh] object-contain rounded-sm"
            />
          </div>

          {/* Індикатор зображення */}
          {safeImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 px-4 py-2 glass-smoked rounded-sm border border-stealth-olive/30">
              <span className="text-xs text-gray-300 font-mono">
                {selectedImageIndex + 1} / {safeImages.length}
              </span>
            </div>
          )}

          {/* Мініатюри внизу */}
          {safeImages.length > 1 && (
            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-10 flex gap-2 max-w-[90vw] overflow-x-auto px-4 scrollbar-hide">
              {safeImages.map((image, index) => {
                if (!image) return null
                const isSelected = index === selectedImageIndex
                return (
                  <div
                    key={index}
                    className={`relative w-16 h-16 flex-shrink-0 rounded-sm border overflow-hidden cursor-pointer transition-all duration-300 ${isSelected
                        ? 'border-stealth-olive shadow-glow-olive'
                        : 'border-stealth-olive/30 hover:border-stealth-olive/50'
                      }`}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedImageIndex(index)
                    }}
                  >
                    <img
                      src={image}
                      alt={`${productName} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </>
  )
}
