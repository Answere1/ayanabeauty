import JsonLd from '@/components/JsonLd'
import { productMetadata, productSchema } from '@/lib/seo'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublishedProducts } from '@/lib/products'
import { catalogUrl, formatPrice } from '@/lib/catalog'
import { Gallery, Options, Shelf } from './product-controls'
import s from './product.module.css'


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
  return productMetadata(product)
}

function relatedTo(current: Product, products: Product[]) {
  const score = (p: Product) => Number(p.sections[0] === current.sections[0]) * 4 + Number(p.category === current.category) * 2
    + Number(p.brand === current.brand)
  return products.filter(p => p.id !== current.id && score(p))
    .sort((a, b) => score(b) - score(a)).slice(0, 12)
}

function ProductShelf({ title, items }: { title: string; items: Product[] }) {
  if (!items.length) return null

  return (
    <Shelf title={title} count={items.length}>
      {items.map(item => (
        <Link key={item.id} href={`/catalog/${item.id}`} prefetch={false}>
          <Image src={item.image} width={200} height={160} alt="" />
          <span className={s.brand}>{item.brand}</span>
          <span>{item.title}</span>
          <strong>{formatPrice(item.price)}</strong>
        </Link>
      ))}
    </Shelf>
  )
}

function ProductSpecs({ product }: { product: Product }) {
  const rows = [
    { label: 'Бренд', value: product.brand },
    { label: 'Категория', value: product.category },
  ]
  const notes: string[] = []

  for (const line of product.characteristics.split(/\r?\n/)) {
    if (!line.trim()) continue
    // Делим по первому двоеточию, чтобы сохранить значения вроде «10:00».
    const separator = line.indexOf(':')
    const label = separator > 0 ? line.slice(0, separator).trim() : ''
    const value = line.slice(separator + 1).trim()
    if (label && value) rows.push({ label, value })
    else notes.push(line.trim())
  }

  return (
    <>
      <dl className={s.specs}>
        {rows.map(({ label, value }, index) => (
          <div className={s.specRow} key={index}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {notes.length > 0 && <p>{notes.join('\n')}</p>}
    </>
  )
}

export default async function ProductPage({ params }: Props) {
  const { product: p, products } = await findProduct(params)
  const includedIds = new Set(p.includedProducts)
  includedIds.delete(p.id)
  const included = Array.from(includedIds)
    .map(id => products.find(item => item.id === id))
    .filter(item => item !== undefined)
  const related = relatedTo(p, products.filter(item => !includedIds.has(item.id)))
  const photos = Array.from(new Set([p.image, ...p.gallery]))
  const discount = p.oldPrice && p.oldPrice > p.price && !p.volumes.length
    ? Math.round(100 * (1 - p.price / p.oldPrice)) : 0

  return <>
    <JsonLd data={productSchema(p)} />
    <main className={s.page}>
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
          <details>
            <summary>Описание</summary>
            <p>{p.description || 'Описание пока не добавлено.'}</p>
          </details>
          <details>
            <summary>Характеристики</summary>
            <ProductSpecs product={p} />
          </details>
          <details>
            <summary>Доставка</summary>
            <p>{p.delivery || <>Свяжитесь с нами, чтобы уточнить стоимость и сроки доставки. Контакты есть в разделе <Link href="/about">«О нас»</Link>.</>}</p>
          </details>
        </div>
      </div>
      <ProductShelf key={`included-${p.id}`} title="Что сюда входит" items={included} />
      <ProductShelf key={`related-${p.id}`} title="Похожие товары" items={related} />
    </main>
  </>
}
