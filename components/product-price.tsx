import { formatPrice } from '@/lib/catalog'
import { discountLabel, type Offer } from '@/lib/pricing'
import s from './product-price.module.css'

export function SaleBadge({ discount }: { discount: number }) {
  if (!discount) return null
  return (
    <span className={s.badge}>
      <span className={s.sr}>Скидка </span>{discountLabel(discount)}
    </span>
  )
}

export function ProductBadges({ discount, bestseller, inline = false }: {
  discount: number; bestseller: boolean; inline?: boolean
}) {
  if (!discount && !bestseller) return null
  return (
    <span className={inline ? s.badges : `${s.badges} ${s.corner}`}>
      <SaleBadge discount={discount} />
      {bestseller && <span className={`${s.badge} ${s.hit}`}>Хит</span>}
    </span>
  )
}

export function ProductPrice({ offer, centered, from, showVolume = true }: {
  offer: Offer; centered?: boolean; from?: boolean; showVolume?: boolean
}) {
  return (
    <span className={s.prices} data-center={centered}>
      {showVolume && offer.label && <span className={s.volume}>{offer.label}</span>}
      <span className={offer.discount ? s.sale : undefined}>
        {from && !offer.label && 'от '}{formatPrice(offer.price)}
      </span>
      {offer.oldPrice && (
        <del className={s.old}><span className={s.sr}>Прежняя цена </span>{formatPrice(offer.oldPrice)}</del>
      )}
    </span>
  )
}
