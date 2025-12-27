'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import ReviewForm from './ReviewForm'
import ReviewItem from './ReviewItem'
import Button from '@/components/ui/Button'
import type { Review } from '@/types/review'

interface ProductReviewsProps {
  productId: string | { toString(): string }
  averageRating?: number
  reviewCount?: number
}

export default function ProductReviews({
  productId,
  averageRating = 0,
  reviewCount = 0,
}: ProductReviewsProps) {
  const { data: session } = useSession()
  const [reviews, setReviews] = useState<Review[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [userReview, setUserReview] = useState<Review | null>(null)

  useEffect(() => {
    loadReviews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [String(productId)])

  const loadReviews = async () => {
    setIsLoading(true)
    try {
      const productIdStr = String(productId)
      const response = await fetch(`/api/reviews?productId=${productIdStr}`)
      if (!response.ok) {
        throw new Error(`Failed to load reviews: ${response.status}`)
      }
      const data = await response.json()
      if (data.success) {
        setReviews(data.data || [])
        if (session?.user?.id) {
          const review = (data.data || []).find(
            (r: Review) => String(r.userId) === String(session.user.id)
          )
          setUserReview(review || null)
        }
      }
    } catch (error) {
      console.error('Failed to load reviews:', error)
      setReviews([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleReviewAdded = (review: Review) => {
    setReviews([review, ...reviews])
    setUserReview(review)
    setShowForm(false)
    window.location.reload()
  }

  const handleReviewDeleted = (reviewId: string) => {
    setReviews(reviews.filter((r) => r._id !== reviewId))
    setUserReview(null)
    window.location.reload()
  }

  return (
    <div className="glass-smoked rounded-sm p-10 border border-stealth-olive/30">
      <div className="flex items-center justify-between mb-10 pb-8 border-b border-stealth-olive/30">
        <div>
          <h2 className="text-3xl font-black text-gray-100 mb-6 tracking-tactical-wide uppercase font-display">Відгуки</h2>
          {averageRating > 0 && (
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <span className="text-stealth-signal text-3xl">●</span>
                <span className="text-2xl font-black text-gray-100 font-mono">
                  {averageRating.toFixed(1)}
                </span>
              </div>
              <span className="text-gray-400 uppercase tracking-wider text-sm">
                ({reviewCount} {reviewCount === 1 ? 'відгук' : reviewCount < 5 ? 'відгуки' : 'відгуків'})
              </span>
            </div>
          )}
        </div>

        {session && !userReview && (
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Скасувати' : 'Залишити відгук'}
          </Button>
        )}
      </div>

      {showForm && !userReview && (
        <div className="mb-10">
          <ReviewForm
            productId={String(productId)}
            onReviewAdded={handleReviewAdded}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-16 text-gray-400">Завантаження відгуків...</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-8 text-lg leading-relaxed">Поки що немає відгуків</p>
          {session && !userReview && (
            <Button onClick={() => setShowForm(true)}>Будьте першим!</Button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {reviews.map((review) => (
            <ReviewItem
              key={review._id}
              review={review}
              onDeleted={handleReviewDeleted}
            />
          ))}
        </div>
      )}
    </div>
  )
}
