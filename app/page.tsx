'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { brands, products, type Detail } from '@/data/catalog';

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [detail, setDetail] = useState<Detail | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const brand = slide > 0 ? brands[slide - 1] : undefined;

  function open(item: Detail) {
    setDetail(item);
    if (!modal.current?.open) modal.current?.showModal();
    modal.current?.querySelector('button')?.focus();
  }

  return (
    <>
    <div className="announcement"></div>
      <Header onOpen={open} />
      <main>
        <section className="hero" aria-label="Коллекции">
          <div className="visual" style={{ backgroundImage: `url(/img/${brand?.id ?? 'hero'}.webp)` }} />
          <div className="copy">
            <small>{brand ? 'Коллекции AYANA' : 'Простота, в которой есть всё'}</small>
            <h1>{brand ? brand.name : <>Кожа в своём <br />естественном <br />ритме</>}</h1>
            <p>{brand?.text ?? 'Продуманный ежедневный уход. Мягкие формулы, ощутимая забота.'}</p>
            {brand
              ? <button className="cta" onClick={() => open(brand)}>Открыть коллекцию</button>
              : <a className="cta" href="#care">Открыть коллекцию</a>}
          </div>
          <div className="dots" role="group" aria-label="Выбрать слайд">
            {['AYANA', ...brands.map(item => item.name)].map((name, index) => (
              <button key={name} aria-label={`Коллекция ${name}`} aria-pressed={slide === index} onClick={() => setSlide(index)} />
            ))}
          </div>
        </section>
        <section id="care">
          <div className="section-title"><h2>Ваш базовый уход</h2>
            <button className="line" onClick={() => open('catalog')}>Весь каталог ↗</button>
          </div>
          <div className="grid">
            {products.map(item => (
              <button className="product" key={item.id} onClick={() => open(item)}>
                <Image src={`/img/${item.id}.webp`} alt="" width={245} height={234} />
                <strong>{item.name}</strong><span>{item.description}</span><span className="price">{item.price}</span>
              </button>
            ))}
          </div>
        </section>
        <section id="brands" aria-label="Коллекции брендов">
          {brands.map(item => (
            <article key={item.id}>
              <Image src={`/img/${item.id}.webp`} alt={item.alt} width={item.id === 'deal' ? 608 : 625} height={item.id === 'deal' ? 377 : 365} />
              <div><h2>{item.name}</h2><p>{item.text}</p>
                <button className="line" onClick={() => open(item)}>Смотреть коллекцию ↗</button>
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
      <dialog ref={modal} aria-labelledby="detail-title" onClose={() => setDetail(null)}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.current?.close();
        }}>
        <button className="close" aria-label="Закрыть" onClick={() => modal.current?.close()}>×</button>
        {detail === 'catalog' && <>
          <h2 id="detail-title">Каталог ухода</h2>
          {products.map(item => <button key={item.id} className="catalog-item" onClick={() => open(item)}>{item.name}<span>{item.price}</span></button>)}
        </>}
        {detail === 'about' && <><h2 id="detail-title">О бренде AYANA</h2><p>В основе AYANA — простой ежедневный уход. Коллекция объединяет четыре привычных шага: очищение, тонизирование, сыворотку и крем.</p></>}
        {detail === 'journal' && <><h2 id="detail-title">Журнал</h2><h3>Как собрать базовый ритуал</h3><p>Начните с мягкого очищения. Затем нанесите тонер, добавьте сыворотку и завершите уход кремом. Подбирайте текстуры, с которыми вам комфортно каждый день.</p></>}
        {detail && typeof detail === 'object' && <>
          <img className="detail-image" src={`/img/${detail.id}.webp`} alt="" />
          <h2 id="detail-title">{detail.name}</h2>
          {'price' in detail
            ? <><p>{detail.description}</p><p>{detail.price}</p></>
            : <><p>{detail.text}</p><h3>В коллекции</h3><p>{detail.items}</p></>}
        </>}
      </dialog>
    </>
  );
}
