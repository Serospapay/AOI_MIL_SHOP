'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Button from '@/components/ui/Button'
import type { Review } from '@/types/review'

interface ReviewItemProps {
  review: Review
  onDeleted: (reviewId: string) => void
}

export default function ReviewItem({ review, onDeleted }: ReviewItemProps) {
  const { data: session } = useSession()
  const [isDeleting, setIsDeleting] = useState(false)
  const canDelete = session?.user?.id === review.userId || session?.user?.role === 'admin'

  const handleDelete = async () => {
    if (!confirm('Ви впевнені, що хочете видалити цей відгук?')) {
      return
    }

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/reviews/${review._id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        onDeleted(review._id)
      } else {
        alert(data.message || 'Помилка при видаленні відгуку')
      }
    } catch (error) {
      console.error('Failed to delete review:', error)
      alert('Помилка при видаленні відгуку')
    } finally {
      setIsDeleting(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <div className="glass-smoked rounded-sm p-6 border border-stealth-olive/30">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="font-bold text-gray-100 mb-1">{review.userName}</div>
          <div className="text-sm text-gray-400">{formatDate(review.createdAt)}</div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className={`text-xl ${
                  i < review.rating ? 'text-yellow-400' : 'text-gray-200'
                }`}
              >
                ★
              </span>
            ))}
          </div>
          {canDelete && (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-950/20 rounded-sm transition-all duration-300 disabled:opacity-50"
              aria-label="Видалити відгук"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
      <p className="text-gray-300 leading-relaxed">{review.comment}</p>
    </div>
  )
}
