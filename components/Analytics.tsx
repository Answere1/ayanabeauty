'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import styles from './Analytics.module.css'

type Config = { origin: string; ga: string; clarity: string }
type Choice = 'yes' | 'no' | null
const key = 'ayana-beauty:analytics:v1'
type Queue = ((...args: unknown[]) => void) & { q?: unknown[][] }

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    clarity?: Queue
  }
}

function start({ ga, clarity }: Config) {
  if (ga && !window.gtag) {
    window.dataLayer ??= []
    window.gtag = function () {
      // Google tag читает объект arguments.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments)
    }
    window.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied',
    })
    window.gtag('js', new Date())
    window.gtag('config', ga, { send_page_view: false, allow_google_signals: false })
  }
  if (clarity && !window.clarity) {
    const queue: Queue = (...args) => { (queue.q ??= []).push(args) }
    window.clarity = queue
    queue('consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' })
  }
}

function trackClick(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest('a') : null
  if (!link) return
  const name = link.hostname === 'wa.me' ? 'whatsapp_click'
    : link.protocol === 'tel:' ? 'phone_click'
    : link.protocol === 'mailto:' ? 'email_click'
    : link.hostname === 'www.instagram.com' ? 'instagram_click' : ''
  if (!name) return
  const id = location.pathname.match(/^\/catalog\/([^/]+)/)?.[1]
  window.gtag?.('event', name, {
    page_location: location.origin + location.pathname,
    ...(id ? { item_id: id } : {}),
  })
  window.clarity?.('event', name)
}

export default function Analytics(config: Config) {
  const path = usePathname()
  const [choice, setChoice] = useState<Choice | undefined>(undefined)
  const [editing, setEditing] = useState(false)
  const { origin, ga, clarity } = config

  useEffect(() => {
    if (location.origin !== origin) return
    function read() {
      try {
        const value = localStorage.getItem(key)
        setChoice(value === 'yes' || value === 'no' ? value : null)
      } catch { setChoice(null) }
    }
    function sync(e: StorageEvent) {
      if (e.key === key || e.key === null) location.reload()
    }
    read()
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [origin])

  useEffect(() => {
    if (choice !== 'yes') return
    start({ ga, clarity, origin })
    document.addEventListener('click', trackClick, true)
    return () => document.removeEventListener('click', trackClick, true)
  }, [choice, ga, clarity, origin])

  useEffect(() => {
    if (choice !== 'yes' || !ga) return
    // Учитываем смену страницы, но не фильтры, сортировку и ввод в поиск.
    const url = new URL(path, origin)
    const params = new URLSearchParams(location.search)
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const value = params.get(k)
      if (value) url.searchParams.set(k, value)
    }
    const referrer = document.referrer.split(/[?#]/)[0]
    window.gtag?.('set', { page_location: url.href, page_referrer: referrer })
    window.gtag?.('event', 'page_view', { page_location: url.href, page_title: document.title })
    const id = path.match(/^\/catalog\/([^/]+)\/?$/)?.[1]
    if (id) {
      window.gtag?.('event', 'view_item', {
        items: [{ item_id: id, item_name: document.querySelector('main h1')?.textContent || id }],
      })
    }
  }, [choice, ga, origin, path])

  function choose(next: Choice) {
    if (!next) return
    try { localStorage.setItem(key, next) } catch { /* Выбор действует до перезагрузки. */ }
    setEditing(false)
    setChoice(next)
    if (choice === 'yes' && next === 'no') {
      window.gtag?.('consent', 'update', { analytics_storage: 'denied' })
      window.clarity?.('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' })
      location.reload()
    }
  }

  if (choice === undefined) return null
  return <>
    {choice === 'yes' && ga && <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} />}
    {choice === 'yes' && clarity && <Script src={`https://www.clarity.ms/tag/${clarity}`} />}
    {(path === '/about' || path === '/about/') && choice && (
      <button type="button" className={styles.settings} onClick={() => setEditing(true)}>
        Настройки аналитики · {choice === 'yes' ? 'включена' : 'выключена'}
      </button>
    )}
    {(choice === null || editing) && (
      <section className={styles.notice} aria-label="Настройки аналитики">
        <p>Разрешить аналитику и файлы cookie? Изменить выбор можно в разделе «О нас».{' '}
          <a href="/about#privacy" target="_blank" rel="noopener noreferrer"
            style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}>
            Политика конфиденциальности
          </a>
        </p>
        <div>
          <button type="button" onClick={() => choose('no')}>Отказаться</button>
          <button type="button" onClick={() => choose('yes')}>Разрешить</button>
        </div>
      </section>
    )}
  </>
}
