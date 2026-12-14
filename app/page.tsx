import JsonLd from '@/components/JsonLd'
import { pageMetadata, storeSchema } from '@/lib/seo'
import HomeClient from './home-client'
import { getCatalogProducts } from '@/lib/products'

export const metadata = pageMetadata(
  '/',
  'AYANA Beauty — косметика и парфюмерия в Астане',
  'В каталоге AYANA Beauty — косметика CELL29 и DearIrean для лица, тела и волос, а также парфюмерия. Уточните наличие и оформите заказ в WhatsApp.',
)

const featuredIds = [
  'lipstick',
  'fragrance-mini',
  'bb',
  'gen3-cream',
]

export default async function Page() {
  const products = await getCatalogProducts()

  const featuredProducts = featuredIds.flatMap((id) => {
    const product = products.find((item) => item.id === id)
    if (!product) return []

    return [{
      id: product.id,
      name: product.title,
      image: product.image,
    }]
  })

  return (
    <>
      <JsonLd data={storeSchema()} />
      <h1 style={{
        position: 'absolute', width: 1, height: 1, overflow: 'hidden',
        clipPath: 'inset(50%)', whiteSpace: 'nowrap', margin: 0,
      }}>AYANA Beauty — косметика и парфюмерия в Астане</h1>
      <HomeClient products={featuredProducts} />
    </>
  )
}
