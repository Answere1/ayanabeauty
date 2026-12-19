import type { MetadataRoute } from 'next'
import { getPublishedProducts } from '@/lib/products'
import { origin, productPath } from '@/lib/seo'

export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!origin) return []
  const products = await getPublishedProducts()
  const paths = ['/', '/catalog', '/brands/cell29', '/about', '/contacts', ...products.map(p => productPath(p.id))]
  return paths.map(path => ({ url: origin + path }))
}
