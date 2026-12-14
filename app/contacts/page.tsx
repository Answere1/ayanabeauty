import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from '@/components/Header';
import { Footer } from "@/components/Footer";
import  Googlemap  from "@/components/Googlemap";
import "./contacts.css";

export const metadata: Metadata = {
    title: "О нас и контакты — AYANA",
    description: "О бренде AYANA. Свяжитесь с нами, чтобы выбрать украшение и узнать подробности.",
};


const contacts = {
    whatsappNumber: "+7 700 509 6169", 
    instagramUrl: "https://www.instagram.com/ayana_dubai/", 
    email: "ismagambetova.anelya1@gmail.com", 
    meetingText: "Туран 55/4, Астана, Казахстан",
};

function ContactIcon({ name }: { name: "whatsapp" | "instagram" | "email" | "meeting" }) {
    return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {name === "whatsapp" && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 480" width="21" height="21">
  <path fill="#000000" d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
</svg>}
        {name === "instagram" && <><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 470" width="21" height="21">
  <path fill="#000000" d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
</svg></>}
        {name === "email" && <><rect x="2.5" y="4.5" width="19" height="15" rx="1" /><path d="m3 5 9 8 9-8" /></>}
        {name === "meeting" && <><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M3 10h18M7 2v6M17 2v6" /></>}
    </svg>;
}

export default function AboutPage() {
    const phone = contacts.whatsappNumber.replace(/\D/g, "");
    const whatsapp = phone ? `https://wa.me/${phone}?text=${encodeURIComponent("Здравствуйте! Хочу узнать подробнее об украшениях AYANA.")}` : "";
    const email = contacts.email.trim();
    const instagram = contacts.instagramUrl.trim();
    const rows = [
        { icon: "whatsapp" as const, label: "WhatsApp", text: phone ? "+7 700 509 6169" : "", href: whatsapp },
        { icon: "instagram" as const, label: "Instagram", text: instagram ? "@ayana_dubai" : "", href: instagram },
        { icon: "email" as const, label: "Электронная почта", text: email || "ismagambetova.anelya1@gmail.com", href: "" },
        { icon: "meeting" as const, label: "Адрес", text: contacts.meetingText || "лоба", href: "" },
    ];

    return <>
        <div className="announcement"></div>
        <Header />
        <main className="ayana-about-page" id="top">
            <section className="ayana-about-intro" id="story" aria-labelledby="ayana-about-title">
                <div className="ayana-about-copy">
                    <p className="ayana-about-eyebrow">Контакты</p>
                    <h1 id="ayana-about-title">AYANA —<br />близкое становится драгоценным</h1>
                    <p>Авторский проект основательницы Анели Исмагамбетовы.</p>
                    <p>AYANA - это магазин сочетающие в себе косметику, уход и ювелирные изделия.</p>
                    <Link className="ayana-about-catalog-link" href="/catalog">Наш каталог<span aria-hidden="true">→</span></Link>
                </div>
                <div className="ayana-about-photo">
                    <Image src="/img/story2.jpg" alt="Золотые серьги и кольцо с бриллиантом рядом с коробкой AYANA на светлом камне. Иллюстрация концепции бренда." width={1584} height={992} priority />
                </div>
            </section>

            <section className="ayana-about-contacts" id="contacts" aria-labelledby="ayana-contacts-title">
                <span id="appointment" className="ayana-about-anchor" aria-hidden="true" />
                <div className="ayana-about-invitation">
                <div className="ayana-about-photo1">
                    <Googlemap src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d1252.4155355009125!2d71.39914783509286!3d51.11157688280229!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sru!2skz!4v1795170762515!5m2!1sru!2skz"/>
                </div>
                </div>
                <div className="ayana-about-contact-list">
                    {rows.map(row => {
                        const content = <><span className="ayana-about-contact-label"><ContactIcon name={row.icon} /><span>{row.label}</span></span><span className="ayana-about-contact-value">{row.text}{row.href && <span aria-hidden="true">→</span>}</span></>;
                        return row.href ? <a key={row.icon} className="ayana-about-contact-row" href={row.href} target={row.icon === "email" ? undefined : "_blank"} rel={row.icon === "email" ? undefined : "noopener noreferrer"}>{content}</a> : <div key={row.icon} className="ayana-about-contact-row ayana-about-contact-pending">{content}</div>;
                    })}
                </div>
            </section>
        </main>
        <Footer />
    </>;
}
