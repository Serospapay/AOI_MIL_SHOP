'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { loginSchema } from '@/lib/validations/user'
import type { LoginInput } from '@/lib/validations/user'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<LoginInput>({
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof LoginInput, string>>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [authError, setAuthError] = useState<string>('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof LoginInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
    if (authError) setAuthError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    setErrors({})

    const validationResult = loginSchema.safeParse(formData)
    if (!validationResult.success) {
      const fieldErrors: Partial<Record<keyof LoginInput, string>> = {}
      validationResult.error.errors.forEach((error) => {
        if (error.path[0]) {
          fieldErrors[error.path[0] as keyof LoginInput] = error.message
        }
      })
      setErrors(fieldErrors)
      return
    }

    setIsLoading(true)

    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      if (result?.error) {
        setAuthError('Невірний email або пароль')
      } else if (result?.ok) {
        router.push('/')
        router.refresh()
      }
    } catch (error) {
      setAuthError('Помилка при вході. Спробуйте ще раз.')
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Header />
      <main className="min-h-screen flex items-center justify-center py-8 md:py-12 px-4">
        <div className="glass-smoked rounded-sm p-6 sm:p-8 max-w-md w-full border border-stealth-olive/30">
          <h1 className="text-2xl md:text-3xl font-black text-gray-100 mb-4 text-center uppercase tracking-tactical-wide font-display">Вхід</h1>
          <p className="text-gray-400 text-center mb-6 text-sm leading-relaxed">
            Увійдіть до свого облікового запису
          </p>

          {/* Тестові облікові дані */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mb-6 p-4 bg-stealth-black border border-stealth-olive/30 rounded-sm">
              <h3 className="text-xs font-bold text-stealth-olive mb-3 uppercase tracking-wider font-display">
                Тестові облікові дані:
              </h3>
              <div className="space-y-3 text-xs">
                {[
                  { role: 'Адмін', email: 'admin@milspec.com', password: 'Admin123' },
                  { role: 'Модератор', email: 'moderator@milspec.com', password: 'Admin123' },
                  { role: 'Користувач', email: 'user@milspec.com', password: 'Admin123' },
                ].map((account, index) => (
                  <div key={index}>
                    {index > 0 && <div className="border-t border-stealth-olive/20 pt-2 mb-2"></div>}
                    <div className="flex flex-col gap-1.5">
                      <div className="text-gray-300 font-semibold uppercase tracking-wider">{account.role}:</div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <div className="text-gray-400 font-mono text-[11px] break-all">{account.email}</div>
                          <div className="text-gray-400 font-mono text-[11px]">{account.password}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({
                              email: account.email,
                              password: account.password,
                            })
                            setAuthError('')
                            setErrors({})
                          }}
                          className="px-2 py-1 text-[10px] bg-stealth-olive/20 hover:bg-stealth-olive/30 text-stealth-olive border border-stealth-olive/30 rounded-sm font-bold uppercase tracking-wider transition-colors"
                        >
                          Використати
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {authError && (
              <div className="bg-red-950/30 border border-red-900/50 p-4 text-red-400 font-semibold text-sm rounded-sm">
                {authError}
              </div>
            )}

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
              autoComplete="current-password"
            />

            <Button type="submit" isLoading={isLoading} className="w-full">
              Увійти
            </Button>
          </form>

          <div className="mt-6 text-center pt-6 border-t border-stealth-olive/30">
            <p className="text-gray-400 text-sm">
              Немає облікового запису?{' '}
              <Link
                href="/register"
                className="text-stealth-olive font-semibold hover:text-stealth-olive-light transition-colors"
              >
                Зареєструватися
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  )
}
