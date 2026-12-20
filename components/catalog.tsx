'use client'

import { useSearchParams } from 'next/navigation'
import { startTransition, Suspense, useEffect, useMemo, useOptimistic, useRef } from 'react'
import { AlignLeft, ChevronDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { sections, type Product } from '@/lib/catalog'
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

  // Сохраняем положение страницы, прокручиваем только строку разделов.
  useEffect(() => {
    const row = strip.current
    const button = row?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    if (!row || !button) return

    const reveal = () => {
      const area = row.getBoundingClientRect()
      const item = button.getBoundingClientRect()
      if (item.left < area.left || item.right > area.right) {
        row.scrollLeft += item.left - area.left - (area.width - item.width) / 2
      }
    }

    const observer = new ResizeObserver(reveal)
    observer.observe(row)
    return () => observer.disconnect()
  }, [active])

  function move(offset: number) {
    const index = sections.indexOf(active)
    onChange(sections[(index + offset + sections.length) % sections.length])
  }

  return (
    <nav className="catalog-navigation" aria-label="Разделы каталога">
      <button type="button" className="round-button" onClick={() => move(-1)} aria-label="Предыдущий раздел"><ChevronLeft size={14} aria-hidden="true" /></button>
      <div ref={strip} className="catalog-navigation-strip">
        {sections.map(section => (
          <button
            type="button"
            className="section-link"
            aria-pressed={active === section}
            key={section}
            onClick={() => onChange(section)}
          >
            {section === 'Все' ? 'Все товары' : section}
          </button>
        ))}
      </div>
      <button type="button" className="round-button" onClick={() => move(1)} aria-label="Следующий раздел"><ChevronRight size={14} aria-hidden="true" /></button>
    </nav>
  )
}

type CatalogProps = { products: Product[] }
type SearchParams = Pick<URLSearchParams, 'get' | 'getAll'>

