import { UserRole } from '@/types'

/**
 * Система прав доступу для різних ролей користувачів
 */

export interface Permission {
  resource: string
  actions: string[]
}

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    // Повний доступ до всіх ресурсів
    { resource: 'products', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'orders', actions: ['create', 'read', 'update', 'delete', 'manage'] },
    { resource: 'users', actions: ['create', 'read', 'update', 'delete', 'manage'] },
    { resource: 'reviews', actions: ['create', 'read', 'update', 'delete', 'moderate'] },
    { resource: 'promocodes', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'inventory', actions: ['create', 'read', 'update', 'delete', 'manage'] },
    { resource: 'statistics', actions: ['read', 'export'] },
    { resource: 'settings', actions: ['read', 'update'] },
  ],
  moderator: [
    // Обмежений доступ для модерації
    { resource: 'products', actions: ['read', 'update'] }, // Може редагувати товари, але не видаляти
    { resource: 'orders', actions: ['read', 'update'] }, // Може змінювати статуси замовлень
    { resource: 'reviews', actions: ['read', 'update', 'delete', 'moderate'] }, // Може модеривати відгуки
    { resource: 'promocodes', actions: ['read'] }, // Тільки перегляд промокодів
    { resource: 'inventory', actions: ['read', 'update'] }, // Може оновлювати склад
    { resource: 'statistics', actions: ['read'] }, // Тільки перегляд статистики
  ],
  user: [
    // Стандартний користувацький доступ
    { resource: 'products', actions: ['read'] },
    { resource: 'orders', actions: ['create', 'read'] }, // Може створювати та переглядати свої замовлення
    { resource: 'reviews', actions: ['create', 'read'] }, // Може залишати та читати відгуки
    { resource: 'cart', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'wishlist', actions: ['create', 'read', 'update', 'delete'] },
  ],
}

/**
 * Перевіряє чи має користувач право на виконання дії з ресурсом
 */
export function hasPermission(
  role: UserRole,
  resource: string,
  action: string
): boolean {
  const permissions = ROLE_PERMISSIONS[role] || []
  const resourcePermission = permissions.find((p) => p.resource === resource)
  
  if (!resourcePermission) {
    return false
  }
  
  return resourcePermission.actions.includes(action) || resourcePermission.actions.includes('*')
}

/**
 * Перевіряє чи має користувач доступ до ресурсу (будь-яка дія)
 */
export function hasAccess(role: UserRole, resource: string): boolean {
  const permissions = ROLE_PERMISSIONS[role] || []
  return permissions.some((p) => p.resource === resource)
}

/**
 * Отримує список доступних ресурсів для ролі
 */
export function getAccessibleResources(role: UserRole): string[] {
  const permissions = ROLE_PERMISSIONS[role] || []
  return permissions.map((p) => p.resource)
}

