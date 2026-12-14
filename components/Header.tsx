"use client";

import Image from "next/image";
import Link from "next/link"
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-header',
  display: 'swap',
})

export default function Header() {
  return (
    <header className={`site-header ${inter.variable}`}>
      <nav className="header-nav" aria-label="Основная навигация">
        <div className="header-links">
          <Link href="/catalog">Каталог</Link>
          <Link href="/">Главная</Link>
        </div>

        <Link className="wordmark" href="/" aria-label="AYANA home"><Image src="/img/ayanalogo2.png" alt="ayana" width={100} height={50} style={{
          width: "180px",
          height: "auto",
        }}
        /></Link>

        <div className="header-links1">
          <Link href="/contacts">Контакты</Link>
          <Link href="/about">О нас</Link>
        </div>
      </nav>
    </header>
  );
}
