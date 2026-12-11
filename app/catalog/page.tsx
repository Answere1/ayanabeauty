import { createCms } from 'v0-cms'
import { Catalog } from '@/components/catalog'
import config from '@/v0-cms.config'
import { Inter } from 'next/font/google'
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import './catalog.css'
import { getCatalogProducts } from '@/lib/products'


const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' })


const cms = createCms({ config })

export default async function Page() {
  'use cache'
  const entries = await cms.getEntries('products')
  const products = await getCatalogProducts()

 return <>
 <div className="announcement"></div>
  <Header />
  <div className={inter.className}>
    <Catalog products={products} />
  </div>
  <Footer />
</>
}
