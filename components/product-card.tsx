import Image from 'next/image'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { plural, type Product } from '@/lib/catalog'

import { offerUrl, type Offer } from '@/lib/pricing'
import { ProductPrice, ProductBadges } from './product-price'

function Favorite({ product, active, onToggle }: { product: Product; active: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="favorite-button" aria-label={`Избранное: ${product.title}`} aria-pressed={active} onClick={onToggle}>
      <Heart aria-hidden="true" size={15} strokeWidth={1.8} />
    </button>
  )
}

export function ProductCard({ product, offer, priority, favorite, onFavorite }: { product: Product; offer: Offer; priority: boolean; favorite: boolean; onFavorite: () => void }) {
  const { title, brand, image, shades, category } = product
  const href = offerUrl(product.id, offer)
  const variantLabel = category === 'Макияж глаз' ? plural(shades.length, 'оттенок', 'оттенка', 'оттенков') : plural(shades.length, 'вариант', 'варианта', 'вариантов')

  return (
    <article className="product-card">
      <div className="product-visual">
        <Link href={href} className="product-image-link" aria-label={`Подробнее: ${title}`}>
          <Image src={image} alt="" width={450} height={600} preload={priority} />
        </Link>
        <ProductBadges discount={offer.discount} bestseller={product.bestseller} />
        <Favorite product={product} active={favorite} onToggle={onFavorite} />
      </div>
      <div className="product-copy">
        <p className="product-brand">{brand}</p>
        <h3><Link href={href} className="product-title">{title}</Link></h3>
        {shades.length > 0 && <p className="product-variants">{shades.length} {variantLabel}</p>}
        <p className="product-price"><ProductPrice offer={offer} from={category === 'Макияж глаз' && shades.length > 1} /></p>
      </div>
    </article>
  )
}
