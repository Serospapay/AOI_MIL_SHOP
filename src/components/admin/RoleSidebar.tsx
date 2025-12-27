'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { cn } from '@/lib/utils/helpers'
import type { UserRole } from '@/types'

interface MenuItem {
  href: string
  label: string
  icon?: string
  roles: UserRole[]
}

const menuItems: MenuItem[] = [
  // Адмін та модератор
  { href: '/admin/dashboard', label: 'Дашборд', roles: ['admin', 'moderator'] },
  { href: '/admin/products', label: 'Товари', roles: ['admin', 'moderator'] },
  { href: '/admin/orders', label: 'Замовлення', roles: ['admin', 'moderator'] },
  { href: '/admin/inventory', label: 'Склад', roles: ['admin', 'moderator'] },
  { href: '/admin/reviews', label: 'Відгуки', roles: ['admin', 'moderator'] },
  
  // Тільки адмін
  { href: '/admin/statistics', label: 'Статистика', roles: ['admin'] },
  { href: '/admin/promocodes', label: 'Промокоди', roles: ['admin'] },
  { href: '/admin/users', label: 'Користувачі', roles: ['admin'] },
]

export default function RoleSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const role = (session?.user?.role || 'user') as UserRole

  // Фільтруємо пункти меню за роллю
  const visibleItems = menuItems.filter((item) => item.roles.includes(role))

  const getPanelTitle = () => {
    switch (role) {
      case 'admin':
        return 'АДМІН-ПАНЕЛЬ'
      case 'moderator':
        return 'МОДЕРАТОР-ПАНЕЛЬ'
      default:
        return 'ПАНЕЛЬ'
    }
  }

  return (
    <aside className="w-64 bg-stealth-black min-h-screen p-4 border-r border-stealth-olive/30">
      <h2 className="text-lg font-black text-gray-100 mb-6 uppercase tracking-tactical-wide font-display">
        {getPanelTitle()}
      </h2>
      <nav className="space-y-2">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'block px-4 py-3 rounded-sm font-bold uppercase tracking-wider text-xs transition-all duration-300 border',
                isActive
                  ? 'bg-stealth-olive text-white border-stealth-olive/50 shadow-glow-olive'
                  : 'bg-stealth-gunmetal text-gray-300 border-stealth-olive/30 hover:bg-stealth-gunmetal-light hover:border-stealth-olive/50 hover:text-white'
              )}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

