'use client'

import { useState, useEffect } from 'react'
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

const ROLE_LABELS: Record<string, string> = {
  admin: 'Адміністратор',
  moderator: 'Модератор',
  user: 'Користувач',
}

export default function AdminUsersPage() {
  const { data: session } = useSession()
  const { hasPermission } = usePermissions()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createFormData, setCreateFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'user' as 'admin' | 'moderator' | 'user',
  })
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/users')
      const data = await response.json()
      if (data.success) {
        setUsers(data.data)
      }
    } catch (error) {
      console.error('Failed to load users:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createFormData),
      })

      const data = await response.json()

      if (data.success) {
        loadUsers()
        setShowCreateForm(false)
        setCreateFormData({
          email: '',
          password: '',
          name: '',
          role: 'user',
        })
        alert('Користувача успішно створено')
      } else {
        alert(data.message || 'Помилка при створенні користувача')
      }
    } catch (error) {
      console.error('Failed to create user:', error)
      alert('Помилка при створенні користувача')
    } finally {
      setIsCreating(false)
    }
  }

  const handleDelete = async (userId: string) => {
    if (userId === session?.user?.id) {
      alert('Не можна видалити самого себе')
      return
    }

    if (!confirm('Ви впевнені, що хочете видалити цього користувача?')) {
      return
    }

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        loadUsers()
      } else {
        alert(data.message || 'Помилка при видаленні користувача')
      }
    } catch (error) {
      console.error('Failed to delete user:', error)
      alert('Помилка при видаленні користувача')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  if (isLoading) {
    return <div className="text-center py-12 text-gray-400">Завантаження...</div>
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 md:mb-8 gap-4">
        <h1 className="text-3xl md:text-4xl font-black text-gray-100 tracking-tactical-wide uppercase font-display">
          Управління користувачами
        </h1>
        {hasPermission('users', 'create') && (
          <Button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="text-xs py-2.5 px-5"
          >
            {showCreateForm ? 'Скасувати' : '+ Додати користувача'}
          </Button>
        )}
      </div>

      {showCreateForm && hasPermission('users', 'create') && (
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 mb-6">
          <h2 className="text-xl font-black text-gray-100 mb-4 uppercase tracking-wider font-display">
            Створення користувача
          </h2>
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Email"
                type="email"
                value={createFormData.email}
                onChange={(e) =>
                  setCreateFormData({ ...createFormData, email: e.target.value })
                }
                required
              />
              <Input
                label="Пароль"
                type="password"
                value={createFormData.password}
                onChange={(e) =>
                  setCreateFormData({ ...createFormData, password: e.target.value })
                }
                required
                minLength={6}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Ім&apos;я (необов&apos;язково)"
                type="text"
                value={createFormData.name}
                onChange={(e) =>
                  setCreateFormData({ ...createFormData, name: e.target.value })
                }
              />
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Роль
                </label>
                <select
                  value={createFormData.role}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      role: e.target.value as 'admin' | 'moderator' | 'user',
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50"
                >
                  <option value="user">Користувач</option>
                  <option value="moderator">Модератор</option>
                  <option value="admin">Адміністратор</option>
                </select>
              </div>
            </div>
            <Button type="submit" isLoading={isCreating} className="text-sm py-2.5">
              Створити користувача
            </Button>
          </form>
        </div>
      )}

      {users.length === 0 ? (
        <div className="glass-smoked rounded-sm text-center py-12 border border-stealth-olive/30">
          <p className="text-gray-400 text-base leading-relaxed">Користувачів не знайдено</p>
        </div>
      ) : (
        <div className="glass-smoked rounded-sm p-5 sm:p-6 border border-stealth-olive/30 overflow-x-auto">
          <table className="w-full min-w-0">
            <thead>
              <tr className="border-b border-stealth-olive/30">
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Email
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Ім&apos;я
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Роль
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Дата реєстрації
                </th>
                <th className="text-left py-3 px-2 font-bold text-gray-300 text-xs uppercase tracking-wider">
                  Дії
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b border-stealth-olive/20 last:border-b-0">
                  <td className="py-3 px-2">
                    <span className="text-gray-100 text-sm font-mono">{user.email}</span>
                    {user._id === session?.user?.id && (
                      <span className="ml-2 text-xs text-stealth-olive">(Ви)</span>
                    )}
                  </td>
                  <td className="py-3 px-2 text-gray-300 text-sm">
                    {user.name || '-'}
                  </td>
                  <td className="py-3 px-2">
                    <span
                      className={`px-2 py-1 rounded-sm font-bold text-xs uppercase tracking-wider border ${
                        user.role === 'admin'
                          ? 'bg-stealth-signal/20 text-stealth-signal border-stealth-signal/30'
                          : user.role === 'moderator'
                          ? 'bg-stealth-olive/20 text-stealth-olive border-stealth-olive/30'
                          : 'bg-stealth-gunmetal text-gray-300 border-stealth-olive/30'
                      }`}
                    >
                      {ROLE_LABELS[user.role]}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-gray-400 text-xs">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex gap-2">
                      {hasPermission('users', 'update') && (
                        <Link href={`/admin/users/${user._id}`}>
                          <Button variant="secondary" className="text-xs py-2 px-3">
                            Редагувати
                          </Button>
                        </Link>
                      )}
                      {hasPermission('users', 'delete') && user._id !== session?.user?.id && (
                        <Button
                          variant="secondary"
                          onClick={() => handleDelete(user._id)}
                          className="text-xs py-2 px-3 text-red-400 hover:text-red-300 hover:bg-red-950/20"
                        >
                          Видалити
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

