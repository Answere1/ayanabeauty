'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import s from './product.module.css'

type Props = { specs: ReactNode; description: string }

export function ProductTabs({ specs, description }: Props) {
  const id = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [mobile, setMobile] = useState(false)
  const tabs = [
    { label: 'Характеристики', content: specs },
    { label: 'Описание', content: <p>{description || 'Описание пока не добавлено.'}</p> },
  ]

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)')
    const update = () => setMobile(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return (
    <div className={s.details}>
      <div className={s.tabList} role="tablist" aria-label="Информация о товаре"
        aria-orientation={mobile ? 'horizontal' : 'vertical'}>
        {tabs.map(({ label }, i) => (
          <button key={label} type="button" role="tab" id={`${id}-tab-${i}`}
            ref={node => { buttons.current[i] = node }}
            aria-controls={`${id}-panel-${i}`} aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={event => {
              const prev = mobile ? 'ArrowLeft' : 'ArrowUp'
              const next = mobile ? 'ArrowRight' : 'ArrowDown'
              let target: number
              switch (event.key) {
                case prev: target = (i + tabs.length - 1) % tabs.length; break
                case next: target = (i + 1) % tabs.length; break
                case 'Home': target = 0; break
                case 'End': target = tabs.length - 1; break
                default: return
              }
              event.preventDefault()
              setActive(target)
              buttons.current[target]?.focus()
            }}>
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ label, content }, i) => (
        <div key={label} className={s.tabPanel} role="tabpanel" id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`} hidden={active !== i} tabIndex={0}>
          {content}
        </div>
      ))}
    </div>
  )
}
