'use client'

import { useEffect, useId, useRef, useState } from 'react'

const privacy = { title: 'Политика конфиденциальности', src: '/documents/privacy-policy.txt' }

const documents = [
    { title: 'Публичная оферта', src: '/documents/public-offer.txt' },
    privacy,
]

type StoreDocument = (typeof documents)[number]

export function StoreDocuments() {
    const [selected, setSelected] = useState<StoreDocument | null>(null)
    const [documentText, setDocumentText] = useState('')
    const dialogRef = useRef<HTMLDialogElement>(null)
    const titleId = useId()
    const privacyButton = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        function openPolicy() {
            if (window.location.hash === '#privacy') privacyButton.current?.click()
        }
        openPolicy()
        window.addEventListener('hashchange', openPolicy)
        return () => window.removeEventListener('hashchange', openPolicy)
    }, [])

    useEffect(() => {
        const dialog = dialogRef.current
        if (!selected || !dialog) return

        if (!dialog.open) dialog.showModal()

        const controller = new AbortController()
        const { signal } = controller

        async function loadDocument(src: string) {
            setDocumentText('Загрузка…')

            try {
                const response = await fetch(src, { signal })
                if (!response.ok) throw new Error(`HTTP ${response.status}`)

                const text = await response.text()
                if (!signal.aborted) setDocumentText(text)
            } catch {
                if (!signal.aborted) {
                    setDocumentText('Не удалось загрузить документ. Закройте окно и попробуйте ещё раз.')
                }
            }
        }

        void loadDocument(selected.src)
        return () => controller.abort()
    }, [selected])

    return (
        <section className="about-documents" aria-label="Документы магазина">
            <ul className="about-document-list flex flex-col">
                {documents.map((doc) => (
                    <li key={doc.title}>
                        <button
                            type="button"
                            ref={doc === privacy ? privacyButton : undefined}
                            className="about-link"
                            aria-haspopup="dialog"
                            onClick={() => setSelected(doc)}
                        >
                            {doc.title}
                        </button>
                    </li>
                ))}
            </ul>

            <dialog
                ref={dialogRef}
                className="store-document-dialog"
                aria-labelledby={titleId}
                onClose={() => {
                    setSelected(null)
                    setDocumentText('')
                    if (window.location.hash === '#privacy') {
                        window.history.replaceState(null, '', window.location.pathname + window.location.search)
                        privacyButton.current?.focus()
                    }
                }}
                onClick={(event) => {
                    if (event.target === event.currentTarget) dialogRef.current?.close()
                }}
            >
                {selected && (
                    <div className="store-document-panel">
                        <div className="store-document-heading">
                            <h2 id={titleId}>{selected.title}</h2>
                            <button
                                type="button"
                                className="store-document-close"
                                aria-label="Закрыть документ"
                                onClick={() => dialogRef.current?.close()}
                            >
                                ×
                            </button>
                        </div>

                        <div className="store-document-text" tabIndex={0}>
                            {documentText
                                .replace(/\r\n?/g, '\n')
                                .trim()
                                .split(/\n[ \t]*\n+|\n(?=\d+\.)/)
                                .filter(Boolean)
                                .map((block, index) => {
                                    const text = block.trim()

                                    if (/^\d+\.\s/.test(text)) {
                                        return <h3 key={index}>{text}</h3>
                                    }

                                    return <p key={index}>{text}</p>
                                })}
                        </div>
                    </div>
                )}
            </dialog>
        </section>
    )
}