import { test } from 'node:test'
import assert from 'node:assert/strict'
import { selectOffer, offerFor, discountLabel, offerUrl } from '../lib/pricing.ts'

test('обычная цена, равная и ошибочная старая цена', () => {
  for (const oldPrice of [undefined, 20000, 18000]) {
    const product = { price: 20000, oldPrice, volumes: [] }
    assert.equal(selectOffer(product).discount, 0)
    assert.equal(selectOffer(product).oldPrice, undefined)
    assert.equal(selectOffer(product, { sale: true }), undefined)
  }
})

test('скидка и граничные проценты', () => {
  assert.equal(offerFor({ price: 20000, oldPrice: 25000 }).discount, 20)
  assert.equal(discountLabel(offerFor({ price: 9999, oldPrice: 10000 }).discount), '<1%')
  assert.equal(discountLabel(offerFor({ price: 1, oldPrice: 10000 }).discount), '−99%')
})

const product = {
  price: 12000, oldPrice: 19000,
  volumes: [
    { label: '30 мл', price: 12000 },
    { label: '100 мл', price: 38000, oldPrice: 40000 },
    { label: '50 мл', price: 22500, oldPrice: 30000 },
  ],
}

test('по умолчанию выбран самый доступный акционный объём', () => {
  const offer = selectOffer(product)
  assert.equal(offer.label, '50 мл')
  assert.equal(offer.discount, 25)
  assert.equal(decodeURIComponent(offerUrl('mask', offer)), '/catalog/mask?volume=50 мл')
  assert.equal(product.volumes[0].label, '30 мл')
})

test('границы цен и скидка применяются к одному объёму', () => {
  assert.equal(selectOffer(product, { min: '38000', sale: true }).discount, 5)
  assert.equal(selectOffer(product, { max: '12000', sale: true }), undefined)
  assert.equal(selectOffer(product, { max: '12000' }).discount, 0)
  assert.equal(selectOffer(product, { min: '14000', max: '21000' }), undefined)
})
