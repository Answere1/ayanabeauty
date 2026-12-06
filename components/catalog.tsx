'use client'

import { useRef, useState } from 'react'
import { AlignLeft, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatNumber, plural, sections, type Product } from '@/lib/catalog'
import { CatalogFilters, defaultFilters } from './catalog-filters'
import { ProductCard, ProductDialog } from './product-card'

const sortOptions = [
  ['recommended', 'Рекомендации'],
  ['price-up', 'Сначала дешевле'],
  ['price-down', 'Сначала дороже'],
  ['name', 'По названию'],
] as const

type Sort = (typeof sortOptions)[number][0]

function SectionNavigation({ active, onChange }: { active: string; onChange: (section: string) => void }) {
  const strip = useRef<HTMLDivElement>(null)

  function select(section: string) {
    onChange(section)
    const button = strip.current?.querySelectorAll('button')[sections.indexOf(section)]
    button?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  function move(offset: number) {
    const index = sections.indexOf(active)
    select(sections[(index + offset + sections.length) % sections.length])
  }

  return (
    <nav className="catalog-navigation" aria-label="Разделы каталога">
      <button type="button" className="round-button" onClick={() => move(-1)} aria-label="Предыдущий раздел"><ChevronLeft size={14} aria-hidden="true" /></button>
      <div ref={strip} className="catalog-navigation-strip">
        {sections.map(section => (
          <button type="button" className="section-link" aria-pressed={active === section} key={section} onClick={() => select(section)}>{section}</button>
        ))}
      </div>
      <button type="button" className="round-button" onClick={() => move(1)} aria-label="Следующий раздел"><ChevronRight size={14} aria-hidden="true" /></button>
    </nav>
  )
}

export function Catalog({ products }: { products: Product[] }) {
  const [section, setSection] = useState(sections[0])
  const [sort, setSort] = useState<Sort>('recommended')
  const [filters, setFilters] = useState(defaultFilters)
  const [favorites, setFavorites] = useState<string[]>([])
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [activeProduct, setActiveProduct] = useState<Product | null>(null)

  const brands = [...new Set(products.map(product => product.brand))]
  const categories = [...new Set(products.map(product => product.category))]
  const visibleProducts = products.filter(product => (
    (section === 'Все' || product.sections.includes(section)) &&
    (!filters.brands.length || filters.brands.includes(product.brand)) &&
    (!filters.categories.length || filters.categories.includes(product.category)) &&
    (!filters.min || product.price >= Number(filters.min)) &&
    (!filters.max || product.price <= Number(filters.max)) &&
    (!onlyFavorites || favorites.includes(product.id))
  ))

  if (sort === 'price-up') visibleProducts.sort((a, b) => a.price - b.price)
  if (sort === 'price-down') visibleProducts.sort((a, b) => b.price - a.price)
  if (sort === 'name') visibleProducts.sort((a, b) => a.title.localeCompare(b.title, 'ru'))

  const stock = visibleProducts.reduce((total, product) => total + product.stock, 0)
  const activeSortLabel = sortOptions.find(([value]) => value === sort)?.[1]

  function toggleFavorite(id: string) {
    setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  function reset() {
    setSection(sections[0])
    setFilters(defaultFilters)
    setOnlyFavorites(false)
  }

  return (
    <main className="catalog-shell">
      <header className="catalog-header">
        <div className="catalog-intro">
          <h1>Каталог</h1>
          <p className="stock-count" aria-live="polite"><span>{formatNumber(stock)}</span> {plural(stock, 'товар', 'товара', 'товаров')} в наличии</p>
        </div>
        <SectionNavigation active={section} onChange={setSection} />
      </header>
      <div className="catalog-layout">
        <CatalogFilters brands={brands} categories={categories} filters={filters} onChange={setFilters} favoritesCount={favorites.length} onlyFavorites={onlyFavorites} onFavoritesChange={setOnlyFavorites} />
        <section className="catalog-results" aria-labelledby="results-heading">
          <div className="results-toolbar">
            <h2 id="results-heading">{onlyFavorites ? 'Избранное' : section === 'Все' ? 'Все средства' : section}</h2>
            <label className="catalog-sort">
              <AlignLeft size={14} strokeWidth={1.7} aria-hidden="true" />
              <span aria-hidden="true">{activeSortLabel}</span>
              <ChevronDown size={13} strokeWidth={1.7} aria-hidden="true" />
              <select aria-label="Сортировка" value={sort} onChange={event => setSort(event.target.value as Sort)}>
                {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
          {visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index === 0} favorite={favorites.includes(product.id)} onFavorite={() => toggleFavorite(product.id)} onOpen={() => setActiveProduct(product)} />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <h3>Товары не найдены</h3>
              <p>Попробуйте изменить фильтры или выбрать другой раздел.</p>
              <button type="button" className="reset-link" onClick={reset}>Показать все средства</button>
            </div>
          )}
        </section>
      </div>
      {activeProduct && <ProductDialog product={activeProduct} favorite={favorites.includes(activeProduct.id)} onFavorite={() => toggleFavorite(activeProduct.id)} onClose={() => setActiveProduct(null)} />}
    </main>
  )
}
