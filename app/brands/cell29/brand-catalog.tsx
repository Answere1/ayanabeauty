'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ProductBadges, ProductPrice } from '@/components/product-price'
import type { Offer } from '@/lib/pricing'
import { formatPrice } from '@/lib/catalog'
import s from './cell29.module.css'

type Item = {
  id: string
  name: string
  image: string
  description: string
  type: string
  group: string
  bestseller: boolean
  ingredients: string[]
  href: string
  offer: Offer
  protocol?: { name: string; href: string; offer: Offer }
}

const groups = ['Все', 'Базовый уход', 'Бустеры и ампулы', 'Кремы', 'Защита SPF', 'BB-крем и мист']

export default function BrandCatalog({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState('Все')
  const [product, setProduct] = useState<Item | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (product) dialog.current?.showModal()
  }, [product])

  const visible = filter === 'Все' ? items : items.filter(p => p.group === filter)

  return (
    <>
      <div className={s.filters} role="group" aria-label="Категории CELL:29">
        {groups.filter(group => group === 'Все' || items.some(p => p.group === group)).map(group => (
          <button key={group} type="button" aria-pressed={filter === group} onClick={() => setFilter(group)}>{group}</button>
        ))}
      </div>
      <div className={s.products}>
        {visible.map(p => (
          <Link className={s.card} href={p.href} key={p.id} prefetch={false} aria-haspopup="dialog"
            onNavigate={event => {
              event.preventDefault()
              setProduct(p)
            }}>
            <Image src={p.image} alt="" width={420} height={420} />
            <ProductBadges discount={p.offer.discount} bestseller={p.bestseller} />
            <span className={s.info}>
              <b>{p.name}</b>
              <small>{p.type}</small>
              <strong><ProductPrice offer={p.offer} showVolume={false} /></strong>
            </span>
          </Link>
        ))}
      </div>
      <dialog ref={dialog} className={s.dialog} aria-labelledby="cell29-title"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}
        onClose={() => setProduct(null)}>
        <button type="button" className={s.close} aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button>
        {product && (
          <div className={s.detail}>
            <Image src={product.image} width={600} height={600} alt={product.name} />
            <div className={s.summary}>
              <ProductBadges discount={product.offer.discount} bestseller={product.bestseller} inline />
              <span>{product.type}</span>
              <h3 id="cell29-title">{product.name}</h3>
              <p>{product.description}</p>
              {product.ingredients.length > 0 && <div>
                <b>Ключевые компоненты</b>
                <ul>{product.ingredients.map(ingredient => <li key={ingredient}>{ingredient}</li>)}</ul>
              </div>}
              {product.protocol && (
                <Link className={s.related} href={product.protocol.href} prefetch={false}>
                  Входит в набор <u>«{product.protocol.name}»</u> за {formatPrice(product.protocol.offer.price)}
                </Link>
              )}
              <strong><ProductPrice offer={product.offer} showVolume={false} /></strong>
              <div className={s.actions}>
                <a className={s.button} href={`https://wa.me/77005096169?text=${encodeURIComponent('Здравствуйте! Хочу заказать CELL:29 ' + product.name + ' (' + product.type + ').')}`} target="_blank" rel="noopener noreferrer">Заказать в WhatsApp</a>
                <Link className={s.outline} href={product.href} prefetch={false}>О товаре</Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
