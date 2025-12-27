'use client'

import { useState } from 'react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

interface CheckoutFormProps {
  initialData?: {
    name: string
    email: string
    phone: string
  }
  onNext: (data: { name: string; email: string; phone: string; notes?: string }) => void
  onBack: () => void
}

export default function CheckoutForm({ initialData, onNext, onBack }: CheckoutFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    notes: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof typeof formData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newErrors: Partial<Record<keyof typeof formData, string>> = {}

    if (!formData.name || formData.name.length < 2) {
      newErrors.name = 'Ім\'я має бути мінімум 2 символи'
    }

    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Невірний формат email'
    }

    if (!formData.phone || !/^[\d\s\-\+\(\)]+$/.test(formData.phone) || formData.phone.replace(/\D/g, '').length < 10) {
      newErrors.phone = 'Невірний формат телефону'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onNext(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Ім'я"
        type="text"
        name="name"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        required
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
        label="Телефон"
        type="tel"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        error={errors.phone}
        placeholder="+380 (XX) XXX-XX-XX"
        required
        autoComplete="tel"
      />

      <div>
        <label
          htmlFor="notes"
          className="block text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider"
        >
          Примітки (необов&apos;язково)
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className="w-full px-5 py-4 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 placeholder-gray-500 font-sans text-sm focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50 resize-none"
          placeholder="Додаткові побажання щодо замовлення..."
          maxLength={500}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onBack} className="flex-1">
          Назад
        </Button>
        <Button type="submit" className="flex-1">
          Продовжити
        </Button>
      </div>
    </form>
  )
}

