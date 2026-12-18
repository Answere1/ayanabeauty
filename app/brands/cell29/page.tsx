import Image from 'next/image'
import Link from 'next/link'
import { ProductPrice } from '@/components/product-price'
import { plural } from '@/lib/catalog'
import { selectOffer, offerUrl } from '@/lib/pricing'
import { getPublishedProducts } from '@/lib/products'
import { pageMetadata } from '@/lib/seo'
import BrandCatalog from './brand-catalog'
import s from './cell29.module.css'

export const metadata = pageMetadata(
  '/brands/cell29',
  'CELL:29 — корейская косметика для лица | AYANA Beauty',
  'О бренде CELL:29, его лаборатории и средствах для домашнего ухода. Выберите отдельный продукт или готовый набор в AYANA Beauty.',
  '/img/cell29/hero.jpg',
)

const sets = [
  ['box-wrinkles', 'morshchiny', 'Против морщин', 'Мелкие морщины, заломы и потеря упругости.'],
  ['box-pigment', 'pigment', 'Против пигментации', 'Пигментные пятна, следы постакне и неровный тон.'],
  ['box-glass', 'siyanie', 'Для сияния', 'Тусклый цвет лица и неровная текстура кожи.'],
  ['box-acne', 'akne', 'Против акне', 'Кожа, склонная к высыпаниям и обезвоженности.'],
] as const

const features = [
  ['Lab', 'Своя лаборатория', 'Команда CELL:29 разрабатывает формулы для разных задач домашнего ухода.'],
  ['Made in Korea', 'Собственный завод', 'Бренд разрабатывает и выпускает косметику в Южной Корее.'],
  ['300+', 'Аптеки и клиники', 'По данным бренда, в Корее средства представлены более чем в 300 аптеках и клиниках.'],
  ['21 страна', 'География бренда', 'За пределами Кореи средства CELL:29 можно найти и в Казахстане, в том числе в нашем шоуруме в Астане.'],
]

const audience = [
  ['Женщинам', 'В коллекции есть средства для увлажнения, выравнивания тона и ухода за кожей с первыми морщинами.'],
  ['Мужчинам', 'Для простого ежедневного ухода можно выбрать гель для умывания, лёгкий крем и защиту от солнца.'],
  ['Подросткам', 'Если выбираете уход для подростка, уточните возрастные ограничения конкретного средства.'],
]

const steps = [
  ['Выберите уход', 'Откройте карточку средства или один из четырёх наборов.'],
  ['Напишите нам', 'В WhatsApp мы ответим на вопросы о составе и поможем оформить заказ.'],
  ['Получите заказ', 'Согласуйте доставку или заберите заказ в шоуруме AYANA Beauty в Астане.'],
]

// Сохраняем порядок витрины CELL:29. Новинки из CMS появятся после этих позиций.
const order = ['riverfill-cream', 'exo', 'wts-shot', 'illuna', 'luonlight', 'phytopeel',
  'pdrnix', 'tendew', 'rejuvera', 'gen3-ampoule', 'gen3-cream', 'toner-cell',
  'celinica', 'spf', 'bb', 'mist', 'collagen-react']
const hits = new Set(['riverfill-cream', 'exo', 'illuna', 'phytopeel', 'tendew'])

function groupFor(id: string, category: string) {
  if (['bb', 'mist'].includes(id)) return 'BB-крем и мист'
  if (id === 'gen3-ampoule' || /сыворотка|бустер|ампула/i.test(category)) return 'Бустеры и ампулы'
  if (/солнц|spf/i.test(category)) return 'Защита SPF'
  if (/крем/i.test(category)) return 'Кремы'
  return 'Базовый уход'
}

