import type { Product } from './catalog'

const units = new Map([
  ['мл', 'мл'], ['ml', 'мл'], ['миллилитр', 'мл'], ['миллилитра', 'мл'], ['миллилитров', 'мл'],
  ['л', 'л'], ['l', 'л'], ['литр', 'л'], ['литра', 'л'], ['литров', 'л'],
  ['г', 'г'], ['гр', 'г'], ['g', 'г'], ['gr', 'г'], ['грамм', 'г'], ['грамма', 'г'], ['граммов', 'г'],
  ['мг', 'мг'], ['mg', 'мг'], ['кг', 'кг'], ['kg', 'кг'],
])

// Сравниваем десятичные значения как строки, без округления.
function decimal(value: string) {
  const [whole, fraction] = value.split(/[.,]/)
  const tail = fraction?.replace(/0+$/, '')
  return whole.replace(/^0+(?=\d)/, '') + (tail ? '.' + tail : '')
}

function parse(text: string) {
  const tokens = text.normalize('NFKC').toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/(\d)\s*[xх×]\s*(?=\d)/gu, '$1 ')
    .match(/\d+(?:[.,]\d+)?|\p{L}+|[/%+\n]/gu) ?? []
  const words: string[] = []
  const sizes: string[] = []

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    if (!/^\d/.test(token)) {
      if (/^\p{L}/u.test(token)) words.push(token === 'спф' ? 'spf' : token)
      continue
    }

    // В «115/50 мл» единица относится к обоим числам, в «5 по 10 мл» только к 10.
    const isSpf = tokens[i - 1] === 'spf' || tokens[i - 1] === 'спф'
    const values = [decimal(token)]
    while (tokens[i + 1] === '/' && /^\d/.test(tokens[i + 2])) {
      i += 2
      values.push(decimal(tokens[i]))
    }
    const unit = units.get(tokens[i + 1])
    if (unit) {
      for (const value of values) sizes.push(value + unit)
      i++
    } else if (isSpf) {
      words[words.length - 1] = 'spf' + values[0]
    } else {
      words.push(...values)
    }
  }
  return { words, sizes }
}

const exceptions = new Map([
  ['масел', 'масл'],
  ['сывороток', 'сыворотк'],
  ['масок', 'маск'],
  ['пенок', 'пенк'],
  ['щеток', 'щетк'],
  ['духов', 'дух'],
])

const ending = /(?:иями|ями|ами|ыми|ими|ого|его|ому|ему|ую|юю|ая|яя|ое|ее|ые|ие|ый|ий|ой|ых|их|ым|им|ою|ею|ах|ях|ам|ям|ом|ем|ов|ев|ей|а|я|ы|и|у|ю|е|о|ь|й)$/u

function stem(word: string) {
  if (word.length < 4 || !/^[а-я]+$/u.test(word)) return word
  const exception = exceptions.get(word)
  if (exception) return exception
  // В «бальзам» окончание -ам является частью корня, в «спрей» сохраняем е.
  if (word.endsWith('бальзам')) return word
  if (word.endsWith('спрей')) return word.slice(0, -1)
  const base = word.replace(ending, '')
  return base.length >= 3 ? base : word
}

export function createCatalogSearch(products: Product[]) {
  const index = products.map(product => {
    const { title, brand, category, sections, characteristics, volumes = [] } = product
    const { words, sizes } = parse([title, brand, category, ...sections, characteristics].join('\n'))
    const variants = volumes.map(volume => ({ volume, sizes: parse(volume.label).sizes }))
    // Если есть продаваемые объёмы, именно они определяют доступные варианты и цены.
    const byVolume = variants.some(v => v.sizes.length > 0)
    const measures = new Set(byVolume ? variants.flatMap(v => v.sizes) : sizes)
    for (const size of measures) {
      const split = size.search(/\p{L}/u)
      words.push(size.slice(0, split), size.slice(split))
    }
    return { product, variants, byVolume, measures, text: words.join(' '), stems: new Set(words.map(stem)) }
  })

  return (query: string) => {
    const { words, sizes } = parse(query)
    if (!words.length && !sizes.length) return products
    const terms = words
      .filter(word => !sizes.length || (word !== 'объем' && word !== 'вес'))
      .map(word => ({ word, base: stem(word), exact: /\d/.test(word) }))

    const results: Product[] = []
    for (const { product, variants, byVolume, measures, text, stems } of index) {
      if (!sizes.every(size => measures.has(size))) continue
      if (!terms.every(({ word, base, exact }) => stems.has(base) || (!exact && text.includes(word)))) continue

      if (sizes.length && byVolume) {
        // selectOffer проверит цену и скидку только у найденного объёма.
        const volumes = variants.filter(v => sizes.every(size => v.sizes.includes(size))).map(v => v.volume)
        if (volumes.length) results.push({ ...product, volumes })
      } else {
        results.push(product)
      }
    }
    return results
  }
}
