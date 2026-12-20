'use client'

import Image from 'next/image'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { Suspense, useEffect, useRef, useState, type MouseEvent, type ReactNode, type TouchEvent } from 'react'
import { useSearchParams } from 'next/navigation'
import { formatPrice } from '@/lib/catalog'
import { offerFor, selectOffer, type Pricing } from '@/lib/pricing'
import { ProductPrice, ProductBadges, SaleBadge } from '@/components/product-price'
import s from './product.module.css'
import g from './gallery.module.css'

type GalleryProps = { images: string[]; title: string; discount: number; bestseller: boolean }


function Crossfade({ src, title, original = false }: { src: string; title: string; original?: boolean }) {
  const [{ shown, frame }, setFrame] = useState({ shown: src, frame: 0 })
  const [entering, setEntering] = useState<string | null>(null)
  const next = entering ?? src
  const frames = next === shown ? [shown] : [shown, next]

  return <>{frames.map(url => (
    <Image key={`${frame + Number(url !== shown)}-${url}`} src={url} alt={url === shown ? title : ''}
      fill loading="eager" draggable={false} unoptimized={original}
      sizes={original ? undefined : '(max-width: 760px) 100vw, 52vw'}
      className={url === shown ? g.current : url === entering ? g.incoming : g.waiting}
      onLoad={({ currentTarget: img }) => {
        if (!img.isConnected) return
        if (original && img.naturalHeight) {
          img.parentElement?.style.setProperty('--ratio', String(img.naturalWidth / img.naturalHeight))
        }
        if (url !== shown) setEntering(url)
      }}
      onAnimationEnd={event => {
        if (event.target !== event.currentTarget || url !== entering) return
        setFrame({ shown: url, frame: frame + 1 })
        setEntering(null)
      }}
    />
  ))}</>
}

function useSwipe(onStep: (step: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart(e: TouchEvent) {
      const touch = e.touches[0]
      start.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
    },
    onTouchCancel() { start.current = null },
    onTouchEnd(e: TouchEvent) {
      if (!start.current) return
      const dx = e.changedTouches[0].clientX - start.current.x
      const dy = e.changedTouches[0].clientY - start.current.y
      start.current = null
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) onStep(dx < 0 ? 1 : -1)
    },
  }
}

function Arrows({ step }: { step: (direction: number) => void }) {
  return <div className={g.arrows}>
    <button type="button" aria-label="Предыдущее фото" onClick={() => step(-1)}><ChevronLeft /></button>
    <button type="button" aria-label="Следующее фото" onClick={() => step(1)}><ChevronRight /></button>
  </div>
}

export function Gallery({ images, title, discount, bestseller }: GalleryProps) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const thumbs = useRef<HTMLDivElement>(null)
  const many = images.length > 1

  function select(i: number) {
    const next = (i + images.length) % images.length
    setIndex(next)
    const list = thumbs.current
    const thumb = list?.children[next] as HTMLElement | undefined
    if (list && thumb) list.scrollTop = thumb.offsetTop - list.clientHeight / 2 + thumb.clientHeight / 2
  }
  function step(direction: number) { select(index + direction) }
  const swipe = useSwipe(step)

  return <>
    <div className={s.gallery} onKeyDown={e => {
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }}>
      {many && <div className={s.thumbs} style={{ position: 'relative' }} ref={thumbs}>
        {images.map((src, i) => <button key={src} aria-label={`Фото ${i + 1}`}
          aria-pressed={index === i} onClick={() => select(i)}>
          <Image src={src} width={96} height={96} alt="" />
        </button>)}
      </div>}
      <div className={s.stage}>
        <button type="button" className={g.openPhoto} aria-haspopup="dialog"
          aria-label={`Увеличить фото: ${title}`} onClick={() => setOpen(true)} {...swipe}>
          <Crossfade src={images[index]} title={title} />
          <Maximize2 size={18} aria-hidden="true" />
        </button>
        <div className={s.labels} style={{ pointerEvents: 'none' }}>
          <ProductBadges discount={discount} bestseller={bestseller} inline />
        </div>
        {many && <Arrows step={step} />}
      </div>
      {many && <div className={s.dots}>
        {images.map((src, i) => <button key={src} aria-label={`Показать фото ${i + 1}`}
          aria-pressed={index === i} onClick={() => select(i)} />)}
      </div>}
    </div>
    {open && <PhotoViewer images={images} title={title} index={index} select={select}
      onClose={() => setOpen(false)} />}
  </>
}

