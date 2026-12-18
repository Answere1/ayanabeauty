import type { Pricing } from './pricing'

export type Product = Pricing & {
  id: string
  title: string
  brand: string
  image: string
  order: number
  bestseller: boolean
  sections: string[]
  category: string
  description: string
  shades: string[]
  characteristics: string
}

export const popularSection = 'Популярные'
export const sections = [ popularSection, 'Для лица','Для тела', 'Для рук', 'Для волос', 'Солнце' , 'Парфюмерия', 'Для дома', 'Боксы', 'Протоколы', 'Разное' ]

const numberFormat = new Intl.NumberFormat('ru-KZ')
const pluralRules = new Intl.PluralRules('ru')

export function formatNumber(number: number) {
  return numberFormat.format(number)
}

export function formatPrice(price: number) {
  return `${formatNumber(price)} ₸`
}

export function plural(number: number, one: string, few: string, many: string) {
  const rule = pluralRules.select(number)
  return rule === 'one' ? one : rule === 'few' ? few : many
}


export function catalogUrl(section: string, categories: string[] = []) {
  const params = new URLSearchParams()
  if (section !== 'Все') params.set('section', section)
  for (const category of categories) params.append('category', category)
  return params.size ? `/catalog?${params}` : '/catalog'
}
