'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import Image from 'next/image';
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
    description: string
    image: string
    price: string
}



type Detail = HomeProduct | 'deal' | 'cell' | 'catalog' | 'journal' | 'about'


export default function HomeClient({ products }: { products: HomeProduct[] }) {
    const [detail, setDetail] = useState<Detail | null>(null);
    const modal = useRef<HTMLDialogElement>(null);
    const [bannerIndex, setBannerIndex] = useState(0)
    const banner = banners[bannerIndex]

    function changeBanner(step: number) {
        setBannerIndex(current => (current + step + banners.length) % banners.length)
    }



    function open(item: Detail) {
        setDetail(item);
        if (!modal.current?.open) modal.current?.showModal();
        modal.current?.querySelector('button')?.focus();
    }

    return (
        <>
            <div className="announcement"></div>
            <Header />
            <main>
                <div className="home-banner" role="region" aria-label="Коллекции AYANA">
                    <img src={banner.src} alt={banner.alt} fetchPriority="high" />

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
                        <a className="line" href="/catalog">Весь каталог </a>
                    </div>
                    <div className="grid">
                        {products.map(item => (
                            <button className={inter.className} key={item.id} onClick={() => open(item)}>
                                <span
                                    style={{
                                        display: 'block',
                                        position: 'relative',
                                        width: '100%',
                                        aspectRatio: '245 / 234',
                                        marginBottom: '32px',
                                    }}
                                >
                                    <Image
                                        src={item.image}
                                        alt=""
                                        fill
                                        sizes="(max-width: 700px) 50vw, 25vw"
                                        style={{ objectFit: 'contain' }}
                                    />
                                </span>
                                <strong>{item.name}</strong>
                            </button>
                        ))}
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
                            <Link href="/catalog" className="line">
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
                            <Link href="/catalog" className="line">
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
