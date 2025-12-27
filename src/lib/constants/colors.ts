export const CAMOUFLAGE_TYPES = {
  MULTICAM: 'multicam',
  WOODLAND: 'woodland',
  DESERT: 'desert',
  URBAN: 'urban',
  SOLID: 'solid',
} as const

export type CamouflageType = typeof CAMOUFLAGE_TYPES[keyof typeof CAMOUFLAGE_TYPES]

export const CAMOUFLAGE_LABELS: Record<CamouflageType, string> = {
  [CAMOUFLAGE_TYPES.MULTICAM]: 'Multicam',
  [CAMOUFLAGE_TYPES.WOODLAND]: 'Woodland',
  [CAMOUFLAGE_TYPES.DESERT]: 'Desert',
  [CAMOUFLAGE_TYPES.URBAN]: 'Urban',
  [CAMOUFLAGE_TYPES.SOLID]: 'Однотонний',
}

