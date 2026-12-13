import Image from 'next/image'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { formatPrice, plural, type Product } from '@/lib/catalog'

function priceLabel(product: Product) {
  return `${product.category === 'Макияж глаз' && product.shades.length > 1 ? 'от ' : ''}${formatPrice(product.price)}`
}

function Favorite({ product, active, onToggle }: { product: Product; active: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="favorite-button" aria-label={`Избранное: ${product.title}`} aria-pressed={active} onClick={onToggle}>
      <Heart aria-hidden="true" size={15} strokeWidth={1.8} />
    </button>
  )
}

export function ProductCard({ product, priority, favorite, onFavorite }: { product: Product; priority: boolean; favorite: boolean; onFavorite: () => void }) {
  const { title, brand, image, shades, category } = product
  const variantLabel = category === 'Макияж глаз' ? plural(shades.length, 'оттенок', 'оттенка', 'оттенков') : plural(shades.length, 'вариант', 'варианта', 'вариантов')

  return (
    <article className="product-card">
      <div className="product-visual">
        <Link href={`/catalog/${product.id}`} className="product-image-link" aria-label={`Подробнее: ${title}`}>
          <Image src={image} alt="" width={450} height={600} preload={priority} />
        </Link>
        <Favorite product={product} active={favorite} onToggle={onFavorite} />
      </div>
      <div className="product-copy">
        <p className="product-brand">{brand}</p>
        <h3><Link href={`/catalog/${product.id}`} className="product-title">{title}</Link></h3>
        {shades.length > 0 && <p className="product-variants">{shades.length} {variantLabel}</p>}
        <p className="product-price">{priceLabel(product)}</p>
      </div>
    </article>
  )
}
