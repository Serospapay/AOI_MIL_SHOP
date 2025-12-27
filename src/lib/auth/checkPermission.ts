import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { hasPermission, hasAccess } from '@/lib/auth/permissions'
import type { UserRole } from '@/types'

/**
 * Перевіряє права доступу на сервері
 */
export async function checkPermission(
  resource: string,
  action: string
): Promise<{ allowed: boolean; role: UserRole | null }> {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.role) {
    return { allowed: false, role: null }
  }

  const role = session.user.role as UserRole
  const allowed = hasPermission(role, resource, action)

  return { allowed, role }
}

/**
 * Перевіряє доступ до ресурсу на сервері
 */
export async function checkAccess(resource: string): Promise<{ allowed: boolean; role: UserRole | null }> {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.role) {
    return { allowed: false, role: null }
  }

  const role = session.user.role as UserRole
  const allowed = hasAccess(role, resource)

  return { allowed, role }
}

