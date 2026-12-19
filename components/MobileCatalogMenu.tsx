'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Heart, Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export default function MobileCatalogMenu({ children }: { children: ReactNode }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const [searching, setSearching] = useState(false)

  function close() {
    dialog.current?.close()
  }

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 700px)')
    mobile.addEventListener('change', close)
    window.addEventListener('popstate', close)
    return () => {
      mobile.removeEventListener('change', close)
      window.removeEventListener('popstate', close)
    }
  }, [])

  function open() {
    const menu = dialog.current
    if (!menu) return
    menu.showModal()
    menu.scrollTop = 0
  }

  return (
    <>
      <button className="mobile-catalog-trigger" type="button" onClick={open}
        aria-label="Открыть каталог и поиск" aria-haspopup="dialog" aria-controls="mobile-catalog">
        <Search size={19} strokeWidth={1.4} aria-hidden="true" />
      </button>
      <dialog className="mobile-catalog" id="mobile-catalog" ref={dialog}
        aria-labelledby="mobile-catalog-title" onClose={() => setSearching(false)}>
        <div className="mobile-catalog-top">
          <div className="mobile-catalog-toolbar">
            <button type="button" aria-label="Закрыть каталог" onClick={close}>
              <X size={23} strokeWidth={1.4} aria-hidden="true" />
            </button>
            <h2 id="mobile-catalog-title">Каталог</h2>
            <div className="mobile-catalog-tools">
              <button type="button" aria-label="Поиск по товарам" aria-expanded={searching}
                onClick={() => setSearching(!searching)}>
                <Search size={22} strokeWidth={1.4} aria-hidden="true" />
              </button>
              <Link href="/catalog?favorites=1" aria-label="Избранное" prefetch={false} onClick={close}>
                <Heart size={22} strokeWidth={1.4} aria-hidden="true" />
              </Link>
            </div>
          </div>
          {searching && (
            <form role="search" className="mobile-catalog-search" onSubmit={event => {
              event.preventDefault()
              const query = String(new FormData(event.currentTarget).get('q') ?? '').trim()
              if (!query) return
              close()
              router.push('/catalog?' + new URLSearchParams({ q: query }))
            }}>
              <input autoFocus type="search" name="q" aria-label="Поиск по каталогу"
                placeholder="Поиск по каталогу…" enterKeyHint="search" required />
              <button type="submit" aria-label="Найти">
                <ArrowRight size={22} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
        <nav className="mobile-catalog-list" aria-label="Категории товаров" onClick={event => {
          if (event.target instanceof Element && event.target.closest('a')) close()
        }}>
          {children}
        </nav>
      </dialog>
    </>
  )
}
