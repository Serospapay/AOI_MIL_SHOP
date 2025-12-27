'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Button from '@/components/ui/Button'
import type { Review } from '@/types/review'

export default function AdminReviewsPage() {
  const { data: session } = useSession()
  const [reviews, setReviews] = useState<Review[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all')

  const loadReviews = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/reviews/admin')
      const data = await response.json()
      if (data.success) {
        let filteredReviews = data.data || []
        
        // Фільтрація (якщо буде додано поле статусу)
        if (filter !== 'all') {
          // filteredReviews = filteredReviews.filter(...)
        }
        
        setReviews(filteredReviews)
      }
    } catch (error) {
      console.error('Failed to load reviews:', error)
    } finally {
      setIsLoading(false)
    }
  }, [filter])

  useEffect(() => {
    loadReviews()
  }, [loadReviews])

  const handleDelete = async (reviewId: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цей відгук?')) {
      return
    }

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        loadReviews()
      } else {
        alert(data.message || 'Помилка при видаленні відгуку')
      }
    } catch (error) {
      console.error('Failed to delete review:', error)
      alert('Помилка при видаленні відгуку')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={i < rating ? 'text-stealth-signal' : 'text-gray-600'}
      >
        ●
      </span>
    ))
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 md:mb-8 gap-4">
        <h1 className="text-3xl md:text-4xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
          Модерація відгуків
        </h1>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-sm font-bold text-xs uppercase tracking-wider transition-all duration-300 border ${
              filter === 'all'
                ? 'bg-stealth-olive text-white border-stealth-olive/50'
                : 'bg-stealth-gunmetal text-gray-300 border-stealth-olive/30 hover:bg-stealth-gunmetal-light'
            }`}
          >
            Всі
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-sm font-bold text-xs uppercase tracking-wider transition-all duration-300 border ${
              filter === 'pending'
                ? 'bg-stealth-olive text-white border-stealth-olive/50'
                : 'bg-stealth-gunmetal text-gray-300 border-stealth-olive/30 hover:bg-stealth-gunmetal-light'
            }`}
          >
            Очікують
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-sm font-bold text-xs uppercase tracking-wider transition-all duration-300 border ${
              filter === 'approved'
                ? 'bg-stealth-olive text-white border-stealth-olive/50'
                : 'bg-stealth-gunmetal text-gray-300 border-stealth-olive/30 hover:bg-stealth-gunmetal-light'
            }`}
          >
            Схвалені
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Завантаження відгуків...</div>
      ) : reviews.length === 0 ? (
        <div className="glass-smoked rounded-sm p-12 text-center border border-stealth-olive/30">
          <p className="text-gray-400 text-base leading-relaxed">Немає відгуків</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-1 text-sm">
                      {renderStars(review.rating)}
                    </div>
                    <span className="text-xs text-gray-400 font-mono">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <div className="mb-2">
                    <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      {review.userName}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">({review.userEmail})</span>
                  </div>
                  <p className="text-sm text-gray-200 leading-relaxed break-words">
                    {review.comment}
                  </p>
                  <div className="mt-3">
                    <a
                      href={`/products/${review.productId}`}
                      className="text-xs text-stealth-olive hover:text-stealth-olive-light transition-colors font-mono"
                    >
                      Переглянути товар →
                    </a>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {(session?.user?.role === 'admin' || session?.user?.role === 'moderator') && (
                    <Button
                      variant="secondary"
                      onClick={() => handleDelete(review._id)}
                      className="text-xs py-2 px-4"
                    >
                      Видалити
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

