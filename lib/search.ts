import type { Product } from './catalog'

function tokenize(text: string) {
  return text.normalize('NFC').toLowerCase().replace(/ё/g, 'е').match(/[\p{L}\p{N}]+/gu) ?? []
}

// Формы с беглой гласной не сводятся к общей основе снятием окончания.
const exceptions = new Map([
  ['масел', 'масл'],
  ['сывороток', 'сыворотк'],
  ['масок', 'маск'],
  ['пенок', 'пенк'],
  ['щеток', 'щетк'],
  ['духов', 'дух'],
])

// Сначала проверяем длинные окончания. Сохраняем минимум три буквы основы.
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

// Индекс строится один раз для набора товаров, а не при каждом вводе буквы.
export function createCatalogSearch(products: Product[]) {
  const index = products.map(product => {
    const { title, brand, category, sections, characteristics } = product
    const words = tokenize([title, brand, category, ...sections, characteristics].join(' '))
    return { product, text: words.join(' '), stems: new Set(words.map(stem)) }
  })

  return (query: string) => {
    const words = tokenize(query)
    if (!words.length) return products
    const terms = words.map(word => ({ word, base: stem(word) }))

    // Сохраняем поиск по части слова и по кодам вроде GEN-3 или CELL29.
    return index
      .filter(({ text, stems }) =>
        terms.every(({ word, base }) => text.includes(word) || stems.has(base))
      )
      .map(({ product }) => product)
  }
}
