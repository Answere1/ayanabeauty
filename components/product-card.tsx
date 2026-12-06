import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { Heart, X } from 'lucide-react'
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

export function ProductCard({ product, priority, favorite, onFavorite, onOpen }: { product: Product; priority: boolean; favorite: boolean; onFavorite: () => void; onOpen: () => void }) {
  const { title, brand, image, shades, category } = product
  const variantLabel = category === 'Макияж глаз' ? plural(shades.length, 'оттенок', 'оттенка', 'оттенков') : plural(shades.length, 'вариант', 'варианта', 'вариантов')

  return (
    <article className="product-card">
      <div className="product-visual">
        <button type="button" className="product-image-link" aria-label={`Подробнее: ${title}`} onClick={onOpen}>
          <Image src={image} alt="" width={450} height={600} preload={priority} />
        </button>
        <Favorite product={product} active={favorite} onToggle={onFavorite} />
      </div>
      <div className="product-copy">
        <p className="product-brand">{brand}</p>
        <h3><button type="button" className="product-title" onClick={onOpen}>{title}</button></h3>
        {shades.length > 0 && <p className="product-variants">{shades.length} {variantLabel}</p>}
        <p className="product-price">{priceLabel(product)}</p>
      </div>
    </article>
  )
}

export function ProductDialog({ product, favorite, onFavorite, onClose }: { product: Product; favorite: boolean; onFavorite: () => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="product-dialog" aria-labelledby="product-dialog-title" onClose={onClose} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="product-dialog-content">
        <button type="button" className="dialog-close round-button" aria-label="Закрыть карточку" onClick={() => dialog.current?.close()}><X aria-hidden="true" size={18} /></button>
        <Image src={product.image} alt={`Упаковка: ${product.title}`} width={450} height={600} />
        <div className="product-dialog-copy">
          <p className="product-brand">{product.brand}</p>
          <h2 id="product-dialog-title">{product.title}</h2>
          <p className="dialog-description">{product.description}</p>
          {product.shades.length > 0 && (
            <label className="dialog-variants">
              {product.category === 'Макияж глаз' ? 'Оттенок' : 'Вариант'}
              <select>{product.shades.map(shade => <option key={shade}>{shade}</option>)}</select>
            </label>
          )}
          <p className="product-price">{priceLabel(product)}</p>
          <button type="button" className="dialog-favorite" aria-pressed={favorite} onClick={onFavorite}>
            <Heart aria-hidden="true" size={16} fill={favorite ? 'currentColor' : 'none'} />
            {favorite ? 'В избранном' : 'В избранное'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
