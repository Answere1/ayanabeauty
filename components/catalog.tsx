'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useMemo, useRef, useState } from 'react'
import { AlignLeft, ChevronDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { catalogUrl, sections, type Product } from '@/lib/catalog'
import { selectOffer } from '@/lib/pricing'
import { createCatalogSearch } from '@/lib/search'
import { CatalogFilters, defaultFilters, type Filters } from './catalog-filters'
import { ProductCard } from './product-card'
import { useFavorites } from './use-favorites'

const sortOptions = [
  ['recommended', 'Рекомендации'],
  ['price-up', 'Сначала дешевле'],
  ['price-down', 'Сначала дороже'],
  ['name', 'По названию'],
] as const

type Sort = (typeof sortOptions)[number][0]

function SectionNavigation({ sections, active, onChange }: { sections: string[]; active: string; onChange: (section: string) => void }) {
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

type CatalogProps = { products: Product[] }
type SearchParams = Pick<URLSearchParams, 'get' | 'getAll'>

export function Catalog({ products }: CatalogProps) {
  const unfiltered = <CatalogContent products={products} params={new URLSearchParams()} />
  return (
    <Suspense fallback={unfiltered}>
      <CatalogFromUrl products={products} />
    </Suspense>
  )
}

function CatalogFromUrl({ products }: CatalogProps) {
  const params = useSearchParams()
  return <CatalogContent products={products} params={params} />
}

function CatalogContent({ products, params }: CatalogProps & { params: SearchParams }) {
  const available = sections.filter(name => name === 'Все' || products.some(p => p.sections.includes(name)))
  const section = available.find(name => name === params.get('section')) ?? 'Все'


  function navigate(
    name: string,
    categories: string[] = [],
    chosenBrands = activeBrands,
    sale = filters.sale
  ) {
    const target = new URL(
      catalogUrl(name, categories),
      window.location.origin
    )

    for (const brand of chosenBrands) {
      target.searchParams.append('brand', brand)
    }

    if (sale) target.searchParams.set('sale', '1')
    const url = target.pathname + target.search

    if (url !== location.pathname + location.search) {
      window.history.pushState(null, '', url)
    }
  }

  const [query, setQuery] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const [sort, setSort] = useState<Sort>('recommended')
  const [localFilters, setLocalFilters] = useState(defaultFilters)
  const { favorites, toggleFavorite } = useFavorites()
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const brands = [...new Set(products.map(product => product.brand))]
  const activeBrands = brands.filter(brand =>
    params.getAll('brand').includes(brand)
  )
  const categories = [...new Set(products
    .filter(p => section === 'Все' || p.sections.includes(section))
    .map(p => p.category))].sort((a, b) => a.localeCompare(b, 'ru'))
  const selected = params.getAll('category').filter(name => categories.includes(name))
  const hasBreadcrumbs = section !== 'Все' || selected.length > 0 || activeBrands.length > 0
  const filters = {
    ...localFilters,
    sale: params.get('sale') === '1',
    brands: activeBrands,
    categories: selected
  }

  function setFilters(next: Filters) {
    setLocalFilters(next)

    if (
      next.categories !== selected ||
      next.brands !== activeBrands ||
      next.sale !== filters.sale
    ) {
      navigate(section, next.categories, next.brands, next.sale)
    }
  }

  const search = useMemo(() => createCatalogSearch(products), [products])
  const visibleProducts = search(query).filter(product => {
    return (
      (section === 'Все' || product.sections.includes(section)) &&
      (!filters.brands.length || filters.brands.includes(product.brand)) &&
      (!filters.categories.length || filters.categories.includes(product.category)) &&
      (!onlyFavorites || favorites.includes(product.id))
    )
  }).flatMap(product => {
    const offer = selectOffer(product, filters)
    return offer ? [{ product, offer }] : []
  })

  if (sort === 'price-up') visibleProducts.sort((a, b) => a.offer.price - b.offer.price)
  if (sort === 'price-down') visibleProducts.sort((a, b) => b.offer.price - a.offer.price)
  if (sort === 'name') visibleProducts.sort((a, b) => a.product.title.localeCompare(b.product.title, 'ru'))

  const activeSortLabel = sortOptions.find(([value]) => value === sort)?.[1]



  function reset() {
    setQuery('')
    navigate('Все', [], [], false)
    setLocalFilters(defaultFilters)
    setOnlyFavorites(false)
  }

  return (
    <main className="catalog-shell">
      <header className="catalog-header">
        {hasBreadcrumbs && (
          <nav className="catalog-crumbs" aria-label="Хлебные крошки">
            <button type="button" onClick={reset}>Все товары</button>

            {activeBrands.length > 0 && (
              <span aria-current={section === 'Все' && !selected.length ? 'page' : undefined}>
                {activeBrands.join(', ')}
              </span>
            )}

            {section !== 'Все' && (
              selected.length
                ? <button type="button" onClick={() => navigate(section)}>{section}</button>
                : <span aria-current="page">{section}</span>
            )}

            {selected.length > 0 && (
              <span aria-current="page">{selected.join(', ')}</span>
            )}
          </nav>
        )}
        <div className="catalog-intro">
          <h1>Каталог</h1>
          <div className="catalog-search" role="search">
            <Search size={19} strokeWidth={1.8} aria-hidden="true" />
            <input ref={searchInput} type="search" aria-label="Поиск по каталогу"
              placeholder="Поиск по каталогу..." value={query} autoComplete="off"
              onChange={event => setQuery(event.target.value)}
              onKeyDown={event => { if (event.key === 'Escape') setQuery('') }}
            />
            {query && (
              <button type="button" aria-label="Очистить поиск" onClick={() => {
                setQuery('')
                searchInput.current?.focus()
              }}>
                <X size={17} aria-hidden="true" />
              </button>
            )}
            <span className="sr-only" role="status">Найдено товаров: {visibleProducts.length}</span>
          </div>
        </div>
        <SectionNavigation sections={available} active={section} onChange={navigate} />
      </header>
      <div className="catalog-layout">
        <CatalogFilters brands={brands} categories={categories} filters={filters} onChange={setFilters} favoritesCount={favorites.length} onlyFavorites={onlyFavorites} onFavoritesChange={setOnlyFavorites} />
        <section className="catalog-results" aria-labelledby="results-heading">
          <div className="results-toolbar">
            <h2 id="results-heading">{onlyFavorites ? 'Избранное' : section === 'Все' ? (filters.sale ? 'Со скидкой' : 'Все средства') : section}</h2>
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
              {visibleProducts.map(({ product, offer }, index) => (
                <ProductCard key={product.id} offer={offer} product={product} priority={index === 0} favorite={favorites.includes(product.id)} onFavorite={() => toggleFavorite(product.id)} />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <h3>Товары не найдены</h3>
              <p>Попробуйте изменить запрос, фильтры или выбрать другой раздел.</p>
              <button type="button" className="reset-link" onClick={reset}>Показать все средства</button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
