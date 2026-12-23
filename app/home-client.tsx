'use client';

import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link'
import { ProductPrice, ProductBadges } from '@/components/product-price'
import { offerUrl, type Offer } from '@/lib/pricing'


const banners = [
    { src: '/img/cell29-banner-2.webp', alt: 'CELL29 — комплексный уход против морщин', href: '/catalog?section=Протоколы&brand=CELL29' },
    { src: '/img/dearirean-banner.webp', alt: 'DearIrean — парфюмированный уход для волос', href: '/catalog?section=Боксы&brand=DEARIREAN' },
    { src: '/img/box-banner.webp', alt: 'Коллекция средств DearIrean для тела, рук и губ', href: '/catalog?brand=DEARIREAN' },
]

type HomeProduct = {
    id: string
    name: string
    image: string
    bestseller: boolean
    offer: Offer
}

type HomeProps = {
    products: HomeProduct[]
    dearirean: HomeProduct[]
    cell29: HomeProduct[]
}

function ProductStrip({ products, label }: { products: HomeProduct[]; label: string }) {
    const careTrack = useRef<HTMLDivElement>(null)

    function moveProduct(step: number) {
        const track = careTrack.current
        if (!track?.clientWidth || products.length < 2) return
        const current = Math.round(track.scrollLeft / track.clientWidth)
        const next = (current + step + products.length) % products.length
        track.scrollTo({
            left: next * track.clientWidth,
            behavior: Math.abs(next - current) > 1 ? 'instant' : 'auto',
        })
    }

    if (!products.length) return null

    return (
        <div className="care-carousel" role="group" aria-label={label}>
            <div ref={careTrack} className="care-track">
                {products.map(item => (
                    <Link key={item.id} href={offerUrl(item.id, item.offer)}>
                        <span className="care-photo">
                            <ProductBadges discount={item.offer.discount} bestseller={item.bestseller} />
                            <Image
                                src={item.image}
                                alt=""
                                fill
                                sizes="(max-width: 700px) min(60vw, 260px), (max-width: 1212px) calc(25vw - 30px), 273px"
                                draggable={false}
                            />
                        </span>
                        <strong>{item.name}</strong>
                        <span className="care-price">
                            <ProductPrice offer={item.offer} centered />
                        </span>
                    </Link>
                ))}
            </div>
            {products.length > 1 && <>
                <button type="button" className="care-arrow care-prev"
                    aria-label="Предыдущий товар" onClick={() => moveProduct(-1)}>
                    <ChevronLeft size={28} strokeWidth={1.3} aria-hidden="true" />
                </button>
                <button type="button" className="care-arrow care-next"
                    aria-label="Следующий товар" onClick={() => moveProduct(1)}>
                    <ChevronRight size={28} strokeWidth={1.3} aria-hidden="true" />
                </button>
            </>}
        </div>
    )
}

const jewelryBanners = [
    { src: '/img/jew1.webp', alt: 'Модель с кольцами и серьгами AYANA' },
    { src: '/img/jew2.webp', alt: 'Подвеска, кольца и серьги в упаковке AYANA' },
    { src: '/img/jew3.webp', alt: 'Кольца и браслет с голубыми камнями' },
]

