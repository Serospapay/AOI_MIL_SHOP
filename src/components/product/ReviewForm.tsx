'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { createReviewSchema } from '@/lib/validations/review'
import type { CreateReviewInput } from '@/lib/validations/review'
import type { Review } from '@/types/review'

interface ReviewFormProps {
  productId: string
  onReviewAdded: (review: Review) => void
  onCancel?: () => void
}

export default function ReviewForm({ productId, onReviewAdded, onCancel }: ReviewFormProps) {
  const { data: session } = useSession()
  const [formData, setFormData] = useState<CreateReviewInput>({
    productId,
    rating: 5,
    comment: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof CreateReviewInput, string>>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState<string>('')

  if (!session) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
        <p className="text-gray-600 mb-4">Для залишення відгуку необхідно увійти</p>
      </div>
    )
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value,
    }))
    if (errors[name as keyof CreateReviewInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
    if (serverError) setServerError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setServerError('')
    setErrors({})

    const validationResult = createReviewSchema.safeParse(formData)
    if (!validationResult.success) {
      const fieldErrors: Partial<Record<keyof CreateReviewInput, string>> = {}
      validationResult.error.errors.forEach((error) => {
        if (error.path[0]) {
          fieldErrors[error.path[0] as keyof CreateReviewInput] = error.message
        }
      })
      setErrors(fieldErrors)
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validationResult.data),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors)
        } else {
          setServerError(data.message || 'Помилка при додаванні відгуку')
        }
        return
      }

      onReviewAdded(data.data)
      setFormData({ productId, rating: 5, comment: '' })
    } catch (error) {
      setServerError('Помилка при додаванні відгуку. Спробуйте ще раз.')
      console.error('Review submission error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-2xl p-6 space-y-6">
      {serverError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 font-medium">
          {serverError}
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-4">
          Рейтинг
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, rating: star }))}
              className={`text-4xl transition-all duration-200 transform hover:scale-110 ${
                star <= formData.rating
                  ? 'text-yellow-400'
                  : 'text-gray-200 hover:text-yellow-300'
              }`}
              aria-label={`Оцінити ${star} зірок`}
            >
              ★
            </button>
          ))}
        </div>
        {errors.rating && (
          <p className="mt-2 text-sm text-red-600 font-medium">{errors.rating}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="comment"
          className="block text-sm font-semibold text-gray-700 mb-2"
        >
          Коментар
        </label>
        <textarea
          id="comment"
          name="comment"
          value={formData.comment}
          onChange={handleChange}
          rows={5}
          className="w-full px-5 py-4 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 placeholder-gray-500 font-sans text-sm focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50 resize-none"
          placeholder="Залиште свій відгук про товар..."
          required
        />
        {errors.comment && (
          <p className="mt-2 text-sm text-red-600 font-medium">{errors.comment}</p>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={isLoading} className="flex-1">
          Відправити відгук
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
            Скасувати
          </Button>
        )}
      </div>
    </form>
  )
}
