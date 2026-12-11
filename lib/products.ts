import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

const cms = createCms({ config })

export async function getCatalogProducts() {
  'use cache'

  const entries = await cms.getEntries('products')

  return entries
    .filter(({ data }) => data.status === 'published' && data.stock > 0)
    .map(({ slug, data }) => ({ ...data, id: slug }))
    .sort((a, b) => a.order - b.order)
}