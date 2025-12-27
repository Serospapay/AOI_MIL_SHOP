import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Форматує ціну в гривнях з фіксованим форматом для уникнення hydration errors
 * Використовує детермінований формат, який однаковий на сервері та клієнті
 */
export function formatPrice(price: number): string {
  // Перевірка на валідність
  if (typeof price !== 'number' || isNaN(price) || !isFinite(price)) {
    return '0,00 ₴'
  }

  // Форматуємо число з 2 знаками після коми
  const formatted = price.toFixed(2).replace('.', ',')
  
  // Додаємо пробіли як роздільники тисяч
  const parts = formatted.split(',')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  
  // Повертаємо з фіксованим символом валюти
  return `${parts.join(',')} ₴`
}

