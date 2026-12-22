import MobileNav from '@/components/MobileNav';
import Header from '@/components/Header'
import { Footer } from '@/components/Footer'
import './globals.css';
import Analytics from '@/components/Analytics'
import { origin } from '@/lib/seo'

const ga = process.env.GA4_ID?.trim() || ''
const clarity = process.env.CLARITY_ID?.trim() || ''
if (ga && !/^G-[A-Z0-9]+$/.test(ga)) throw new Error('Проверьте GA4_ID')
if (clarity && !/^[a-z0-9]+$/i.test(clarity)) throw new Error('Проверьте CLARITY_ID')

import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' })

 

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru" data-scroll-behavior="smooth" className={inter.variable}>
      <body className={inter.className}>
        <div className="announcement"></div>

        <Header />

        {children}

        {origin && (ga || clarity) && <Analytics origin={origin} ga={ga} clarity={clarity} />}
        <Footer />
        <MobileNav />
      </body>
    </html>
  )
}
