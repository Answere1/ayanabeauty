import HomeClient from './home-client'
import { getCatalogProducts } from '@/lib/products'
import { formatPrice } from '@/lib/catalog'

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
      description: product.description,
      image: product.image,
      price: formatPrice(product.price),
    }]
  })

  return <HomeClient products={featuredProducts} />
}