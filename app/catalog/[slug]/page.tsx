import JsonLd from '@/components/JsonLd'
import { productMetadata, productSchema } from '@/lib/seo'
import { Gift, Truck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublishedProducts } from '@/lib/products'
import { catalogUrl } from '@/lib/catalog'
import { selectOffer, offerUrl } from '@/lib/pricing'
import { ProductPrice, ProductBadges } from '@/components/product-price'
import { ProductOverview, Shelf } from './product-controls'
import { ProductTabs } from './product-tabs'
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
      {items.map(item => {
        const offer = selectOffer(item)
        return (
          <Link key={item.id} href={offerUrl(item.id, offer)} prefetch={false}>
            <ProductBadges discount={offer.discount} bestseller={item.bestseller} />
            <Image src={item.image} width={200} height={160} alt="" />
            <span className={s.brand}>{item.brand}</span>
            <span>{item.title}</span>
            <strong><ProductPrice offer={offer} centered /></strong>
          </Link>
        )
      })}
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
            <dt>{label}:</dt>{' '}<dd>{value}</dd>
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
      <ProductOverview key={p.id} images={photos} title={p.title} brand={p.brand}
        bestseller={p.bestseller} price={p.price} oldPrice={p.oldPrice}
        volumes={p.volumes} shades={p.shades}>
        <ul className={s.delivery} aria-label="Доставка">
          <li>
            <Truck size={22} aria-hidden="true" />
            <span>Доставка по всему Казахстану</span>
          </li>
          <li>
            <Gift size={22} aria-hidden="true" />
            <span>Бесплатная доставка от <span className={s.deliveryAmount}>200 000 ₸</span></span>
          </li>
        </ul>
      </ProductOverview>
      <ProductTabs key={`details-${p.id}`} specs={<ProductSpecs product={p} />} description={p.description} />
      <ProductShelf key={`included-${p.id}`} title="Что сюда входит" items={included} />
      <ProductShelf key={`related-${p.id}`} title="Похожие товары" items={related} />
    </main>
  </>
}