function priceParam(value: string | null) {
  return value && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? value : ''
}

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

  const [query, showQuery] = useOptimistic(params.get('q') ?? '')
  const searchInput = useRef<HTMLInputElement>(null)
  const sortParam = params.get('sort')

  const [sort, activeSortLabel] =
    sortOptions.find(([value]) => value === sortParam) ?? sortOptions[0]
  const { favorites, toggleFavorite } = useFavorites()
  const brands = [...new Set(products.map(product => product.brand))]
  const activeBrands = brands.filter(brand =>
    params.getAll('brand').includes(brand)
  )
  const categories = [...new Set(products
    .filter(p => section === 'Все' || p.sections.includes(section))
    .map(p => p.category))].sort((a, b) => a.localeCompare(b, 'ru'))
  const selected = params.getAll('category').filter(name => categories.includes(name))
  const hasBreadcrumbs = section !== 'Все' || selected.length > 0 || activeBrands.length > 0
  const [filters, showFilters] = useOptimistic<Filters>({
    onlyFavorites: params.get('favorites') === '1',
    min: priceParam(params.get('min')),
    max: priceParam(params.get('max')),
    sale: params.get('sale') === '1',
    brands: activeBrands,
    categories: selected
  })

  function navigate(name: string, next: Filters = { ...filters, categories: [] }, replace = false, clearSearch = false) {
    const target = new URL(window.location.href)
    const search = target.searchParams
    for (const key of ['section', 'category', 'brand', 'sale', 'min', 'max', 'favorites']) search.delete(key)
    if (clearSearch) search.delete('q')
    if (name !== 'Все') search.set('section', name)
    for (const category of next.categories) search.append('category', category)
    for (const brand of next.brands) search.append('brand', brand)
    if (next.onlyFavorites) search.set('favorites', '1')
    if (next.sale) search.set('sale', '1')
    if (next.min) search.set('min', next.min)
    if (next.max) search.set('max', next.max)

    if (target.href === window.location.href) return
    if (replace) window.history.replaceState(null, '', target.href)
    else window.history.pushState(null, '', target.href)
  }

  function setFilters(next: Filters) {
    // Ввод цены не добавляет отдельную запись в историю на каждую цифру.
    const priceOnly = next.categories === filters.categories && next.brands === filters.brands &&
      next.sale === filters.sale && (next.min !== filters.min || next.max !== filters.max)
    // Сразу отображаем ввод, пока Next.js обновляет useSearchParams.
    startTransition(() => {
      showFilters(next)
      navigate(section, next, priceOnly)
    })
  }

  const search = useMemo(() => createCatalogSearch(products), [products])
  const matches = search(query)
  function getResults(criteria: Filters) {
    return matches.flatMap(product => {
      if (section !== 'Все' && !product.sections.includes(section)) return []
      if (criteria.brands.length && !criteria.brands.includes(product.brand)) return []
      if (criteria.categories.length && !criteria.categories.includes(product.category)) return []
      if (criteria.onlyFavorites && !favorites.includes(product.id)) return []
      const offer = selectOffer(product, criteria)
      return offer ? [{ product, offer }] : []
    })
  }

  const visibleProducts = getResults(filters)

  if (sort === 'price-up') visibleProducts.sort((a, b) => a.offer.price - b.offer.price)
  if (sort === 'price-down') visibleProducts.sort((a, b) => b.offer.price - a.offer.price)
  if (sort === 'name') visibleProducts.sort((a, b) => a.product.title.localeCompare(b.product.title, 'ru'))

  function setSort(value: Sort) {
    const url = new URL(window.location.href)

    if (value === 'recommended') {
      url.searchParams.delete('sort')
    } else {
      url.searchParams.set('sort', value)
    }

    window.history.replaceState(null, '', url.href)
  }
  const shortSortLabel = sort === 'price-up' ? 'Дешевле' : sort === 'price-down' ? 'Дороже' : activeSortLabel

  function setQuery(value: string) {
    const url = new URL(window.location.href)
    if (value) url.searchParams.set('q', value)
    else url.searchParams.delete('q')
    startTransition(() => {
      showQuery(value)
      window.history.replaceState(null, '', url.href)
    })
  }

  function reset() {
    navigate('Все', defaultFilters, false, true)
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
        <SectionNavigation
          sections={[
            'Все',
            ...available.filter(name =>
              name !== 'Популярные' && name !== 'Все'
            )
          ]}
          active={section}
          onChange={navigate}
        />
      </header>
      <div className="catalog-layout">
        <CatalogFilters
          brands={brands}
          categories={categories}
          filters={filters}
          onChange={setFilters}
          favoritesCount={favorites.length}
          countResults={criteria => getResults(criteria).length}
        />
        <div className="results-toolbar">
          <h2 id="results-heading">{filters.onlyFavorites ? 'Избранное' : section === 'Все' ? (filters.sale ? 'Со скидкой' : 'Все средства') : section}</h2>
          <label className="catalog-sort">
            <AlignLeft size={14} strokeWidth={1.7} aria-hidden="true" />
            <span className="sort-full" aria-hidden="true">{activeSortLabel}</span>
            <span className="sort-short" aria-hidden="true">{shortSortLabel}</span>
            <ChevronDown size={13} strokeWidth={1.7} aria-hidden="true" />
            <select aria-label="Сортировка" value={sort} onChange={event => setSort(event.target.value as Sort)}>
              {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
        <section className="catalog-results" aria-labelledby="results-heading">
          {visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map(({ product, offer }, index) => (
                <ProductCard key={product.id} offer={offer} product={product} priority={index === 0} favorite={favorites.includes(product.id)} onFavorite={() => toggleFavorite(product.id)} />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              {filters.onlyFavorites && !favorites.length ? (
                <><h3>В избранном пока нет товаров</h3><p>Нажмите на сердечко рядом с товаром, чтобы сохранить его.</p></>
              ) : (
                <><h3>Товары не найдены</h3><p>Попробуйте изменить запрос, фильтры или выбрать другой раздел.</p></>
              )}
              <button type="button" className="reset-link" onClick={reset}>Показать все средства</button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
