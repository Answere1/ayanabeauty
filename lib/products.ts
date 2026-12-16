import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

const cms = createCms({ config })

export async function getPublishedProducts() {
  'use cache'

  const entries = await cms.getEntries('products')

  return entries
    .filter(({ data }) => data.status === 'published')
    .map(({ slug, data }) => ({ ...data, id: slug }))
    .sort((a, b) => a.order - b.order)
}

export async function getCatalogProducts() {
  const products = await getPublishedProducts()
  // Передаём в браузер только поля витрины.
  return products.map(p => ({
    id: p.id,
    title: p.title,
    brand: p.brand,
    image: p.image,
    price: p.price,
    order: p.order,
    sections: p.sections,
    category: p.category,
    description: p.description,
    characteristics: p.characteristics,
    shades: p.shades,
  }))
}
