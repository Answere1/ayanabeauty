import { createCms } from 'v0-cms'
import { Catalog } from '@/components/catalog'
import config from '@/v0-cms.config'
import './catalog.css'
import { Inter } from 'next/font/google'


const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' })


const cms = createCms({ config })

export default async function Page() {
  'use cache'
  const entries = await cms.getEntries('products')
  const products = entries
    .filter(({ data }) => data.status === 'published' && data.stock > 0)
    .map(({ slug, data }) => ({ ...data, id: slug }))
    .sort((a, b) => a.order - b.order)

 return (
  <div className={inter.className}>
    <Catalog products={products} />
  </div>
)
}
