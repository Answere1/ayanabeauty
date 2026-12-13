import HomeClient from './home-client'
import { getCatalogProducts } from '@/lib/products'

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

  return <HomeClient products={featuredProducts} />
}