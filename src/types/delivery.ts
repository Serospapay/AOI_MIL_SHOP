export interface DeliveryCity {
  Ref: string
  Description: string
  DescriptionRu: string
  Area: string
  AreaDescription: string
  DeliveryCityRef?: string // Для використання в getWarehouses (з searchSettlements)
}

export interface DeliveryWarehouse {
  Ref: string
  Description: string
  DescriptionRu: string
  ShortAddress: string
  ShortAddressRu: string
  Phone: string
  CityRef: string
  CityDescription: string
  Number: string
}

export interface ShippingCost {
  cost: number
  estimatedDeliveryDate?: string
}

export interface DeliveryInfo {
  city: DeliveryCity
  warehouse: DeliveryWarehouse
  shippingCost?: ShippingCost
}