export default async function Cell29Page() {
  const products = (await getPublishedProducts()).filter(p => p.brand === 'CELL29')
  const protocols = sets.flatMap(([id, photo, title, summary]) => {
    const item = products.find(p => p.id === id)
    if (!item) return []
    const offer = selectOffer(item)
    return [{
      title, summary, photo, offer, href: offerUrl(id, offer),
      included: item.includedProducts,
    }]
  })
  const items = products
    .filter(p => !p.sections.includes('Протоколы') && !sets.some(([id]) => id === p.id))
    .map(p => {
      const offer = selectOffer(p)
      const protocol = protocols.find(set => set.included.includes(p.id))
      const [name, subtitle] = p.title.split(' - ')
      const volume = offer.label || p.characteristics.match(/^Объ[её]м:\s*(.+)$/im)?.[1]
      const ingredients = p.characteristics.match(/^Ключев(?:ой компонент|ые компоненты):\s*(.+)$/im)?.[1]
      return {
        id: p.id, name, image: p.image, description: p.description,
        type: [subtitle || p.category, volume].filter(Boolean).join(' · '),
        group: groupFor(p.id, p.category), hit: p.bestseller || hits.has(p.id),
        ingredients: ingredients?.split(/,\s*/) ?? [],
        href: offerUrl(p.id, offer), offer,
        protocol: protocol && { name: protocol.title, href: protocol.href, offer: protocol.offer },
      }
    })
  const rank = new Map(order.map((id, i) => [id, i]))
  items.sort((a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length))

  return (
    <main id="top" className={s.page}>
      <section className={s.soft}>
        <div className={s.hero}>
          <div className={s.intro}>
            <span className={s.eyebrow}>CELL:29 · Южная Корея</span>
            <h1>Профессиональная косметология — у вас дома</h1>
            <p className={s.lead}>CELL:29 — корейский бренд уходовой косметики. В коллекции есть всё для ежедневного ухода за лицом, от мягкого очищения до защиты от солнца.</p>
            <div className={s.actions}>
              <a className={s.button} href="#catalog">Смотреть каталог</a>
              {protocols.length > 0 && <a className={s.outline} href="#protocols">Подобрать протокол</a>}
            </div>
            <div className={s.facts}>
              <div><b>Своя лаборатория</b>и производство в Корее</div>
              <div><b>{items.length} {plural(items.length, 'средство', 'средства', 'средств')}</b>в каталоге AYANA Beauty</div>
              <div><b>21 страна</b>где представлен бренд</div>
              <div><b>{protocols.length} {plural(protocols.length, 'протокол', 'протокола', 'протоколов')}</b>для разных задач ухода</div>
            </div>
          </div>
          <Image className={s.heroImage} src="/img/cell29/hero.jpg" alt="Коллекция средств CELL:29" width={1600} height={1067} preload />
        </div>
      </section>

      <section id="brand" className={s.blue}>
        <div className={s.wrap}>
          <h2>Как создают CELL:29</h2>
          <p className={s.sub}>От разработки формулы до выпуска готового средства команда CELL:29 ведёт весь процесс в Южной Корее.</p>
          <div className={s.four}>
            {features.map(([label, title, text]) => (
              <div className={s.feature} key={label}><b>{label}</b><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
          <div className={s.photos}>
            <figure><Image src="/img/cell29/lab.jpg" alt="Микроскоп в лаборатории" width={900} height={1125} /><figcaption>Разработка формул CELL:29</figcaption></figure>
            <figure><Image src="/img/cell29/pharmacy.jpg" alt="Средства CELL:29 на аптечной полке" width={1200} height={600} /><figcaption>CELL:29 в корейской аптеке</figcaption></figure>
          </div>
        </div>
      </section>

      <section id="why" className={s.why}>
        <span aria-hidden="true">29</span>
        <div>
          <h2>Почему CELL:29?</h2>
          <p>Число 29 в названии бренда — отсылка к возрасту, когда, по задумке создателей CELL:29, стоит обратить внимание на первые возрастные изменения кожи.</p>
          <p>В коллекции можно выбрать средства под конкретную задачу — от увлажнения до ухода за кожей с пигментацией или мелкими морщинами.</p>
        </div>
      </section>

      <section id="catalog" className={s.soft}>
        <div className={s.wrap}>
          <h2>Каталог CELL:29</h2>
          <p className={s.sub}>Нажмите на средство, чтобы посмотреть описание, ключевые компоненты и подходящий набор.</p>
          <BrandCatalog items={items} />
        </div>
      </section>

      {protocols.length > 0 && (
        <section id="protocols" className={s.wrap}>
          <h2>{protocols.length} {plural(protocols.length, 'протокол', 'протокола', 'протоколов')} ухода</h2>
          <p className={s.sub}>Выберите набор по задаче. В карточке каждого набора можно посмотреть, какие средства в него входят.</p>
          <div className={s.four}>
            {protocols.map(({ title, summary, photo, href, offer, included }) => (
              <Link key={href} href={href} className={s.protocol} prefetch={false}>
                <Image src={`/img/cell29/${photo}.jpg`} alt="" width={900} height={900} />
                <div>
                  <h3>{title}</h3>
                  <p>{summary}</p>
                  <small>{included.length} {plural(included.length, 'средство', 'средства', 'средств')}</small>
                  <strong><ProductPrice offer={offer} /><span aria-hidden="true">↗</span></strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="who" className={s.soft}>
        <div className={s.wrap}>
          <h2>Для всей семьи</h2>
          <div className={s.three}>
            {audience.map(([title, text]) => <div key={title}><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className={s.blue} id="delivery">
        <div className={s.wrap}>
          <h2>Доставка по Казахстану и миру</h2>
          <p className={s.sub}>Напишите нам, в какой город нужно отправить заказ. Мы уточним стоимость и сроки доставки.</p>
        </div>
      </section>
    </main>
  )
}
