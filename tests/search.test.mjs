import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCatalogSearch } from '../lib/search.ts'
import { selectOffer, offerUrl } from '../lib/pricing.ts'

function product(id, characteristics, extra = {}) {
  return {
    id, title: 'Крем', brand: 'CELL29', sections: ['Для лица'], category: 'Кремы',
    price: 10000, volumes: [], characteristics, ...extra,
  }
}

const products = [
  product('small', 'Объём: 50 мл'),
  product('large', 'Объем: 150 мл'),
  product('lotion', 'Объем: 250ml'),
  product('shampoo', 'Объем: 350 МЛ'),
  product('diffuser', 'Срок: 50 дней\nОбъём: 160 мл'),
  product('sun', 'Защита: SPF 50+\nОбъем: 30 мл'),
  product('sachet', 'Вес: 50 г'),
  product('oil', 'Объем: 115/50 мл', { title: 'Масло', category: 'Масло' }),
  product('serum', 'Объем: 5 флаконов по 10 мл', { title: 'Сыворотка' }),
  product('powder', 'Вес: 6,5 г'),
]
const search = createCatalogSearch(products)
const ids = query => search(query).map(p => p.id)

test('50 мл — единая величина, независимо от пробелов, регистра и алфавита', () => {
  for (const query of ['50 мл', '50мл', '50 ml', '50ML', 'объём: 50 МЛ.', 'объем 50 миллилитров', '50.0 ml']) {
    assert.deepEqual(ids(query), ['small', 'oil'], query)
  }
  assert.deepEqual(ids('150 мл'), ['large'])
  assert.deepEqual(ids('250 мл'), ['lotion'])
  assert.deepEqual(ids('350 мл'), ['shampoo'])
  assert.deepEqual(ids('50 г'), ['sachet'])
  assert.deepEqual(ids('50 мг'), [])
})

test('числа не совпадают с частью другого числа, SPF и сроки не задают объём', () => {
  assert.deepEqual(ids('50'), ['small', 'diffuser', 'sachet', 'oil'])
  assert.deepEqual(ids('50 дней'), ['diffuser'])
  assert.deepEqual(ids('spf50'), ['sun'])
  assert.deepEqual(ids('СПФ 50+'), ['sun'])
  assert.deepEqual(ids('30 мл'), ['sun'])
  assert.deepEqual(ids('5'), ['serum'])
  assert.deepEqual(ids('5 мл'), [])
})

test('общая единица после дроби, количество флаконов и десятичная запятая', () => {
  assert.deepEqual(ids('115 ml'), ['oil'])
  assert.deepEqual(ids('115/50 мл'), ['oil'])
  assert.deepEqual(ids('10 мл'), ['serum'])
  assert.deepEqual(ids('5×10мл'), ['serum'])
  assert.deepEqual(ids('6.50 g'), ['powder'])
  assert.deepEqual(ids('6,5 г'), ['powder'])
  assert.deepEqual(ids('5 г'), [])
})

test('слова, словоформы, названия брендов и количество работают вместе', () => {
  assert.deepEqual(ids('крема 50мл'), ['small'])
  assert.deepEqual(ids('50 ml масел'), ['oil'])
  assert.deepEqual(ids('CELL29 сывороток 10 мл'), ['serum'])
  assert.deepEqual(ids('10мл сыворот'), ['serum'])
  assert.deepEqual(ids('крем 50мл для рук'), [])
  assert.equal(search('  — '), products)
  assert.deepEqual(ids('50 мл'), ['small', 'oil'])
})

test('при нескольких объёмах цена, ссылка и скидка относятся к найденному варианту', () => {
  const item = product('mask', 'Объем: 250 мл', {
    volumes: [
      { label: '150 мл', price: 10000, oldPrice: 15000 },
      { label: '50 ml', price: 12000 },
    ],
  })
  const find = createCatalogSearch([item])
  const [match] = find('объем 50 мл')
  assert.equal(selectOffer(match).price, 12000)
  assert.equal(selectOffer(match, { sale: true }), undefined)
  assert.equal(selectOffer(match, { max: '11000' }), undefined)
  assert.equal(decodeURIComponent(offerUrl(item.id, selectOffer(match))), '/catalog/mask?volume=50 ml')
  assert.deepEqual(find('250 мл'), [])
  assert.equal(find('150 мл')[0].volumes[0].label, '150 мл')
  assert.equal(find('крем')[0].volumes.length, 2)
  assert.equal(item.volumes.length, 2)
})
