'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { registerSchema } from '@/lib/validations/user'
import type { RegisterInput } from '@/lib/validations/user'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<RegisterInput>({
    email: '',
    password: '',
    name: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterInput, string>>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState<string>('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof RegisterInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
    if (serverError) setServerError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setServerError('')
    setErrors({})

    const validationResult = registerSchema.safeParse(formData)
    if (!validationResult.success) {
      const fieldErrors: Partial<Record<keyof RegisterInput, string>> = {}
      validationResult.error.errors.forEach((error) => {
        if (error.path[0]) {
          fieldErrors[error.path[0] as keyof RegisterInput] = error.message
        }
      })
      setErrors(fieldErrors)
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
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
          setServerError(data.message || 'Помилка при реєстрації')
        }
        return
      }

      router.push('/login?registered=true')
    } catch (error) {
      setServerError('Помилка при реєстрації. Спробуйте ще раз.')
      console.error('Registration error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Header />
      <main className="min-h-screen flex items-center justify-center bg-tactical-white py-16 px-4">
        <div className="card-tactical max-w-md w-full">
          <h1 className="text-2xl font-bold text-matte-black mb-3 text-center uppercase tracking-tactical-wide">Реєстрація</h1>
          <p className="text-charcoal/70 text-center mb-8">
            Створіть новий обліковий запис
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {serverError && (
              <div className="bg-red-50/50 border border-red-600/50 p-4 text-red-700 font-medium">
                {serverError}
              </div>
            )}

            <Input
              label="Ім'я (необов'язково)"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              autoComplete="name"
            />

            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              required
              autoComplete="email"
            />

            <Input
              label="Пароль"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              required
              autoComplete="new-password"
            />

            <div className="text-xs text-charcoal/60 leading-relaxed">
              Пароль має містити принаймні одну велику літеру, одну малу літеру та одну цифру
            </div>

            <Button type="submit" isLoading={isLoading} className="w-full">
              Зареєструватися
            </Button>
          </form>

          <div className="mt-8 text-center pt-6 border-t border-charcoal/20">
            <p className="text-charcoal/70">
              Вже є обліковий запис?{' '}
              <Link
                href="/login"
                className="text-khaki-600 font-semibold hover:text-khaki-700 transition-colors"
              >
                Увійти
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  )
}