function Jewelry() {
    const track = useRef<HTMLDivElement>(null)
    const [active, setActive] = useState(0)

    function showPhoto(index: number) {
        const el = track.current
        if (el) el.scrollTo({ left: index * el.clientWidth })
    }

    return (
        <section className="jewelry-section" aria-labelledby="jewelry-title">
            <h2 id="jewelry-title">Наш собственный ювелирный магазин</h2>
            <div className="jewelry-gallery">
                <div
                    className="jewelry-track"
                    ref={track}
                    onScroll={({ currentTarget: el }) => {
                        if (el.clientWidth) {
                            const index = Math.round(el.scrollLeft / el.clientWidth)
                            setActive(Math.max(0, Math.min(index, jewelryBanners.length - 1)))
                        }
                    }}
                >
                    {jewelryBanners.map(({ src, alt }) => (
                        <div className="jewelry-slide" key={src}>
                            <Image
                                src={src}
                                alt={alt}
                                width={1000}
                                height={1500}
                                draggable={false}
                                sizes="(max-width: 700px) 95vw, 380px"
                            />
                        </div>
                    ))}
                </div>
                {jewelryBanners.length > 1 && (
                    <div className="jewelry-dots" role="group" aria-label="Выбор фото украшений">
                        {jewelryBanners.map(({ src, alt }, index) => (
                            <button
                                key={src}
                                type="button"
                                className="jewelry-dot"
                                aria-label={`Фото ${index + 1} из ${jewelryBanners.length}: ${alt}`}
                                aria-current={active === index ? 'true' : undefined}
                                onClick={() => showPhoto(index)}
                            />
                        ))}
                    </div>
                )}
            </div>
            <a className="jewelry-link" href="https://dubai.ayana.kz/" target="_blank"
                rel="noopener noreferrer" aria-label="Перейти на сайт AYANA в новой вкладке">
                Перейти на сайт
            </a>
        </section>
    )
}


const BANNER_INTERVAL_MS = 6000

function HomeBanner() {
    const [index, setIndex] = useState(0)
    const [step, setStep] = useState(0)
    const [drag, setDrag] = useState(0)
    const [hovered, setHovered] = useState(false)
    const [focused, setFocused] = useState(false)
    const [dragging, setDragging] = useState(false)
    const startX = useRef<number | null>(null)
    const swiped = useRef(false)
    const count = banners.length
    const active = (index + step + count) % count

    useEffect(() => {
        if (count < 2 || hovered || focused || dragging || step) return

        const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
        let timer: number | undefined
        function schedule() {
            window.clearTimeout(timer)
            if (!document.hidden && !motion.matches) {
                timer = window.setTimeout(() => setStep(1), BANNER_INTERVAL_MS)
            }
        }

        schedule()
        document.addEventListener('visibilitychange', schedule)
        motion.addEventListener('change', schedule)
        return () => {
            window.clearTimeout(timer)
            document.removeEventListener('visibilitychange', schedule)
            motion.removeEventListener('change', schedule)
        }
    }, [count, hovered, focused, dragging, step, index])

    function finishSlide() {
        if (!step) return
        setIndex(active)
        setStep(0)
    }

    function releaseDrag() {
        startX.current = null
        setDragging(false)
        setDrag(0)
    }

    if (!count) return null
    return (
        <section className="home-banner" aria-label="Коллекции AYANA" aria-roledescription="карусель"
            onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
            onPointerLeave={() => setHovered(false)}
            onFocus={event => setFocused(event.target.matches(':focus-visible'))}
            onBlur={() => setFocused(false)}
        >
            <Link href={banners[active].href}
                className="banner-window"
                prefetch={false}
                draggable={false}
                aria-label={`${banners[active].alt}. Перейти в каталог`}
                onClick={event => {
                    if (event.detail > 0 && swiped.current) event.preventDefault()
                }}
                onPointerDown={event => {
                    if (!event.isPrimary || event.button !== 0) return
                    swiped.current = false
                    if (count < 2) return
                    event.currentTarget.setPointerCapture(event.pointerId)
                    startX.current = event.clientX
                    setDragging(true)
                }}
                onPointerMove={event => {
                    if (startX.current === null || !event.isPrimary) return
                    const distance = event.clientX - startX.current
                    if (Math.abs(distance) > 8) swiped.current = true
                    if (step || !swiped.current) return
                    const limit = event.currentTarget.clientWidth - 1
                    setDrag(Math.max(-limit, Math.min(limit, distance)))
                }}
                onPointerUp={event => {
                    if (startX.current === null || !event.isPrimary) return
                    const distance = event.clientX - startX.current
                    const threshold = Math.min(60, event.currentTarget.clientWidth * 0.14)
                    if (Math.abs(distance) > 8) swiped.current = true
                    if (!step && Math.abs(distance) >= threshold) setStep(distance < 0 ? 1 : -1)
                    releaseDrag()
                }}
                onPointerCancel={releaseDrag}
                onLostPointerCapture={releaseDrag}
            >
                <div className="banner-track" key={index}
                    style={{
                        transform: `translateX(calc(${-100 * (Number(count > 1) + Math.sign(step))}% + ${drag}px))`,
                        transition: drag ? 'none' : undefined,
                    }}
                    onTransitionEnd={finishSlide}
                >
                    {(count > 1 ? [-1, 0, 1] : [0]).map(offset => {
                        const target = offset === Math.sign(step) ? active : (index + offset + count) % count
                        const banner = banners[target]
                        return <Image key={offset} src={banner.src} alt={offset === 0 ? banner.alt : ''}
                            width={1774} height={887} sizes="(max-width: 700px) calc(100vw - 32px), (max-width: 1362px) calc(100vw - 72px), 1290px"
                            loading="eager" fetchPriority={offset === 0 ? 'high' : 'low'} draggable={false} />
                    })}
                </div>
            </Link>

            {count > 1 && <>
                <button type="button" className="banner-arrow banner-arrow-prev"
                    aria-label="Предыдущий баннер" onClick={() => { if (!step) setStep(-1) }}>
                    <ChevronLeft aria-hidden="true" size={22} strokeWidth={1.5} />
                </button>
                <button type="button" className="banner-arrow banner-arrow-next"
                    aria-label="Следующий баннер" onClick={() => { if (!step) setStep(1) }}>
                    <ChevronRight aria-hidden="true" size={22} strokeWidth={1.5} />
                </button>
                <div className="banner-dots" role="group" aria-label="Выбор баннера">
                    {banners.map((banner, i) => (
                        <button key={banner.src} type="button" className="banner-dot"
                            aria-label={`Баннер ${i + 1} из ${count}: ${banner.alt}`}
                            aria-current={active === i ? 'true' : undefined}
                            onClick={() => { if (!step) setStep(i - index) }} />
                    ))}
                </div>
            </>}
        </section>
    )
}



