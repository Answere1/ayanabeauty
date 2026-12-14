import { pageMetadata } from '@/lib/seo'
import { Catalog } from '@/components/catalog'
import { Inter } from 'next/font/google'
import './catalog.css'
import { getCatalogProducts } from '@/lib/products'

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' })

export const metadata = pageMetadata(
  '/catalog',
  'Каталог косметики и парфюмерии CELL29 и DearIrean | AYANA',
  'Сравните цены на кремы, сыворотки, средства для волос и парфюмерию. В каталоге AYANA можно выбрать бренд, категорию и диапазон цен.',
  '/img/cell29-banner.webp',
)

export default async function Page() {
  'use cache'
  const products = await getCatalogProducts()
  return (
    <div className={inter.className}>
      <Catalog products={products} />
    </div>
  )
}
