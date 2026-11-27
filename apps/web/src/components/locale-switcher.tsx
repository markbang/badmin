import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@repo/ui/components/select'
import { useI18n, supportedLocales } from '@/lib/i18n'

export function LocaleSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n()
  const items = supportedLocales.map((value) => ({
    value,
    label: t(`language.${value}`),
  }))

  return (
    <Select
      items={items}
      value={locale}
      onValueChange={(value) => (value ? setLocale(value) : null)}
    >
      <SelectTrigger aria-label={t('language.label')} className={className} />
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
