'use client'

import { useState, useEffect } from 'react'

interface SafeImageProps {
  src: string
  alt: string
  fill?: boolean
  width?: number
  height?: number
  className?: string
  sizes?: string
  priority?: boolean
  quality?: number
  loading?: 'lazy' | 'eager'
}

const fallbackImage = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23E5E5E5" width="400" height="400"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="16" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'

// Перевірка чи це зовнішнє зображення
const isExternalImage = (src: string) => {
  if (!src) return false
  return src.startsWith('http://') || src.startsWith('https://') || src.startsWith('//')
}

export default function SafeImage({
  src,
  alt,
  fill,
  width,
  height,
  className,
  loading,
}: SafeImageProps) {
  const [imgSrc, setImgSrc] = useState(src || fallbackImage)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    if (src) {
      setImgSrc(src)
      setHasError(false)
    }
  }, [src])

  const handleError = () => {
    if (!hasError) {
      setHasError(true)
      setImgSrc(fallbackImage)
    }
  }

  // Завжди рендеримо однаковий контент на сервері та клієнті для запобігання hydration errors
  if (fill) {
    return (
      <div 
        className={className}
        style={{ 
          position: 'relative',
          width: '100%',
          height: '100%',
          backgroundColor: '#0a0a0a',
          overflow: 'hidden'
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt={alt}
          onError={handleError}
          style={{ 
            objectFit: 'cover', 
            width: '100%', 
            height: '100%',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
          loading={loading || 'lazy'}
          suppressHydrationWarning
        />
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading={loading || 'lazy'}
      onError={handleError}
      suppressHydrationWarning
    />
  )
}
