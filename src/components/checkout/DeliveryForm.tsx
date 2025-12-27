'use client'

import { useState, useEffect, useCallback } from 'react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import ClientPrice from '@/components/ui/ClientPrice'
import type { DeliveryCity, DeliveryWarehouse, ShippingCost } from '@/types/delivery'

interface DeliveryFormProps {
  onDeliverySelected: (delivery: {
    city: DeliveryCity
    warehouse: DeliveryWarehouse
    shippingCost?: ShippingCost
  }) => void
  initialCity?: string
  initialWarehouse?: string
}

export default function DeliveryForm({
  onDeliverySelected,
  initialCity,
  initialWarehouse,
}: DeliveryFormProps) {
  const [citySearch, setCitySearch] = useState(initialCity || '')
  const [cities, setCities] = useState<DeliveryCity[]>([])
  const [selectedCity, setSelectedCity] = useState<DeliveryCity | null>(null)
  const [warehouses, setWarehouses] = useState<DeliveryWarehouse[]>([])
  const [selectedWarehouse, setSelectedWarehouse] = useState<DeliveryWarehouse | null>(null)
  const [shippingCost, setShippingCost] = useState<ShippingCost | null>(null)
  const [isLoadingCities, setIsLoadingCities] = useState(false)
  const [isLoadingWarehouses, setIsLoadingWarehouses] = useState(false)
  const [isCalculating, setIsCalculating] = useState(false)

  // Пошук міст
  const searchCities = useCallback(
    async (search: string) => {
      if (search.length < 2) {
        setCities([])
        return
      }

      setIsLoadingCities(true)
      try {
        const response = await fetch(`/api/delivery/cities?search=${encodeURIComponent(search.trim())}`)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()
        
        if (process.env.NODE_ENV === 'development') {
          console.log('[DeliveryForm] Search:', search)
          console.log('[DeliveryForm] Response:', data)
        }
        
        if (data.success) {
          const citiesData = Array.isArray(data.data) ? data.data : []
          
          if (process.env.NODE_ENV === 'development') {
            console.log('[DeliveryForm] Setting cities:', {
              count: citiesData.length,
              firstFew: citiesData.slice(0, 5).map(c => c?.Description),
              searchQuery: search,
            })
          }
          
          setCities(citiesData) // Використовуємо всі отримані результати
        } else {
          console.error('[DeliveryForm] API returned error:', data.message || data.error)
          setCities([])
        }
      } catch (error) {
        console.error('Failed to fetch cities:', error)
        setCities([])
      } finally {
        setIsLoadingCities(false)
      }
    },
    []
  )

  // Debounce для пошуку міст
  useEffect(() => {
    const timer = setTimeout(() => {
      if (citySearch) {
        searchCities(citySearch)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [citySearch, searchCities])

  // Завантаження відділень при виборі міста
  useEffect(() => {
    if (selectedCity) {
      setIsLoadingWarehouses(true)
      // Використовуємо DeliveryCityRef якщо він є (з searchSettlements), інакше Ref (з getCities)
      const cityRefForWarehouses = (selectedCity as any).DeliveryCityRef || selectedCity.Ref
      
      if (process.env.NODE_ENV === 'development') {
        console.log('[DeliveryForm] Fetching warehouses for city:', {
          Ref: selectedCity.Ref,
          DeliveryCityRef: (selectedCity as any).DeliveryCityRef,
          usingRef: cityRefForWarehouses,
        })
      }
      
      fetch(`/api/delivery/warehouses?cityRef=${cityRefForWarehouses}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setWarehouses(data.data)
          } else {
            console.error('[DeliveryForm] Failed to fetch warehouses:', data.message || data.error)
            setWarehouses([])
          }
        })
        .catch((error) => {
          console.error('[DeliveryForm] Error fetching warehouses:', error)
          setWarehouses([])
        })
        .finally(() => setIsLoadingWarehouses(false))
    } else {
      setWarehouses([])
      setSelectedWarehouse(null)
    }
  }, [selectedCity])

  // Розрахунок вартості доставки
  const calculateShipping = async () => {
    if (!selectedCity || !selectedWarehouse) return

    setIsCalculating(true)
    try {
      // Для розрахунку потрібні дані про місто відправника (можна використати Київ за замовчуванням)
      const response = await fetch('/api/delivery/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          citySender: '8d5a980d-391c-11dd-90d9-001a92567626', // Київ
          cityRecipient: selectedCity.Ref,
          weight: 1, // За замовчуванням 1 кг, можна змінити
          cost: 1000, // За замовчуванням, буде оновлено з кошика
        }),
      })

      const data = await response.json()
      if (data.success) {
        setShippingCost({
          cost: data.data.Cost,
          estimatedDeliveryDate: data.data.EstimatedDeliveryDate,
        })
      }
    } catch (error) {
      console.error('Failed to calculate shipping:', error)
    } finally {
      setIsCalculating(false)
    }
  }

  // Оновлення вибраної доставки
  useEffect(() => {
    if (selectedCity && selectedWarehouse) {
      onDeliverySelected({
        city: selectedCity,
        warehouse: selectedWarehouse,
        shippingCost: shippingCost || undefined,
      })
    }
  }, [selectedCity, selectedWarehouse, shippingCost, onDeliverySelected])

  return (
    <div className="space-y-6">
      <h3 className="font-black text-gray-100 mb-4 uppercase tracking-wider font-display text-xl">
        Доставка (Нова Пошта)
      </h3>

      {/* Пошук міста */}
      <div>
        <Input
          label="Місто"
          type="text"
          value={citySearch}
          onChange={(e) => {
            setCitySearch(e.target.value)
            setSelectedCity(null)
            setSelectedWarehouse(null)
            setShippingCost(null)
          }}
          placeholder="Введіть назву міста..."
        />
        {isLoadingCities && (
          <p className="text-xs text-gray-400 mt-1">Завантаження...</p>
        )}
        {/* Список міст відображається тільки якщо є результати */}
        {!isLoadingCities && cities.length > 0 && (
          <div className="mt-2 border border-stealth-olive/30 bg-stealth-black rounded-sm">
            {process.env.NODE_ENV === 'development' && (
              <div className="text-xs text-gray-500 p-2 border-b border-stealth-olive/30">
                Debug: cities.length={cities.length}, selectedCity={selectedCity ? 'yes' : 'no'}
              </div>
            )}
            <div 
              className="max-h-64 overflow-y-auto overflow-x-hidden"
              style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(85, 107, 47, 0.3) transparent' }}
            >
              <div className="grid grid-cols-1 gap-1 p-2">
                {cities.map((city, index) => {
                  if (!city || !city.Ref || !city.Description) {
                    if (process.env.NODE_ENV === 'development') {
                      console.warn('[DeliveryForm] Invalid city at index', index, city)
                    }
                    return null
                  }
                  return (
                    <button
                      key={city.Ref || `city-${index}`}
                      onClick={() => {
                        setSelectedCity(city)
                        setCitySearch(city.Description)
                        setCities([])
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-stealth-olive/20 hover:text-white transition-colors rounded-sm"
                    >
                      {city.Description}
                    </button>
                  )
                })}
              </div>
            </div>
            {cities.length >= 100 && (
              <div className="text-xs text-gray-500 px-3 py-2 text-center border-t border-stealth-olive/30">
                Показано {cities.length} результатів. Уточніть пошук для кращих результатів.
              </div>
            )}
          </div>
        )}
        {!isLoadingCities && cities.length === 0 && citySearch.length >= 2 && !selectedCity && (
          <p className="text-xs text-gray-500 mt-1">Міста не знайдено. Спробуйте інший запит.</p>
        )}
        {selectedCity && cities.length === 0 && (
          <div className="mt-2 bg-stealth-olive/20 border border-stealth-olive/30 p-3 text-stealth-olive font-bold rounded-sm">
            Вибрано: {selectedCity.Description}
          </div>
        )}
      </div>

      {/* Вибір відділення */}
      {selectedCity && (
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">
            Відділення
          </label>
          {isLoadingWarehouses ? (
            <p className="text-sm text-gray-400">Завантаження відділень...</p>
          ) : warehouses.length > 0 ? (
            <select
              value={selectedWarehouse?.Ref || ''}
              onChange={(e) => {
                const warehouse = warehouses.find((w) => w.Ref === e.target.value)
                setSelectedWarehouse(warehouse || null)
                setShippingCost(null)
              }}
              className="w-full px-5 py-4 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30 text-gray-100 focus:outline-none focus:border-stealth-olive focus:ring-0 transition-all duration-300 hover:border-stealth-olive/50"
            >
              <option value="" className="bg-stealth-gunmetal text-gray-100">Оберіть відділення</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse.Ref} value={warehouse.Ref} className="bg-stealth-gunmetal text-gray-100">
                  {warehouse.Number} - {warehouse.Description}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-gray-400">Відділення не знайдено</p>
          )}
        </div>
      )}

      {/* Розрахунок вартості */}
      {selectedCity && selectedWarehouse && (
        <div>
          <Button
            onClick={calculateShipping}
            isLoading={isCalculating}
            variant="secondary"
            className="w-full"
          >
            Розрахувати вартість доставки
          </Button>
          {shippingCost && (
            <div className="mt-3 bg-stealth-olive/20 border border-stealth-olive/30 text-stealth-olive p-4 font-bold rounded-sm">
              <div className="text-gray-100">Вартість доставки: <ClientPrice price={shippingCost.cost} className="text-stealth-olive font-bold" /></div>
              {shippingCost.estimatedDeliveryDate && (
                <div className="text-sm mt-2 text-gray-400">
                  Орієнтовна дата доставки: {shippingCost.estimatedDeliveryDate}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

