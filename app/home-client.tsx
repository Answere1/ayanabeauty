'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react';
import { Inter } from 'next/font/google'
import Link from 'next/link'



const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' })
const banners = [
    { src: '/img/dear-banner.webp', alt: 'Коллекция Rhine Daylight' },
    { src: '/img/cell29-banner.webp', alt: 'Уход за телом DearIrean' },
    { src: '/img/box-banner.webp', alt: 'Средства для лица CELL29' },
]

type HomeProduct = {
    id: string
    name: string
    image: string
}



export default function HomeClient({ products }: { products: HomeProduct[] }) {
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
            <div className="announcement"></div>
            <Header />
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
                    <div className="care-carousel">
                        <div ref={careTrack} className="grid care-track">
                            {products.map(item => (
                                <Link className={inter.className} key={item.id} href={`/catalog/${item.id}`}>
                                    <span className="care-photo">
                                        <Image
                                            src={item.image}
                                            alt=""
                                            fill
                                            sizes="(max-width: 700px) min(60vw, 260px), 25vw"
                                            draggable={false}
                                        />
                                    </span>
                                    <strong>{item.name}</strong>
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
                </section>
                <section id="brands" aria-label="Коллекции брендов">
                    <article>
                        <Image
                            src="/img/6.webp"
                            alt="Персиковая эссенция и крем DEAL на льняной ткани"
                            width={608}
                            height={365}
                        />
                        <div className={inter.className}>
                            <h2 className="brand-dearirean">Dearlrean</h2>
                            <p>Будьте всегда красивы</p>
                            <Link href="/catalog?brand=DEARIREAN" className="line">
                                Смотреть коллекцию
                            </Link>
                        </div>
                    </article>

                    <article>
                        <Image
                            src="/img/2.jpg"
                            alt="Сыворотка, эмульсия и крем CELL"
                            width={625}
                            height={377}
                        />

                        <div className={inter.className}>
                            <h2 className="brand-cell29">CELL29</h2>
                            <p>Корейская продукция для заботы о себе.</p>
                            <Link href="/catalog?brand=CELL29" className="line">
                                Смотреть коллекцию
                            </Link>
                        </div>
                    </article>
                </section>
            </main>
            <Footer />
        </>
    );
}
