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
          <a href="/catalog">Каталог</a>
          <a href="#care">Уход за лицом</a>
        </div>

        <Link className="wordmark" href="/" aria-label="AYANA home"><Image src="/img/ayanalogo2.png" alt="ayana" width={100} height={50} style={{
          width: "180px",
          height: "auto",
        }}
        /></Link>

        <div className="header-links1">
          <a href="/catalog">Контакты</a>
          <a href="/about">О нас</a>
        </div>
      </nav>
    </header>
  );
}
