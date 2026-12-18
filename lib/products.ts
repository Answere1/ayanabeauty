import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'
import { popularSection } from './catalog'

const cms = createCms({ config })

export async function getPublishedProducts() {

  const entries = await cms.getEntries('products')

  return entries
    .filter(({ data }) => data.status === 'published')
    .map(({ slug, data }) => ({ ...data, id: slug }))
    .sort((a, b) => a.order - b.order)
}

export async function getCatalogProducts() {
  const products = await getPublishedProducts()
  return products.map(p => ({
    id: p.id,
    title: p.title,
    brand: p.brand,
    image: p.image,
    price: p.price,
    oldPrice: p.oldPrice,
    volumes: p.volumes,
    order: p.order,
    bestseller: p.bestseller,
    // Сохраняем исходные разделы товара и добавляем подборку только в каталоге.
    sections: p.bestseller ? [...p.sections, popularSection] : p.sections,
    category: p.category,
    description: p.description,
    shades: p.shades,
    characteristics: p.characteristics,
  }))
}
