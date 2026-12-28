import { useTranslation } from 'react-i18next'
import { LanguageSelect } from './language-select'

const REPOSITORIES = [
  { label: 'footer.siteRepository', url: 'https://github.com/jamtasticgd/jamtastic' },
  { label: 'footer.apiRepository', url: 'https://github.com/jamtasticgd/jamtastic-api' },
] as const

export function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-6 text-center text-sm text-ink/70">
        <p>{t('footer.openSource')}</p>
        <ul className="flex gap-4">
          {REPOSITORIES.map(({ label, url }) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-secondary hover:underline"
              >
                {t(label)}
              </a>
            </li>
          ))}
        </ul>
        <LanguageSelect />
      </div>
    </footer>
  )
}
