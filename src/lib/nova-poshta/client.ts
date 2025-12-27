const NOVA_POSHTA_API_URL = 'https://api.novaposhta.ua/v2.0/json/'
const NOVA_POSHTA_API_KEY = process.env.NOVA_POSHTA_API_KEY || ''

interface NovaPoshtaRequest {
  apiKey: string
  modelName: string
  calledMethod: string
  methodProperties: Record<string, unknown>
}

interface NovaPoshtaResponse<T = unknown> {
  success: boolean
  data: T[]
  errors: string[]
  warnings: string[]
  info: {
    totalCount: number
  }
}

export interface NovaPoshtaWarehouse {
  Ref: string
  Description: string
  DescriptionRu: string
  ShortAddress: string
  ShortAddressRu: string
  Phone: string
  TypeOfWarehouse: string
  Number: string
  CityRef: string
  CityDescription: string
  CityDescriptionRu: string
  SettlementRef: string
  SettlementDescription: string
  SettlementAreaDescription: string
  SettlementRegionsDescription: string
  SettlementTypeDescription: string
  Longitude: string
  Latitude: string
  PostFinance: string
  BicycleParking: string
  PaymentAccess: string
  POSTerminal: string
  InternationalShipping: string
  SelfServiceWorkplacesCount: string
  TotalMaxWeightAllowed: string
  PlaceMaxWeightAllowed: string
  SendingLimitationsOnDimensions: {
    Width: number
    Height: number
    Length: number
  }
  ReceivingLimitationsOnDimensions: {
    Width: number
    Height: number
    Length: number
  }
  Reception: {
    Monday: string
    Tuesday: string
    Wednesday: string
    Thursday: string
    Friday: string
    Saturday: string
    Sunday: string
  }
  Delivery: {
    Monday: string
    Tuesday: string
    Wednesday: string
    Thursday: string
    Friday: string
    Saturday: string
    Sunday: string
  }
  Schedule: {
    Monday: string
    Tuesday: string
    Wednesday: string
    Thursday: string
    Friday: string
    Saturday: string
    Sunday: string
  }
}

export interface NovaPoshtaCity {
  Ref: string
  Description: string
  DescriptionRu: string
  Area: string
  AreaDescription: string
  AreaDescriptionRu: string
  SettlementType: string
  SettlementTypeDescription: string
  SettlementTypeDescriptionRu: string
  Region: string
  RegionsDescription: string
  RegionsDescriptionRu: string
  Index1: string
  Index2: string
  Delivery1: string
  Delivery2: string
  Delivery3: string
  Delivery4: string
  Delivery5: string
  Delivery6: string
  Delivery7: string
  SpecialCashCheck: number
  Warehouse: string
  DeliveryCityRef?: string // Для використання в getWarehouses (з searchSettlements)
}

export interface NovaPoshtaShippingCost {
  Cost: number
  EstimatedDeliveryDate: string
}

class NovaPoshtaClient {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  private async request<T>(
    modelName: string,
    calledMethod: string,
    methodProperties: Record<string, unknown> = {}
  ): Promise<NovaPoshtaResponse<T>> {
    if (!this.apiKey) {
      throw new Error('Nova Poshta API key is not configured')
    }

    const requestBody: NovaPoshtaRequest = {
      apiKey: this.apiKey,
      modelName,
      calledMethod,
      methodProperties,
    }

    try {
      const response = await fetch(NOVA_POSHTA_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        throw new Error(`Nova Poshta API error: ${response.statusText}`)
      }

      const data: NovaPoshtaResponse<T> = await response.json()

      // Логування для діагностики
      if (process.env.NODE_ENV === 'development') {
        console.log('[Nova Poshta API] Request:', {
          modelName,
          calledMethod,
          methodProperties,
        })
        console.log('[Nova Poshta API] Response:', {
          success: data.success,
          dataLength: data.data?.length || 0,
          errors: data.errors,
          warnings: data.warnings,
          totalCount: data.info?.totalCount,
        })
      }

      if (!data.success && data.errors.length > 0) {
        console.error('[Nova Poshta API] Errors:', data.errors)
        throw new Error(`Nova Poshta API errors: ${data.errors.join(', ')}`)
      }

      return data
    } catch (error) {
      console.error('Nova Poshta API request error:', error)
      throw error
    }
  }

