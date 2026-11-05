import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'

// Keys only for now — English is the single source locale. Adding a
// language is a future evolution stage (CLAUDE.md: "i18n ... multiple
// languages" is explicitly out of v1 scope); this just makes every string
// swappable without touching component code when that stage happens.
void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
})

export default i18n
