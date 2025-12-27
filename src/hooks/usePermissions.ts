'use client'

import { useSession } from 'next-auth/react'
import { hasPermission, hasAccess, getAccessibleResources } from '@/lib/auth/permissions'
import type { UserRole } from '@/types'

/**
 * Хук для перевірки прав доступу на клієнті
 */
export function usePermissions() {
  const { data: session } = useSession()
  const role = (session?.user?.role || 'user') as UserRole

  return {
    role,
    hasPermission: (resource: string, action: string) => hasPermission(role, resource, action),
    hasAccess: (resource: string) => hasAccess(role, resource),
    getAccessibleResources: () => getAccessibleResources(role),
    isAdmin: role === 'admin',
    isModerator: role === 'moderator' || role === 'admin',
    isUser: role === 'user',
  }
}