  // Отримання списку міст
  async getCities(searchString?: string): Promise<NovaPoshtaCity[]> {
    if (!searchString || searchString.length < 2) {
      return []
    }

    // Очищаємо рядок від зайвих пробілів та перетворюємо на правильний формат
    const cleanSearchString = searchString.trim()

    // Використовуємо searchSettlements для пошуку за частиною назви
    // Це дозволяє знаходити міста, які містять введений текст, а не тільки починаються з нього
    const searchMethodProperties = {
      CityName: cleanSearchString,
      Limit: '100',
      Page: '1',
    }

    try {
      // Спочатку пробуємо searchSettlements (більш гнучкий пошук)
      const searchResponse = await this.request<any>('Address', 'searchSettlements', searchMethodProperties)

      if (process.env.NODE_ENV === 'development') {
        console.log('[Nova Poshta] searchSettlements response:', {
          dataLength: searchResponse.data?.length,
          firstItem: searchResponse.data?.[0],
          success: searchResponse.success,
        })
      }

      // Обробляємо відповідь searchSettlements
      // Структура: { data: [{ TotalCount: number, Addresses: [...] }] }
      if (searchResponse.data && searchResponse.data.length > 0) {
        const firstItem = searchResponse.data[0]
        
        if (process.env.NODE_ENV === 'development') {
          console.log('[Nova Poshta] searchSettlements firstItem structure:', {
            hasAddresses: !!firstItem?.Addresses,
            addressesIsArray: Array.isArray(firstItem?.Addresses),
            addressesLength: firstItem?.Addresses?.length,
            totalCount: firstItem?.TotalCount,
          })
        }
        
        // Перевіряємо, чи є Addresses в першому елементі
        if (firstItem && firstItem.Addresses && Array.isArray(firstItem.Addresses) && firstItem.Addresses.length > 0) {
          const cities = firstItem.Addresses.map((item: any) => {
            // searchSettlements повертає іншу структуру: MainDescription замість Description
            const description = item.MainDescription || item.Description || item.Present || ''
            const ref = item.Ref || ''
            
            if (!ref || !description) {
              if (process.env.NODE_ENV === 'development') {
                console.warn('[Nova Poshta] Invalid address item:', item)
              }
              return null
            }
            
            // Для getWarehouses потрібен DeliveryCity, а не Ref
            // Зберігаємо обидва ідентифікатори
            const deliveryCityRef = item.DeliveryCity || ref
            
            if (process.env.NODE_ENV === 'development') {
              console.log('[Nova Poshta] Mapping city:', {
                Ref: ref,
                DeliveryCity: item.DeliveryCity,
                DeliveryCityRef: deliveryCityRef,
                Description: description,
              })
            }
            
            return {
              Ref: ref,
              Description: description,
              DescriptionRu: item.DescriptionRu || description,
              Area: item.Area || '',
              AreaDescription: item.AreaDescription || item.Area || '',
              AreaDescriptionRu: item.AreaDescriptionRu || item.Area || '',
              SettlementType: item.SettlementTypeCode || item.SettlementType || '',
              SettlementTypeDescription: item.SettlementTypeCode || item.SettlementType || '',
              SettlementTypeDescriptionRu: item.SettlementTypeCode || item.SettlementType || '',
              Region: item.Region || '',
              RegionsDescription: item.Region || '',
              RegionsDescriptionRu: item.Region || '',
              Index1: item.Index1 || '',
              Index2: item.Index2 || '',
              Delivery1: item.Delivery1 || '',
              Delivery2: item.Delivery2 || '',
              Delivery3: item.Delivery3 || '',
              Delivery4: item.Delivery4 || '',
              Delivery5: item.Delivery5 || '',
              Delivery6: item.Delivery6 || '',
              Delivery7: item.Delivery7 || '',
              SpecialCashCheck: item.SpecialCashCheck || 0,
              Warehouse: item.Warehouse || item.Warehouses?.toString() || '',
              // Зберігаємо DeliveryCity для використання в getWarehouses
              DeliveryCityRef: deliveryCityRef,
            }
          }).filter((city): city is NovaPoshtaCity => city !== null)

          if (process.env.NODE_ENV === 'development') {
            console.log('[Nova Poshta] searchSettlements found:', cities.length, 'valid cities for:', cleanSearchString)
            if (cities.length > 0) {
              console.log('[Nova Poshta] First city example:', {
                Ref: cities[0].Ref,
                Description: cities[0].Description,
              })
            }
          }

          return cities
        } else {
          if (process.env.NODE_ENV === 'development') {
            console.warn('[Nova Poshta] searchSettlements: No valid Addresses found in response')
          }
        }
      }
    } catch (searchError) {
      if (process.env.NODE_ENV === 'development') {
        console.log('[Nova Poshta] searchSettlements failed, trying getCities:', searchError)
      }
    }

    // Fallback: використовуємо стандартний getCities
    try {
      const methodProperties: Record<string, string> = {
        Limit: '100',
        Page: '1',
      }
      
      if (cleanSearchString) {
        methodProperties.CityName = cleanSearchString
      }

      const response = await this.request<{
        Ref: string
        Description: string
        DescriptionRu: string
        Area: string
        AreaDescription: string
        AreaDescriptionRu: string
        SettlementType: string
        SettlementTypeDescription: string
        SettlementTypeDescriptionRu: string
        Region: string
        RegionsDescription: string
        RegionsDescriptionRu: string
        Index1: string
        Index2: string
        Delivery1: string
        Delivery2: string
        Delivery3: string
        Delivery4: string
        Delivery5: string
        Delivery6: string
        Delivery7: string
        SpecialCashCheck: number
        Warehouse: string
      }>('Address', 'getCities', methodProperties)

      // Перевіряємо, чи є дані
      if (!response.data || !Array.isArray(response.data) || response.data.length === 0) {
        if (process.env.NODE_ENV === 'development') {
          console.log('[Nova Poshta] getCities returned empty array for:', cleanSearchString)
        }
        return []
      }

      // Фільтруємо результати, щоб показувати тільки ті, що відповідають запиту
      const filteredData = response.data.filter((item) => {
        const description = (item.Description || '').toLowerCase()
        const searchLower = cleanSearchString.toLowerCase()
        return description.startsWith(searchLower) || description.includes(searchLower)
      })

      // Маппимо дані
      const mappedCities = filteredData.map((item) => ({
        Ref: item.Ref || '',
        Description: item.Description || '',
        DescriptionRu: item.DescriptionRu || '',
        Area: item.Area || '',
        AreaDescription: item.AreaDescription || '',
        AreaDescriptionRu: item.AreaDescriptionRu || '',
        SettlementType: item.SettlementType || '',
        SettlementTypeDescription: item.SettlementTypeDescription || '',
        SettlementTypeDescriptionRu: item.SettlementTypeDescriptionRu || '',
        Region: item.Region || '',
        RegionsDescription: item.RegionsDescription || '',
        RegionsDescriptionRu: item.RegionsDescriptionRu || '',
        Index1: item.Index1 || '',
        Index2: item.Index2 || '',
        Delivery1: item.Delivery1 || '',
        Delivery2: item.Delivery2 || '',
        Delivery3: item.Delivery3 || '',
        Delivery4: item.Delivery4 || '',
        Delivery5: item.Delivery5 || '',
        Delivery6: item.Delivery6 || '',
        Delivery7: item.Delivery7 || '',
        SpecialCashCheck: item.SpecialCashCheck || 0,
        Warehouse: item.Warehouse || '',
      }))

      if (process.env.NODE_ENV === 'development') {
        console.log('[Nova Poshta] getCities found:', mappedCities.length, 'cities for:', cleanSearchString)
      }

      return mappedCities
    } catch (error) {
      console.error('[Nova Poshta] getCities error:', error)
      return []
    }
  }

