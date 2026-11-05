import { useTranslation } from 'react-i18next'

export interface TodayHeaderProps {
  date: Date
  itemCount: number
}

export function TodayHeader({ date, itemCount }: TodayHeaderProps) {
  const { t } = useTranslation()
  const heading = date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <header>
      <h1 className="text-h1 tracking-h1 font-semibold m-0">{heading}</h1>
      <div className="font-mono text-caption text-text-muted mt-1">
        {t('today.itemCount', { count: itemCount })}
      </div>
    </header>
  )
}
