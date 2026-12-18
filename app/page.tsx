import JsonLd from '@/components/JsonLd'
import { pageMetadata, storeSchema } from '@/lib/seo'
import { selectOffer } from '@/lib/pricing'
import HomeClient from './home-client'
import { getCatalogProducts } from '@/lib/products'

export const metadata = pageMetadata(
  '/',
  'AYANA Beauty — косметика и парфюмерия в Астане',
  'В каталоге AYANA Beauty — косметика CELL29 и DearIrean для лица, тела и волос, а также парфюмерия. Уточните наличие и оформите заказ в WhatsApp.',
)

// Порядок показа на главной среди товаров с bestseller: true.
const featuredOrder = [
  'celinica',
  'phytopeel',
  'toner-cell',
  'eau',
]

// ID — имя файла из .v0-cms/products без расширения .md.
const dearireanIds = ['fragrance-hair', 'body-oil', 'hand-cream', 'lotion']
const cell29Ids = ['celinica', 'rejuvera', 'exo', 'tendew']

export default async function Page() {
  const products = await getCatalogProducts()
  const hits = products.filter(p => p.bestseller).map(p => p.id)
  const featuredIds = [...new Set([...featuredOrder.filter(id => hits.includes(id)), ...hits])].slice(0, 4)

  function selectProducts(ids: string[], brand?: string) {
    const available = products.filter(p =>
      !brand || (p.brand === brand && !featuredIds.includes(p.id))
    )
    const byId = new Map(available.map(p => [p.id, p]))
    // Запасные позиции из каталога добавляются после выбранных вручную.
    const order = brand ? [...new Set([...ids, ...byId.keys()])] : ids
    return order.flatMap(id => {
      const p = byId.get(id)
      return p ? [{ id: p.id, name: p.title, bestseller: p.bestseller, image: p.image, offer: selectOffer(p) }] : []
    }).slice(0, 4)
  }

  return (
    <>
      <JsonLd data={storeSchema()} />
      <h1 style={{
        position: 'absolute', width: 1, height: 1, overflow: 'hidden',
        clipPath: 'inset(50%)', whiteSpace: 'nowrap', margin: 0,
      }}>AYANA Beauty — косметика и парфюмерия в Астане</h1>
      <HomeClient
        products={selectProducts(featuredIds)}
        dearirean={selectProducts(dearireanIds, 'DEARIREAN')}
        cell29={selectProducts(cell29Ids, 'CELL29')}
      />
    </>
  )
}
