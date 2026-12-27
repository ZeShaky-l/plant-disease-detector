import { createContext, useContext, useEffect, useState } from 'react'
import { messages } from '../i18n/messages'

const LanguageContext = createContext(null)

function initialLanguage() {
  try {
    return localStorage.getItem('plantcare.language') === 'hi' ? 'hi' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage)
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN'

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem('plantcare.language', language)
    } catch {
      // The current view still supports changing languages.
    }
  }, [language])

  const t = (key, values = {}) => (messages[language][key] ?? messages.en[key] ?? key)
    .replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '')
  const date = (value, options = { dateStyle: 'medium' }) => new Intl.DateTimeFormat(locale, options).format(new Date(value))
  const score = (value) => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 }).format(value / 100)

  return <LanguageContext.Provider value={{ t, language, setLanguage, date, score }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  return useContext(LanguageContext)
}