type ViewerProps = Pick<GalleryProps, 'images' | 'title'> & {
  index: number
  select: (i: number) => void
  onClose: () => void
}

function PhotoViewer({ images, title, index, select, onClose }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const moved = useRef(false)
  const [zoom, setZoom] = useState(false)
  const many = images.length > 1
  const zoomLabel = zoom ? 'Вернуть исходный размер' : 'Увеличить вдвое'

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  useEffect(() => {
    const list = strip.current
    const thumb = list?.children[index] as HTMLElement | undefined
    if (list && thumb) list.scrollLeft = thumb.offsetLeft - list.clientWidth / 2 + thumb.clientWidth / 2
  }, [index])

  function show(i: number) {
    setZoom(false)
    select(i)
  }
  function step(direction: number) { show(index + direction) }
  const swipe = useSwipe(step)

  function onPhotoClick(event: MouseEvent<HTMLButtonElement>) {
    const box = frame.current
    if (!box || (event.detail && moved.current)) return

    const rect = box.getBoundingClientRect()
    const x = event.detail ? event.clientX - rect.left : rect.width / 2
    const y = event.detail ? event.clientY - rect.top : rect.height / 2

    // Пустое место вокруг вписанного снимка работает как фон диалога.
    const image = event.currentTarget.querySelector('img')
    if (!zoom && image?.naturalWidth) {
      const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight)
      if (Math.abs(x - rect.width / 2) > image.naturalWidth * scale / 2 ||
          Math.abs(y - rect.height / 2) > image.naturalHeight * scale / 2) {
        dialog.current?.close()
        return
      }
    }

    setZoom(!zoom)
    requestAnimationFrame(() => {
      box.scrollLeft = zoom ? 0 : (box.scrollWidth - rect.width) / 2 + 2 * (x - rect.width / 2)
      box.scrollTop = zoom ? 0 : (box.scrollHeight - rect.height) / 2 + 2 * (y - rect.height / 2)
    })
  }

  return <dialog ref={dialog} className={g.viewer} aria-label={`Фотографии: ${title}`}
    onClose={onClose}
    onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}
    onKeyDown={e => {
      if (!many || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
    }}>
    <button type="button" className={g.close} aria-label="Закрыть" onClick={() => dialog.current?.close()}>
      <X aria-hidden="true" />
    </button>
    {many && <span className={g.status} aria-live="polite" aria-atomic="true">
      Фото {index + 1} из {images.length}
    </span>}
    <div className={g.canvas}>
      <div className={g.frame} ref={frame} data-zoom={zoom} {...(zoom ? {} : swipe)}>
        <button type="button" className={g.photo} aria-label={zoomLabel} aria-pressed={zoom}
          onPointerDown={e => {
            moved.current = false
            const box = frame.current
            if (!box || !zoom || e.pointerType !== 'mouse' || e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { x: e.clientX, y: e.clientY, left: box.scrollLeft, top: box.scrollTop }
          }}
          onPointerMove={e => {
            const from = drag.current
            const box = frame.current
            if (!from || !box) return
            const dx = from.x - e.clientX
            const dy = from.y - e.clientY
            if (Math.hypot(dx, dy) > 4) moved.current = true
            box.scrollLeft = from.left + dx
            box.scrollTop = from.top + dy
          }}
          onLostPointerCapture={() => { drag.current = null }}
          onClick={onPhotoClick}>
          <Crossfade src={images[index]} title={title} original />
        </button>
      </div>
      {many && <Arrows step={step} />}
    </div>
    {many && <div className={g.strip} ref={strip}>
      {images.map((src, i) => (
        <button key={src} type="button" aria-label={`Фото ${i + 1}`} aria-pressed={index === i}
          onClick={() => show(i)}>
          <Image src={src} width={100} height={100} alt="" />
        </button>
      ))}
    </div>}
  </dialog>
}

type OverviewProps = Pricing & Omit<GalleryProps, 'discount'> & {
  brand: string
  shades: string[]
  children: ReactNode
}

export function ProductOverview(props: OverviewProps) {
  if (!props.volumes.length) return <Overview {...props} />
  return (
    <Suspense fallback={<Overview {...props} />}>
      <OverviewFromUrl {...props} />
    </Suspense>
  )
}

function OverviewFromUrl(props: OverviewProps) {
  const params = useSearchParams()
  return <Overview {...props} selected={params.get('volume')} />
}

function changeVolume(label: string) {
  const url = new URL(window.location.href)
  url.searchParams.set('volume', label)
  window.history.replaceState(null, '', url)
}

function Overview(props: OverviewProps & { selected?: string | null }) {
  const { images, title, brand, bestseller, volumes, shades, children, selected } = props
  const [shade, setShade] = useState(0)
  const [installmentPinned, setInstallmentPinned] = useState(false)
  const volume = volumes.find(v => v.label === selected)
  const offer = volume ? offerFor(volume, volume.label) : selectOffer(props)
  const choice = [offer.label, shades[shade]].filter(Boolean).join(', ')
  const message = `Здравствуйте! Меня интересует ${brand} — ${title}${choice ? ' (' + choice + ')' : ''}. Цена на сайте — ${formatPrice(offer.price)}. Подскажите, пожалуйста, есть ли товар в наличии?`

  return (
    <div className={s.layout}>
      <Gallery images={images} title={title} discount={offer.discount} bestseller={bestseller} />
      <div className={s.info}>
        <div className={s.brand}>{brand}</div>
        <h1>{title}</h1>
        <div className={s.installment}>
          <button
            type="button"
            className={s.installmentBadge}
            aria-label="Рассрочка KaspiRed на 4 месяца"
            aria-pressed={installmentPinned}
            onClick={() => setInstallmentPinned(value => !value)}
            onBlur={() => setInstallmentPinned(false)}
          >
            0 - 0 - 4
          </button>

          <span className={s.installmentLabel} aria-hidden="true">
            Рассрочка KaspiRed
          </span>
        </div>
        {volumes.length > 0 && <div className={s.options} role="group" aria-label="Объём">
          {volumes.map(v => (
            <button type="button" key={v.label} aria-pressed={offer.label === v.label}
              onClick={() => changeVolume(v.label)}>
              {v.label}
              <SaleBadge discount={offerFor(v).discount} />
            </button>
          ))}
        </div>}
        {shades.length > 0 && <div className={s.options} role="group" aria-label="Варианты">
          {shades.map((label, i) => <button key={label} aria-pressed={shade === i}
            onClick={() => setShade(i)}>{label}</button>)}
        </div>}
        <div className={s.price} aria-live="polite" aria-atomic="true">
          <ProductPrice offer={offer} showVolume={false} />
        </div>
        <a className={s.whatsapp} href={`https://wa.me/77005096169?text=${encodeURIComponent(message)}`}
          target="_blank" rel="noopener noreferrer">
          Написать в WhatsApp
        </a>
        {children}
      </div>
    </div>
  )
}

type ShelfProps = { title: string; children: ReactNode; count: number }

export function Shelf({ title, children, count }: ShelfProps) {
  const track = useRef<HTMLDivElement>(null)
  function move(direction: number) {
    const row = track.current
    if (!row || !row.firstElementChild) return
    const max = row.scrollWidth - row.clientWidth
    const target = row.scrollLeft + direction * row.firstElementChild.getBoundingClientRect().width
    row.scrollLeft = direction > 0 && row.scrollLeft >= max - 1 ? 0
      : direction < 0 && row.scrollLeft <= 1 ? max : target
  }
  return <section className={s.related} aria-label={title}>
    <h2>{title}</h2>
    <div className={s.shelf} data-count={Math.min(6, count)}>
      <button aria-label="Предыдущие товары" onClick={() => move(-1)}><ChevronLeft /></button>
      <div className={s.track} ref={track}>{children}</div>
      <button aria-label="Следующие товары" onClick={() => move(1)}><ChevronRight /></button>
    </div>
  </section>
}
