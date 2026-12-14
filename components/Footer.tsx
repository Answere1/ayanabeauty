"use client";

import Image from "next/image";
import Link from "next/link"

export function Footer() {
    return (
        <footer className="site-footer">
            <a className="wordmark footer-mark" href="#top"><Image src="/img/ayanalogow1.png" alt="1" width={100} height={50} style={{
                            width: "110px",
                            height: "auto",
                        }}
                             />
            </a>
            <div className="footer-links">
                <Link href="/">Главная</Link>
                <Link href="/catalog">Каталог</Link>
                <Link href="/contacts">Контакты</Link>
                <Link href="/about">О нас</Link>
            </div>
            <p>© 2026 AYANA</p>
        </footer>
    );
}
