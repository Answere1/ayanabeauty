import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Inter } from 'next/font/google'
import Header from '@/components/Header'
import { Footer } from '@/components/Footer'
import { getPublishedProducts } from '@/lib/products'
import { catalogUrl, formatPrice } from '@/lib/catalog'
import { Gallery, Options, Shelf } from './product-controls'
import s from './product.module.css'

const inter = Inter({ subsets: ['latin', 'cyrillic'], display: 'swap' })
type Props = { params: Promise<{ slug: string }> }
type Product = Awaited<ReturnType<typeof getPublishedProducts>>[number]

export async function generateStaticParams() {
  return (await getPublishedProducts()).map(({ id }) => ({ slug: id }))
}

async function findProduct(params: Props['params']) {
  const { slug } = await params
  const products = await getPublishedProducts()
  const product = products.find(item => item.id === slug)
  if (!product) notFound()
  return { product, products }
}

export async function generateMetadata({ params }: Props) {
  const { product } = await findProduct(params)
  return {
    title: `${product.title} — ${product.brand} | AYANA`,
    description: product.description || `${product.brand} — ${product.title}`,
  }
}

function relatedTo(current: Product, products: Product[]) {
  const score = (p: Product) => Number(p.sections[0] === current.sections[0]) * 4 + Number(p.category === current.category) * 2
    + Number(p.brand === current.brand)
  return products.filter(p => p.id !== current.id && p.stock > 0 && score(p))
    .sort((a, b) => score(b) - score(a)).slice(0, 12)
}

export default async function ProductPage({ params }: Props) {
  const { product: p, products } = await findProduct(params)
  const related = relatedTo(p, products)
  const photos = Array.from(new Set([p.image, ...p.gallery]))
  const discount = p.oldPrice && p.oldPrice > p.price && !p.volumes.length
    ? Math.round(100 * (1 - p.price / p.oldPrice)) : 0

  return <>
    <div className="announcement" id="top" />
    <Header />
    <main className={`${s.page} ${inter.className}`}>
      <nav className={s.crumbs} aria-label="Хлебные крошки">
        <Link href="/catalog">Каталог</Link>
        <Link href={`/catalog?brand=${encodeURIComponent(p.brand)}`}>
          {p.brand}
        </Link>
        <Link href={catalogUrl(p.sections[0])}>{p.sections[0]}</Link>
        <Link href={catalogUrl(p.sections[0], [p.category])}>{p.category}</Link>
        <span aria-current="page">{p.title}</span>
      </nav>
      <div className={s.layout}>
        <Gallery key={p.id} images={photos} title={p.title} discount={discount} bestseller={p.bestseller} />
        <div className={s.info}>
          <div className={s.brand}>{p.brand}</div>
          <h1>{p.title}</h1>
          <Options key={p.id} price={p.price} volumes={p.volumes} shades={p.shades} />
          <a
            className={s.whatsapp}
            href={`https://wa.me/77005096169?text=${encodeURIComponent(
              `Здравствуйте! Меня интересует ${p.brand} — ${p.title}. Подскажите, пожалуйста, есть ли товар в наличии?`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Написать в WhatsApp
          </a>
          {!p.stock && <p>Нет в наличии</p>}
          <details>
            <summary>Описание</summary>
            <p>{p.description || 'Описание пока не добавлено.'}</p>
          </details>
          <details>
            <summary>Характеристика</summary>
            <dl>
              <dt>Бренд</dt><dd>{p.brand}</dd>
              <dt>Категория</dt><dd>{p.category}</dd>
            </dl>
            {p.characteristics && <p>{p.characteristics}</p>}
          </details>
          <details>
            <summary>Доставка</summary>
            <p>{p.delivery || <>Свяжитесь с нами, чтобы уточнить стоимость и сроки доставки. Контакты есть в разделе <Link href="/about">«О нас»</Link>.</>}</p>
          </details>
        </div>
      </div>
      {related.length > 0 && <Shelf key={p.id} count={related.length}>
        {related.map(item => (
          <Link key={item.id} href={`/catalog/${item.id}`} prefetch={false}>
            <Image src={item.image} width={200} height={160} alt="" />
            <span className={s.brand}>{item.brand}</span>
            <span>{item.title}</span>
            <strong>{formatPrice(item.price)}</strong>
          </Link>
        ))}
      </Shelf>}
    </main>
    <Footer />
  </>
}
