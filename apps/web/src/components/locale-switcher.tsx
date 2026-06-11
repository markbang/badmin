import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { useI18n, supportedLocales } from '@/lib/i18n'

export function LocaleSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n()

  return (
    <Select
      value={locale}
      onValueChange={(value) => setLocale(value as typeof locale)}
    >
      <SelectTrigger aria-label={t('language.label')} className={className}>
        <SelectValue placeholder={t('language.label')} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {supportedLocales.map((value) => (
            <SelectItem key={value} value={value}>
              {t(`language.${value}`)}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
