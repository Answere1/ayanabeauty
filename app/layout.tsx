import type { Metadata } from 'next';
import MobileNav from '@/components/MobileNav';
import Header from '@/components/Header'
import { Footer } from '@/components/Footer'
import './globals.css';
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: 'AYANA — уход за лицом',
  description: 'Базовый уход за лицом AYANA и коллекции DEAL и CELL.',
};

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

        <Footer />
        <MobileNav />
      </body>
    </html>
  )
}
