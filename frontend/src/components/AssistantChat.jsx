import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, MessageCircle, Sprout } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { EmptyState } from './Common'

const suggestions = ['question1', 'question2', 'question3', 'question4']

// A future transport can use onSend to receive messages and pass replies via messages.
export default function AssistantChat({ messages, onSend }) {
  const { t } = useLanguage()
  const [draft, setDraft] = useState('')
  const input = useRef(null)
  const log = useRef(null)

  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight
  }, [messages])

  function submit(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    onSend(text)
    setDraft('')
    input.current.focus()
  }

  return <section className="card chat" aria-label={t('assistant')}>
    <div className="chat-header">
      <span className="icon-tile"><Sprout size={23} aria-hidden="true" /></span>
      <div><h2>{t('assistant')}</h2><p>{t('assistantUnavailable')}</p></div>
    </div>
    <div className="chat-log" ref={log} role="log" aria-label={t('assistant')}>
      {messages.length ? messages.map((message) =>
        <div className={'bubble ' + message.role} key={message.id}>
          <span>{t(message.role === 'user' ? 'you' : 'assistant')}</span><p>{message.text}</p>
        </div>)
        : <EmptyState Icon={MessageCircle} title="assistantEmpty" description="assistantBody" />}
    </div>
    {messages.length > 0 && <p className="chat-note" role="status">{t('noReply')}</p>}
    <div className="suggestions" aria-label={t('suggestions')}>
      {suggestions.map((key) => <button key={key} type="button" onClick={() => {
        setDraft(t(key))
        input.current.focus()
      }}>{t(key)} <ArrowUpRight size={14} aria-hidden="true" /></button>)}
    </div>
    <form onSubmit={submit} className="chat-form">
      <input ref={input} aria-label={t('yourQuestion')} placeholder={t('questionPlaceholder')}
        value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={500} />
      <button className="button primary" aria-label={t('previewSend')} title={t('previewSend')} disabled={!draft.trim()}><ArrowUp size={20} aria-hidden="true" /></button>
    </form>
  </section>
}