  // Отримання списку відділень
  async getWarehouses(
    cityRef?: string,
    cityName?: string,
    warehouseType?: string
  ): Promise<NovaPoshtaWarehouse[]> {
    const methodProperties: Record<string, unknown> = {
      Page: '1',
      Limit: '100',
    }

    if (cityRef) {
      methodProperties.CityRef = cityRef
    }

    if (cityName) {
      methodProperties.CityName = cityName
    }

    if (warehouseType) {
      methodProperties.TypeOfWarehouse = warehouseType
    }

    const response = await this.request<NovaPoshtaWarehouse>(
      'Address',
      'getWarehouses',
      methodProperties
    )

    return response.data
  }

  // Розрахунок вартості доставки
  async calculateShippingCost(params: {
    citySender: string
    cityRecipient: string
    weight: number
    cost: number
    serviceType?: string
    cargoType?: string
  }): Promise<NovaPoshtaShippingCost> {
    const methodProperties = {
      CitySender: params.citySender,
      CityRecipient: params.cityRecipient,
      Weight: params.weight.toString(),
      Cost: params.cost.toString(),
      ServiceType: params.serviceType || 'WarehouseWarehouse',
      CargoType: params.cargoType || 'Cargo',
      SeatsAmount: '1',
    }

    const response = await this.request<{
      Cost: string
      EstimatedDeliveryDate: string
    }>('InternetDocument', 'getDocumentPrice', methodProperties)

    if (response.data.length === 0) {
      throw new Error('Не вдалося розрахувати вартість доставки')
    }

    const data = response.data[0]

    return {
      Cost: parseFloat(data.Cost) || 0,
      EstimatedDeliveryDate: data.EstimatedDeliveryDate || '',
    }
  }
}

// Експорт синглтону клієнта
export const novaPoshtaClient = new NovaPoshtaClient(NOVA_POSHTA_API_KEY)

