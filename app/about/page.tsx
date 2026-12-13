import { StoreDocuments } from '@/components/documents'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import './about.css'



const storeEmail = 'ismagambetova.anelya1@gmail.com'

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: 'О нас — AYANA',
  description: 'Об интернет-магазине парфюмерии и уходовой косметики AYANA: информация о продавце, контакты и документы.',
}

export default function Page() {
  return <>
    <div className="announcement"></div>
    <Header />
    <div className={inter.className}>
      <div className="about-page mx-auto text-sm leading-[23px]">
        <h1 className="about-title text-center font-normal tracking-[-0.04em]">О нас</h1>
        <div className="aspect-video bg-brand" aria-hidden="true" />

        <div className="about-intro">
          <div className="flex flex-col gap-4">
            <p>Интернет-магазин AYANA предлагает вам парфюмерию и уходовую косметику от разных международных производителей.</p>
            <p>AYANA является официальной точкой продаж всех представленных на сайте парфюмерно-косметических брендов. Вся продукция поставляется напрямую от официальных дистрибьюторов и лабораторий, которые гарантируют подлинность, качество и сроки годности каждого средства.</p>
            <p className="text-muted-foreground">Изображения товара на сайте, включая оттенки упаковки и текстуры, могут незначительно отличаться от внешнего вида реальных продуктов в зависимости от настроек вашего экрана.</p>
          </div>
        </div>

        <div className="about-seller" aria-label="Реквизиты продавца" role="group">
          <div className="flex flex-col gap-1">
            <p>Продавец: ИП "ИСМАГАМБЕТОВА А.Д."</p>
            <p>БИН(ИИН): 900106450463</p>
            <p>Юридический адрес: г. Астана, ул. Бейбитшилик, дом 9</p>
            <p>КБе:: 19</p>
            <p>БИК: CASPKZKA</p>
            <p>Номер счета: KZ07722S000001902565</p>
          </div>
        </div>
        <address className="about-contact not-italic" aria-label="Контакты AYANA">
          <div className="flex flex-col gap-1">
            <p>Электронная почта: <a className="about-link underline" href={`mailto:${storeEmail}`}>{storeEmail}</a></p>
            <p>Телефон: <a className="about-link hover:underline" href="tel:+77005096169">+7 700 509 6169</a></p>
          </div>
        </address>

        <StoreDocuments />
      </div>
    </div>
    <Footer />
  </>
}
