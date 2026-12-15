import { pageMetadata } from '@/lib/seo'
import { Catalog } from '@/components/catalog'
import './catalog.css'
import { getCatalogProducts } from '@/lib/products'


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
    <div>
      <Catalog products={products} />
    </div>
  )
}
