'use client'

import { useState, useEffect } from 'react'

/**
 * Хук для перевірки, чи компонент вже змонтований на клієнті
 * Використовується для запобігання hydration errors
 */
export function useIsMounted() {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  return isMounted
}

