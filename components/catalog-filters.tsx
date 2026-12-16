import { useState, type ReactNode } from 'react'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'

export type Filters = {
  brands: string[]
  categories: string[]
  sale: boolean
  min: string
  max: string
}

export const defaultFilters: Filters = { brands: [], categories: [], sale: false, min: '', max: '' }

function FilterGroup({ title, children, initialOpen = false }: { title: string; children: ReactNode; initialOpen?: boolean }) {
  return (
    <details className="filter-group" open={initialOpen || undefined}>
      <summary>
        {title}
        <ChevronDown aria-hidden="true" size={13} />
      </summary>
      {children}
    </details>
  )
}

function CheckOptions({ label, options, selected, toggle }: { label: string; options: string[]; selected: string[]; toggle: (option: string) => void }) {
  return (
    <fieldset className="filter-options">
      <legend className="sr-only">{label}</legend>
      {options.map(option => (
        <label className="filter-option" key={option}>
          <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  )
}

export function CatalogFilters({ brands, categories, filters, onChange, favoritesCount, onlyFavorites, onFavoritesChange }: {
  brands: string[]
  categories: string[]
  filters: Filters
  onChange: (filters: Filters) => void
  favoritesCount: number
  onlyFavorites: boolean
  onFavoritesChange: (value: boolean) => void
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const activeFilters = filters.brands.length + filters.categories.length + Number(Boolean(filters.min || filters.max)) + Number(filters.sale)

  function toggle(field: 'brands' | 'categories', name: string) {
    const values = filters[field]
    onChange({ ...filters, [field]: values.includes(name) ? values.filter(value => value !== name) : [...values, name] })
  }

  return (
    <aside className="catalog-filters" aria-label="Фильтры каталога">
      <h2 className="filters-heading">Фильтры</h2>
      <button className="filters-mobile-toggle" type="button" aria-expanded={mobileOpen} aria-controls="filter-content" onClick={() => setMobileOpen(!mobileOpen)}>
        <SlidersHorizontal size={16} aria-hidden="true" />
        Фильтры{activeFilters > 0 && ` (${activeFilters})`}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div id="filter-content" className="filters-content" data-open={mobileOpen}>
        <FilterGroup title="Бренды" initialOpen>
          <CheckOptions label="Бренды" options={brands} selected={filters.brands} toggle={name => toggle('brands', name)} />
        </FilterGroup>
        <FilterGroup title="Категория">
          <CheckOptions label="Категории" options={categories} selected={filters.categories} toggle={name => toggle('categories', name)} />
        </FilterGroup>
        <FilterGroup title="Цена">
          <fieldset className="price-inputs">
            <legend className="sr-only">Цена в тенге</legend>
            <label>
              <span>От, ₸</span>
              <input type="number" min="0" inputMode="numeric" value={filters.min} placeholder="0" onChange={event => onChange({ ...filters, min: event.target.value })} />
            </label>
            <label>
              <span>До, ₸</span>
              <input type="number" min="0" inputMode="numeric" value={filters.max} placeholder="Любая" onChange={event => onChange({ ...filters, max: event.target.value })} />
            </label>
          </fieldset>
        </FilterGroup>
        <label className="filter-option favorites-filter">
          <input type="checkbox" checked={filters.sale} onChange={event => onChange({ ...filters, sale: event.target.checked })} />
          Только со скидкой
        </label>
        {(favoritesCount > 0 || onlyFavorites) && (
          <label className="filter-option favorites-filter">
            <input type="checkbox" checked={onlyFavorites} onChange={event => onFavoritesChange(event.target.checked)} />
            Избранное ({favoritesCount})
          </label>
        )}
        {activeFilters > 0 && <button type="button" className="reset-link" onClick={() => onChange(defaultFilters)}>Сбросить фильтры</button>}
      </div>
    </aside>
  )
}