export default function HomeClient({ products, dearirean, cell29 }: HomeProps) {
    return (
        <>
            <main>
                <HomeBanner />
                {products.length > 0 && <section id="care">
                    <div className="section-title"><h2>Бестселлеры</h2>
                    </div>
                    <ProductStrip products={products} label="Бестселлеры" />
                </section>}
                <section id="brands" aria-label="Коллекции брендов">
                    <article>
                        <div className="brand-intro brand-intro-reverse">
                            <Image
                                src="/img/2.jpg"
                                alt="Бустер для лица CELL29"
                                width={625}
                                height={377}
                            />
                            <div >
                                <h2 className="brand-cell29">CELL:29</h2>
                                <p>Корейская продукция для заботы о себе.</p>
                                <Link href="/catalog?brand=CELL29" prefetch={false} className="jewelry-link-1">
                                    Смотреть коллекцию
                                </Link>
                                <Link href="/brands/cell29" className="cell29-about">О бренде</Link>
                            </div>
                        </div>
                        <ProductStrip products={cell29} label="Товары CELL29" />
                    </article>

                    <article>
                        <div className="brand-intro">
                            <Image
                                src="/img/6.webp"
                                alt="Аромат для волос DearIrean"
                                width={608}
                                height={365}
                            />
                            <div >
                                <h2 className="brand-dearirean">DearIrean</h2>
                                <p>Будьте всегда красивы</p>
                                <Link href="/catalog?brand=DEARIREAN" prefetch={false} className="jewelry-link-1">
                                    Смотреть коллекцию
                                </Link>
                            </div>
                        </div>
                        <ProductStrip products={dearirean} label="Товары DearIrean" />
                    </article>

                </section>
                <Jewelry />
            </main>
        </>
    )
}
