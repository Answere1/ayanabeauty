'use client';

import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react';
import Link from 'next/link'
import { ProductPrice, SaleBadge } from '@/components/product-price'
import { offerUrl, type Offer } from '@/lib/pricing'


const banners = [
    { src: '/img/dear-banner.webp', alt: 'Коллекция Rhine Daylight' },
    { src: '/img/cell29-banner.webp', alt: 'Уход за телом DearIrean' },
    { src: '/img/box-banner.webp', alt: 'Средства для лица CELL29' },
]

type HomeProduct = {
    id: string
    name: string
    image: string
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
                            <SaleBadge discount={item.offer.discount} />
                            <Image
                                src={item.image}
                                alt=""
                                fill
                                sizes="(max-width: 700px) min(60vw, 260px), (max-width: 1212px) calc(25vw - 30px), 273px"
                                draggable={false}
                            />
                        </span>
                        <strong>{item.name}</strong>
                        {item.offer.discount > 0 && (
                            <span className="care-price"><ProductPrice offer={item.offer} centered /></span>
                        )}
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

    function move(step: number) {
        const el = track.current
        if (!el) return
        const next = (active + step + jewelryBanners.length) % jewelryBanners.length
        el.scrollTo({ left: next * el.clientWidth })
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
                <button type="button" className="jewelry-prev" aria-label="Предыдущее фото украшений"
                    onClick={() => move(-1)}>
                    <ChevronLeft aria-hidden="true" size={20} strokeWidth={1.5} />
                </button>
                <button type="button" className="jewelry-next" aria-label="Следующее фото украшений"
                    onClick={() => move(1)}>
                    <ChevronRight aria-hidden="true" size={20} strokeWidth={1.5} />
                </button>
                <div className="jewelry-dots" role="status" aria-atomic="true">
                    <span>Фото {active + 1} из {jewelryBanners.length}</span>
                    {jewelryBanners.map(({ src }, index) => (
                        <i key={src} aria-hidden="true" data-active={index === active} />
                    ))}
                </div>
            </div>
            <a className="jewelry-link" href="https://ayana.kz/" target="_blank"
                rel="noopener noreferrer" aria-label="Перейти на сайт AYANA в новой вкладке">
                Перейти на сайт
            </a>
        </section>
    )
}

export default function HomeClient({ products, dearirean, cell29 }: HomeProps) {
    const [bannerIndex, setBannerIndex] = useState(0)
    const [direction, setDirection] = useState(0)
    const [drag, setDrag] = useState(0)
    const startX = useRef<number | null>(null)

    function changeBanner(step: number) {
        if (direction || banners.length < 2) return
        startX.current = null
        setDrag(0)
        setDirection(step)
    }

    function finishSlide() {
        if (!direction) return
        setBannerIndex(current => (current + direction + banners.length) % banners.length)
        setDirection(0)
    }

    return (
        <>
            <main>
                <div className="home-banner" role="region" aria-label="Коллекции AYANA">
                    <div className="banner-window"
                        onPointerDown={event => {
                            if (direction || !event.isPrimary || event.button !== 0 || banners.length < 2) return
                            event.currentTarget.setPointerCapture(event.pointerId)
                            startX.current = event.clientX
                        }}
                        onPointerMove={event => {
                            if (startX.current === null || !event.isPrimary) return
                            const width = event.currentTarget.clientWidth
                            setDrag(Math.max(-width + 1, Math.min(width - 1, event.clientX - startX.current)))
                        }}
                        onPointerUp={event => {
                            if (startX.current === null || !event.isPrimary) return
                            const distance = event.clientX - startX.current
                            const threshold = Math.min(60, event.currentTarget.clientWidth * 0.14)
                            changeBanner(Math.abs(distance) < threshold ? 0 : distance < 0 ? 1 : -1)
                        }}
                        onPointerCancel={() => { startX.current = null; setDrag(0) }}
                    >
                        <div className="banner-track" key={bannerIndex}
                            style={{
                                transform: `translateX(calc(${-100 * (1 + direction)}% + ${drag}px))`,
                                transition: drag ? 'none' : undefined,
                            }}
                            onTransitionEnd={finishSlide}>
                            {[-1, 0, 1].map(offset => {
                                const banner = banners[(bannerIndex + offset + banners.length) % banners.length]
                                return <Image key={offset} src={banner.src} alt={offset === 0 ? banner.alt : ''}
                                    width={1774} height={887} sizes="(max-width: 1200px) 100vw, 1140px"
                                    loading="eager" fetchPriority={offset === 0 ? 'high' : 'low'} draggable={false} />
                            })}
                        </div>
                    </div>

                    {banners.length > 1 && (
                        <>
                            <button
                                type="button"
                                className="banner-arrow banner-arrow-prev"
                                aria-label="Предыдущий баннер"
                                onClick={() => changeBanner(-1)}
                            >
                                ‹
                            </button>

                            <button
                                type="button"
                                className="banner-arrow banner-arrow-next"
                                aria-label="Следующий баннер"
                                onClick={() => changeBanner(1)}
                            >
                                ›
                            </button>
                        </>
                    )}
                </div>
                <section id="care">
                    <div className="section-title"><h2>Ваш базовый уход</h2>
                        <Link className="line" href="/catalog">Весь каталог</Link>
                    </div>
                    <ProductStrip products={products} label="Ваш базовый уход" />
                </section>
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
                                <h2 className="brand-cell29">CELL29</h2>
                                <p>Корейская продукция для заботы о себе.</p>
                                <Link href="/catalog?brand=CELL29" className="jewelry-link">
                                    Смотреть коллекцию
                                </Link>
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
                                <Link href="/catalog?brand=DEARIREAN" className="jewelry-link">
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
