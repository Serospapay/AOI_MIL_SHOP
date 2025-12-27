'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { usePermissions } from '@/hooks/usePermissions'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

interface User {
  _id: string
  email: string
  name?: string
  role: 'admin' | 'moderator' | 'user'
  createdAt: string
  updatedAt: string
}

export default function AdminUserEditPage() {
  const router = useRouter()
  const params = useParams()
  const { data: session } = useSession()
  const { hasPermission } = usePermissions()
  const userId = params.id as string

  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'user' as 'admin' | 'moderator' | 'user',
    password: '',
  })

  const loadUser = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/users/${userId}`)
      const data = await response.json()

      if (data.success && data.data) {
        const userData = data.data
        setUser(userData)
        setFormData({
          email: userData.email || '',
          name: userData.name || '',
          role: userData.role || 'user',
          password: '',
        })
      } else {
        alert('Користувача не знайдено')
        router.push('/admin/users')
      }
    } catch (error) {
      console.error('Failed to load user:', error)
      alert('Помилка при завантаженні користувача')
      router.push('/admin/users')
    } finally {
      setIsLoading(false)
    }
  }, [userId, router])

  useEffect(() => {
    if (userId) {
      loadUser()
    }
  }, [userId, loadUser])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!hasPermission('users', 'update')) {
      alert('У вас немає прав на редагування користувачів')
      return
    }

    setIsSaving(true)

    try {
      const updateData: any = {
        email: formData.email,
        name: formData.name,
        role: formData.role,
      }

      // Додаємо пароль тільки якщо він введений
      if (formData.password.trim()) {
        updateData.password = formData.password
      }

      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      const data = await response.json()

      if (data.success) {
        alert('Користувача успішно оновлено')
        router.push('/admin/users')
      } else {
        if (data.errors) {
          setErrors(data.errors)
        } else {
          alert(data.message || 'Помилка при оновленні користувача')
        }
      }
    } catch (error) {
      console.error('Failed to update user:', error)
      alert('Помилка при оновленні користувача')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-w-0 max-w-full overflow-hidden">
        <div className="text-center py-12 text-gray-400">Завантаження користувача...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const isCurrentUser = user._id === session?.user?.id

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <div className="mb-6 md:mb-8">
        <Link href="/admin/users">
          <Button variant="secondary" className="text-xs py-2.5 px-5 mb-4">
            ← Назад до користувачів
          </Button>
        </Link>
        <h1 className="text-3xl md:text-4xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
          Редагування користувача
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 space-y-4">
          <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Основна інформація
          </h2>

          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
            required
          />

          <Input
            label="Ім'я (необов'язково)"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
          />

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Роль
            </label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  role: e.target.value as 'admin' | 'moderator' | 'user',
                })
              }
              className="w-full px-4 py-2.5 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50"
              disabled={isCurrentUser}
            >
              <option value="user">Користувач</option>
              <option value="moderator">Модератор</option>
              <option value="admin">Адміністратор</option>
            </select>
            {isCurrentUser && (
              <p className="text-xs text-gray-400 mt-1">
                Ви не можете змінити свою власну роль
              </p>
            )}
            {errors.role && <p className="text-red-400 text-xs mt-1">{errors.role}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Новий пароль (залиште порожнім, щоб не змінювати)
            </label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={errors.password}
              minLength={6}
              placeholder="Мінімум 6 символів"
            />
          </div>

          <div className="pt-4 border-t border-stealth-olive/30">
            <div className="text-xs text-gray-400 space-y-1">
              <p>
                <span className="font-semibold uppercase tracking-wider">Дата реєстрації:</span>{' '}
                {new Date(user.createdAt).toLocaleDateString('uk-UA')}
              </p>
              <p>
                <span className="font-semibold uppercase tracking-wider">Останнє оновлення:</span>{' '}
                {new Date(user.updatedAt).toLocaleDateString('uk-UA')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button type="submit" isLoading={isSaving} className="flex-1 text-sm py-3">
            Зберегти зміни
          </Button>
          <Link href="/admin/users" className="flex-1">
            <Button variant="secondary" className="w-full text-sm py-3">
              Скасувати
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}

