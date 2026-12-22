import type { Metadata } from 'next'
import { catalogUrl, formatPrice } from './catalog'
import { selectOffer } from './pricing'
import type { getPublishedProducts } from './products'

type Product = Awaited<ReturnType<typeof getPublishedProducts>>[number]
const siteName = 'AYANA Beauty'

// Указывайте SITE_URL только для основного сайта, перед сборкой.
function getOrigin() {
  const value = 'https://ayana.kz'
  if (!value || process.env.NODE_ENV !== 'production' ||
      (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production')) return undefined

  const url = new URL(value)
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash ||
      url.username || url.password || url.hostname === 'localhost') {
    throw new Error('В SITE_URL нужен адрес вида https://ваш-домен.kz без пути и параметров')
  }
  return url.origin
}

export const origin = getOrigin()
export const productPath = (id: string) => '/catalog/' + encodeURIComponent(id)

export function pageMetadata(
  path: string, title: string, description: string, image = '/img/dear-banner.webp',
): Metadata {
  const url = origin ? origin + path : undefined
  const images = origin ? [new URL(image, origin).href] : []
  return {
    title: { absolute: title },
    description,
    robots: { index: Boolean(origin), follow: true },
    alternates: url ? { canonical: url } : undefined,
    openGraph: { type: 'website', locale: 'ru_KZ', siteName, title, description, url, images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

export function productMetadata(p: Product) {
  const title = p.title.trim()
  const name = title.toLowerCase().startsWith(p.brand.toLowerCase() + ' ') ? title : p.brand + ' ' + title
  const offer = selectOffer(p)
  const price = formatPrice(offer.price) + (offer.label ? ' за ' + offer.label : '')
  return pageMetadata(
    productPath(p.id),
    name + ' | AYANA Beauty',
    name + '. Цена — ' + price + '. Свяжитесь с AYANA Beauty в WhatsApp.',
    p.image,
  )
}

export function productSchema(p: Product) {
  if (!origin) return null
  const url = origin + productPath(p.id)
  const prices = p.volumes.map(v => v.price)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: p.title.trim(),
        sku: p.id,
        description: p.description.trim() || undefined,
        url,
        brand: { '@type': 'Brand', name: p.brand },
        image: [...new Set([p.image, ...p.gallery])].map(src => new URL(src, origin).href),
        offers: prices.length > 1 ? {
          '@type': 'AggregateOffer',
          url,
          priceCurrency: 'KZT',
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: prices.length,
        } : {
          '@type': 'Offer',
          url,
          priceCurrency: 'KZT',
          price: prices[0] ?? p.price,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Каталог', item: origin + '/catalog' },
          { '@type': 'ListItem', position: 2, name: p.brand, item: origin + '/catalog?brand=' + encodeURIComponent(p.brand) },
          { '@type': 'ListItem', position: 3, name: p.sections[0], item: origin + catalogUrl(p.sections[0]) },
          { '@type': 'ListItem', position: 4, name: p.category, item: origin + catalogUrl(p.sections[0], [p.category]) },
          { '@type': 'ListItem', position: 5, name: p.title.trim(), item: url },
        ],
      },
    ],
  }
}

export function storeSchema() {
  if (!origin) return null
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', name: siteName, alternateName: 'AYANA', url: origin + '/', inLanguage: 'ru-KZ' },
      { '@type': 'OnlineStore', name: siteName, url: origin + '/', logo: origin + '/img/ayanalogo2.png',
        email: 'info@ayana.kz', telephone: '+77005096169',
        sameAs: ['https://www.instagram.com/ayanabeauty_kz/'],
        address: { '@type': 'PostalAddress', addressCountry: 'KZ', addressLocality: 'Астана', streetAddress: 'Туран 55/4' },
      },
    ],
  }
}
