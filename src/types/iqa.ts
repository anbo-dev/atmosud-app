export interface IQAIndice {
  valeur?: number
  couleur: string
  qualificatif: string
}

export interface IQAValeur {
  date_diffusion: string
  date_echeance: string
  echeance: number
  majoritaire: string[]
  indice: IQAIndice
}

export interface IQACommune {
  code_insee: string
  commune: string
  valeurs: Record<string, IQAValeur>
}

export type IQAResponse = Record<string, IQACommune>

// Scale ATMO officielle (1–10)
export const IQA_SCALE = [
  { label: 'Bon',                  min: 1, max: 2,  couleur: '#50F0E6' },
  { label: 'Moyen',                min: 3, max: 4,  couleur: '#50CCAA' },
  { label: 'Dégradé',             min: 5, max: 6,  couleur: '#F0E641' },
  { label: 'Mauvais',              min: 7, max: 8,  couleur: '#FF5050' },
  { label: 'Très mauvais',         min: 9, max: 9,  couleur: '#960032' },
  { label: 'Extrêmement mauvais', min: 10, max: 10, couleur: '#7D2181' },
] as const
