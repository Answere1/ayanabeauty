import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'

export type Filters = {
  brands: string[]
  categories: string[]
  onlyFavorites: boolean
  sale: boolean
  min: string
  max: string
}

export const defaultFilters: Filters = { brands: [], categories: [], onlyFavorites: false, sale: false, min: '', max: '' }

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

type FieldsProps = {
  brands: string[]
  categories: string[]
  filters: Filters
  onChange: (filters: Filters) => void
  favoritesCount: number
}

function FilterFields({ brands, categories, filters, onChange, favoritesCount }: FieldsProps) {
  function toggle(field: 'brands' | 'categories', name: string) {
    const values = filters[field]
    onChange({ ...filters, [field]: values.includes(name) ? values.filter(value => value !== name) : [...values, name] })
  }

  return (
    <>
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
            <input type="text" inputMode="numeric" value={filters.min} placeholder="0" onChange={event => onChange({ ...filters, min: event.target.value.replace(/\D/g, '') })} />
          </label>
          <label>
            <span>До, ₸</span>
            <input type="text" inputMode="numeric" value={filters.max} placeholder="Любая" onChange={event => onChange({ ...filters, max: event.target.value.replace(/\D/g, '') })} />
          </label>
        </fieldset>
      </FilterGroup>
      <label className="filter-option favorites-filter">
        <input type="checkbox" checked={filters.sale} onChange={event => onChange({ ...filters, sale: event.target.checked })} />
        Только со скидкой
      </label>
      {(favoritesCount > 0 || filters.onlyFavorites) && (
        <label className="filter-option favorites-filter">
          <input type="checkbox" checked={filters.onlyFavorites} onChange={event => onChange({ ...filters, onlyFavorites: event.target.checked })} />
          Избранное ({favoritesCount})
        </label>
      )}
    </>
  )
}

type CatalogFiltersProps = FieldsProps & {
  countResults: (filters: Filters) => number
}

export function CatalogFilters({ countResults, ...props }: CatalogFiltersProps) {
  const { filters, onChange } = props
  const [draft, setDraft] = useState<Filters | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const active = filters.brands.length + filters.categories.length +
    Number(Boolean(filters.min || filters.max)) + Number(filters.sale) + Number(filters.onlyFavorites)

  // При переходе на широкую версию остаётся обычная боковая панель.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 900px)')
    const close = () => dialog.current?.close()
    desktop.addEventListener('change', close)
    window.addEventListener('popstate', close)
    return () => {
      desktop.removeEventListener('change', close)
      window.removeEventListener('popstate', close)
    }
  }, [])

  const invalidRange = Boolean(draft?.min && draft.max && Number(draft.min) > Number(draft.max))
  const count = draft && !invalidRange ? countResults(draft) : 0

  return (
    <aside className="catalog-filters" aria-label="Фильтры каталога">
      <div className="filters-sidebar">
        <h2 className="filters-heading">Фильтры</h2>
        <FilterFields {...props} />
        {active > 0 && <button type="button" className="reset-link" onClick={() => onChange(defaultFilters)}>Сбросить фильтры</button>}
      </div>
      <button className="filters-mobile-toggle" type="button" aria-haspopup="dialog"
        onClick={() => {
          setDraft(filters)
          dialog.current?.showModal()
        }}>
        <SlidersHorizontal size={16} aria-hidden="true" />
        Фильтры{active > 0 && ` (${active})`}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="filters-sheet" aria-labelledby="filters-title"
        onClose={() => setDraft(null)}
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}>
        <form onSubmit={event => {
          event.preventDefault()
          if (!draft || invalidRange) return
          onChange(draft)
          dialog.current?.close()
        }}>
          <div className="filters-sheet-heading">
            <h2 id="filters-title">Фильтры</h2>
            <button type="button" aria-label="Закрыть фильтры" onClick={() => dialog.current?.close()}>
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <div className="filters-sheet-body">
            {draft && <FilterFields {...props} filters={draft} onChange={setDraft} />}
          </div>
          <div className="filters-sheet-actions">
            {invalidRange && <p role="alert">Цена «От» не должна превышать цену «До».</p>}
            <button type="button" onClick={() => setDraft(defaultFilters)}>Сбросить</button>
            <button type="submit" disabled={invalidRange}>
              <span aria-live="polite">Показать товары ({count})</span>
            </button>
          </div>
        </form>
      </dialog>
    </aside>
  )
}
