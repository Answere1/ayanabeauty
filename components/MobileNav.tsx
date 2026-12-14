'use client'

import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'
import { useSyncExternalStore } from 'react'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin', 'cyrillic'], display: 'swap' })

function subscribeToHash(update: () => void) {
  window.addEventListener('hashchange', update)
  window.addEventListener('popstate', update)
  return () => {
    window.removeEventListener('hashchange', update)
    window.removeEventListener('popstate', update)
  }
}

export default function MobileNav() {
  const section = useSelectedLayoutSegment()
  const contacts = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash === '#contacts',
    () => false,
  )
  const about = section === 'about'
  const contactLabel = <>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.6 3H8l1.8 5-2.2 2.2a17 17 0 0 0 6.2 6.2l2.2-2.2 5 1.8v3.4a1.6 1.6 0 0 1-1.8 1.6C10.8 20 4 13.2 3 4.8A1.6 1.6 0 0 1 4.6 3Z" />
    </svg>
    Контакты
  </>
  const aboutLabel = <>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 11v6M12 7v.5" />
    </svg>
    О нас
  </>

  return (
    <nav className={`mobile-nav ${inter.className}`} aria-label="Нижняя навигация">
      <Link href="/" aria-current={section === null ? 'page' : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.5 21V9L12 3l7.5 6v12h-5v-6h-5v6Z" />
        </svg>
        Главная
      </Link>
      <Link href="/catalog" aria-current={section === 'catalog' ? 'location' : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 7h4M2 12h4M2 17h10M17.5 13.5 22 18" />
          <circle cx="14.5" cy="10.5" r="4.3" />
        </svg>
        Каталог
      </Link>
      {about ? <>
        <a href="/contacts" aria-current={contacts ? 'location' : undefined}>{contactLabel}</a>
        <a href="/about" aria-current={!contacts ? 'page' : undefined}>{aboutLabel}</a>
      </> : <>
        <Link href="/contacts">{contactLabel}</Link>
        <Link href="/about">{aboutLabel}</Link>
      </>}
    </nav>
  )
}
