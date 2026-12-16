export type Price = { price: number; oldPrice?: number }
export type Volume = Price & { label: string }
export type Pricing = Price & { volumes: Volume[] }
export type Offer = Price & { label?: string; discount: number }

export function offerFor({ price, oldPrice }: Price, label?: string): Offer {
  if (!oldPrice || oldPrice <= price) return { price, label, discount: 0 }
  // Небольшую разницу показываем как «<1%», никогда как «−0%» или «−100%».
  const percent = 100 * (oldPrice - price) / oldPrice
  const discount = percent < 1 ? percent : Math.min(99, Math.round(percent))
  return { price, oldPrice, label, discount }
}

export function discountLabel(value: number) {
  return value < 1 ? '<1%' : `−${value}%`
}

type PriceFilter = { min?: string; max?: string; sale?: boolean }


export function selectOffer(product: Pricing): Offer
export function selectOffer(product: Pricing, filters: PriceFilter): Offer | undefined
export function selectOffer(product: Pricing, filters: PriceFilter = {}) {
  const offers = product.volumes.length
    ? product.volumes.map(v => offerFor(v, v.label))
    : [offerFor(product)]
  return offers.filter(o =>
    (!filters.sale || o.discount > 0) &&
    (!filters.min || o.price >= Number(filters.min)) &&
    (!filters.max || o.price <= Number(filters.max))
  ).sort((a, b) => Number(!!b.discount) - Number(!!a.discount) || a.price - b.price)[0]
}

export function offerUrl(id: string, offer: Offer) {
  const path = '/catalog/' + encodeURIComponent(id)
  return offer.label ? path + '?volume=' + encodeURIComponent(offer.label) : path
}
