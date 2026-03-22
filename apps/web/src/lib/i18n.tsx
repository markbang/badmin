import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { PermissionDefinition, RoleDetail } from '@repo/contracts'
import { enUSMessages } from '@/lib/i18n/messages/en-US'
import { zhCNMessages } from '@/lib/i18n/messages/zh-CN'

export const LOCALE_STORAGE_KEY = 'badmin.locale'
export const supportedLocales = ['zh-CN', 'en-US'] as const
export type AppLocale = (typeof supportedLocales)[number]

type MessageParams = Record<string, number | string>
type MessageKey = keyof typeof zhCNMessages

const localeMessages = {
  'en-US': enUSMessages,
  'zh-CN': zhCNMessages,
} as const

const permissionMessageKeys: Partial<Record<string, MessageKey>> = {
  'dashboard:view': 'permission.dashboard:view',
  'roles:read': 'permission.roles:read',
  'roles:write': 'permission.roles:write',
  'settings:write': 'permission.settings:write',
  'users:read': 'permission.users:read',
  'users:write': 'permission.users:write',
}

const systemRoleNameKeys: Partial<Record<string, MessageKey>> = {
  admin: 'systemRole.admin.name',
  auditor: 'systemRole.auditor.name',
  operator: 'systemRole.operator.name',
  'super-admin': 'systemRole.super-admin.name',
}

const systemRoleDescriptionKeys: Partial<Record<string, MessageKey>> = {
  admin: 'systemRole.admin.description',
  auditor: 'systemRole.auditor.description',
  operator: 'systemRole.operator.description',
  'super-admin': 'systemRole.super-admin.description',
}

function applyLocale(locale: AppLocale) {
  document.documentElement.lang = locale
  document.documentElement.setAttribute('data-locale', locale)
}

function formatMessage(template: string, params?: MessageParams) {
  if (!params) {
    return template
  }

  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(params[key] ?? ''),
  )
}

function normalizeLocale(value: string | null | undefined): AppLocale {
  if (!value) {
    return 'zh-CN'
  }

  const normalized = value.toLowerCase()

  if (normalized.startsWith('en')) {
    return 'en-US'
  }

  return 'zh-CN'
}

export function getPreferredLocale() {
  if (typeof window === 'undefined') {
    return 'zh-CN'
  }

  const storedLocale = localStorage.getItem(LOCALE_STORAGE_KEY)

  if (storedLocale) {
    return normalizeLocale(storedLocale)
  }

  return normalizeLocale(navigator.languages[0] ?? navigator.language)
}

export const LOCALE_SCRIPT = `(function(){const key='${LOCALE_STORAGE_KEY}';const stored=localStorage.getItem(key);const browser=(navigator.languages&&navigator.languages[0])||navigator.language||'zh-CN';const locale=/^en/i.test(stored||browser)?'en-US':'zh-CN';document.documentElement.lang=locale;document.documentElement.setAttribute('data-locale',locale)})();`

interface I18nContextValue {
  locale: AppLocale
  setLocale: (locale: AppLocale) => void
  t: (key: MessageKey, params?: MessageParams) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function translate(
  locale: AppLocale,
  key: MessageKey,
  params?: MessageParams,
) {
  return formatMessage(localeMessages[locale][key], params)
}

export function formatPermissionLabel(
  locale: AppLocale,
  permission: PermissionDefinition,
) {
  const messageKey = permissionMessageKeys[permission.key]

  if (!messageKey) {
    return permission.label
  }

  return translate(locale, messageKey)
}

export function formatRoleName(
  locale: AppLocale,
  role: Pick<RoleDetail, 'isSystem' | 'name' | 'slug'>,
) {
  if (!role.isSystem) {
    return role.name
  }

  const messageKey = systemRoleNameKeys[role.slug]
  return messageKey ? translate(locale, messageKey) : role.name
}

export function formatRoleReferenceName(
  locale: AppLocale,
  role: Pick<RoleDetail, 'name' | 'slug'>,
) {
  const messageKey = systemRoleNameKeys[role.slug]
  return messageKey ? translate(locale, messageKey) : role.name
}

export function formatRoleDescription(
  locale: AppLocale,
  role: Pick<RoleDetail, 'description' | 'isSystem' | 'slug'>,
) {
  if (!role.isSystem) {
    return role.description
  }

  const messageKey = systemRoleDescriptionKeys[role.slug]
  return messageKey ? translate(locale, messageKey) : role.description
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<AppLocale>('zh-CN')

  useEffect(() => {
    const nextLocale = getPreferredLocale()
    setLocale(nextLocale)
    applyLocale(nextLocale)
  }, [])

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale: (nextLocale) => {
        localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale)
        setLocale(nextLocale)
        applyLocale(nextLocale)
      },
      t: (key, params) => translate(locale, key, params),
    }),
    [locale],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)

  if (!value) {
    throw new Error('useI18n must be used within I18nProvider')
  }

  return value
}
