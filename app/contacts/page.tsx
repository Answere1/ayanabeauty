import { MapPin, Phone, Truck } from 'lucide-react'
import { formatPrice } from '@/lib/catalog'
import { pageMetadata } from '@/lib/seo'
import './contacts.css'

const store = {
  address: 'г. Астана, Туран 55/4',
  hours: 'Ежедневно с 11:00 до 20:00',
  phone: '+7 (700) 509-61-69',
  email: 'info@ayana.kz',
  instagram: 'ayanabeauty_kz',
  freeDeliveryFrom: 200_000,
  pickup: 'Самовывоз из бутика в день заказа.',
}

const phone = store.phone.replace(/\D/g, '')
const whatsapp = `https://wa.me/${phone}?text=${encodeURIComponent('Здравствуйте! Хочу проконсультироваться по товарам AYANA Beauty.')}`
const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address + ', Казахстан')}`

export const metadata = pageMetadata(
  '/contacts',
  'Контакты и адрес бутика AYANA Beauty в Астане',
  `Бутик AYANA Beauty — ${store.address}. ${store.hours}. Телефон и WhatsApp ${store.phone}. Самовывоз и доставка по Казахстану.`,
)

export default function ContactsPage() {
  return (
    <main className="contacts-page" id="top">
      <header className="contacts-intro">
        <div>
          <p className="contacts-eyebrow">Бутик в Астане</p>
          <h1>Контакты и адрес магазина</h1>
          <p className="contacts-lead">
            Индивидуальный подбор уходовых протоколов, консультация по составам и самовывоз онлайн-заказов.
          </p>
        </div>
        <a id="appointment" className="contacts-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer">
          Написать в WhatsApp
        </a>
      </header>

      <div className="contacts-grid" id="contacts">
        <section className="contacts-card">
          <h2><MapPin size={16} aria-hidden="true" /> Адрес магазина</h2>
          <a className="contacts-value" href={mapUrl} target="_blank" rel="noopener noreferrer"
            aria-label={`${store.address} — открыть в Google Картах`}>
            {store.address}
          </a>
          <div className="contacts-hours">
            <h3>Режим работы</h3>
            <p>{store.hours}</p>
          </div>
        </section>

        <section className="contacts-card">
          <h2><Phone size={16} aria-hidden="true" /> Прямая связь</h2>
          <a className="contacts-value" href={`tel:+${phone}`}>{store.phone}</a>
          <p className="contacts-note">Звонки и WhatsApp в часы работы бутика</p>
          <dl className="contacts-links">
            <div>
              <dt>Почта</dt>
              <dd><a href={`mailto:${store.email}`}>{store.email}</a></dd>
            </div>
            <div>
              <dt>Instagram</dt>
              <dd>
                <a href={`https://www.instagram.com/${store.instagram}/`} target="_blank" rel="noopener noreferrer">
                  @{store.instagram}
                </a>
              </dd>
            </div>
          </dl>
        </section>

        <section className="contacts-card contacts-delivery">
          <h2><Truck size={17} aria-hidden="true" /> Доставка и самовывоз</h2>
          <p>Доставка по всему Казахстану</p>
          <p className="contacts-note">
            Бесплатная доставка от <span>{formatPrice(store.freeDeliveryFrom)}</span>. {store.pickup}
          </p>
        </section>
      </div>
    </main>
  )
}
