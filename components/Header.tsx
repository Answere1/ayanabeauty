import Image from 'next/image'
import Link from 'next/link'
import MobileCatalogMenu from './MobileCatalogMenu'
import { catalogUrl, sections } from '@/lib/catalog'
import { selectOffer } from '@/lib/pricing'
import { getCatalogProducts } from '@/lib/products'

export default async function Header() {
  const products = await getCatalogProducts()
  const available = new Set(products.flatMap(product => product.sections))
  const hasSale = products.some(product => selectOffer(product, { sale: true }))

  const categoryLinks = (
    <>
      {sections.filter(name => name === 'Все' || available.has(name)).map(name => (
        <Link key={name} href={catalogUrl(name)} prefetch={false}>
          {name === 'Все' ? 'Все товары' : name}
        </Link>
      ))}
      <a href="https://dubai.ayana.kz/" target="_blank" rel="noopener noreferrer"
        aria-label="Ювелирные украшения — открыть сайт AYANA в новой вкладке">
        Ювелирные украшения
      </a>
      {hasSale && (
        <Link href="/catalog?sale=1" prefetch={false}>Скидки</Link>
      )}
    </>
  )

  return (
    <header className="site-header">
      <div className="header-inner">
        <nav className="header-nav" aria-label="Основная навигация">
          <div className="header-links">
            <Link href="/">Главная</Link>
            <Link href="/catalog">Каталог</Link>
          </div>

          <Link className="wordmark" href="/" aria-label="AYANA — главная">
            <Image
              src="/img/ayanalogo2.png"
              alt="AYANA"
              width={100}
              height={50}
              style={{ width: '180px', height: 'auto' }}
            />
          </Link>

          <div className="header-links1">
<Link href="/contacts" prefetch={false}>Контакты</Link>
<Link href="/about" prefetch={false}>О нас</Link>
          </div>
        </nav>

        <nav className="header-categories" aria-label="Категории товаров">
          {categoryLinks}
        </nav>
        <MobileCatalogMenu>
          {!sections.includes('Все') && <Link href="/catalog" prefetch={false}>Все товары</Link>}
          {categoryLinks}
        </MobileCatalogMenu>
      </div>
    </header>
  )
}
