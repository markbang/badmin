import { HTTPException } from 'hono/http-exception'

export const supportedLocales = ['zh-CN', 'en-US'] as const
export type AppLocale = (typeof supportedLocales)[number]
type LocalizedStatusCode = 400 | 401 | 403 | 404 | 409 | 500

type MessageParams = Record<string, number | string>

const messages = {
  'en-US': {
    'auth.accountDisabled': 'This account has been disabled',
    'auth.invalidCredentials': 'Invalid email or password',
    'auth.loginRequired': 'Please sign in first',
    'auth.passwordRefreshFailed': 'Unable to refresh the session after changing the password',
    'auth.sessionCreateFailed': 'Unable to create the sign-in session',
    'auth.sessionExpired': 'The sign-in session has expired',
    'auth.wrongCurrentPassword': 'The current password is incorrect',
    'common.internalError': 'Internal server error',
    'common.notFound': 'Endpoint not found',
    'common.permissionDenied': 'Permission denied',
    'dashboard.activeUsersLabel': 'Active accounts',
    'dashboard.activeUsersTrend': 'Can sign in',
    'dashboard.totalRolesLabel': 'Roles',
    'dashboard.totalRolesTrend': 'RBAC enabled',
    'dashboard.totalUsersLabel': 'Total users',
    'dashboard.totalUsersTrend': 'Template baseline',
    'request.invalidJson': 'Request body must be valid JSON',
    'request.invalidPayload': 'Invalid request payload',
    'request.invalidQuery': 'Invalid query parameters',
    'roles.cannotDeleteSystem': 'System roles cannot be deleted',
    'roles.hasMembers': 'This role still has assigned members and cannot be deleted',
    'roles.invalidSlugChange': 'System roles cannot change their slug',
    'roles.notFound': 'Role not found',
    'roles.slugExists': 'Role slug already exists',
    'users.cannotRemoveSelf': 'You cannot delete or disable your own account',
    'users.emailExists': 'Email already exists',
    'users.invalidRoleIds': 'One or more role IDs are invalid',
    'users.missingUsers': 'One or more users do not exist',
    'users.notFound': 'User not found',
    'validation.invalid': 'Invalid parameters',
  },
  'zh-CN': {
    'auth.accountDisabled': '当前账号已被禁用',
    'auth.invalidCredentials': '邮箱或密码错误',
    'auth.loginRequired': '请先登录',
    'auth.passwordRefreshFailed': '更新密码后无法刷新登录状态',
    'auth.sessionCreateFailed': '登录会话创建失败',
    'auth.sessionExpired': '登录状态已失效',
    'auth.wrongCurrentPassword': '当前密码错误',
    'common.internalError': '服务器内部错误',
    'common.notFound': '接口不存在',
    'common.permissionDenied': '权限不足',
    'dashboard.activeUsersLabel': '活跃账号',
    'dashboard.activeUsersTrend': '可登录用户',
    'dashboard.totalRolesLabel': '角色数量',
    'dashboard.totalRolesTrend': 'RBAC 已启用',
    'dashboard.totalUsersLabel': '总用户数',
    'dashboard.totalUsersTrend': '模板基线',
    'request.invalidJson': '请求体必须是合法的 JSON',
    'request.invalidPayload': '请求参数不合法',
    'request.invalidQuery': '查询参数不合法',
    'roles.cannotDeleteSystem': '系统角色不允许删除',
    'roles.hasMembers': '仍有成员绑定当前角色，无法删除',
    'roles.invalidSlugChange': '系统角色不允许修改标识',
    'roles.notFound': '角色不存在',
    'roles.slugExists': '角色标识已存在',
    'users.cannotRemoveSelf': '不能删除或禁用自己的账号',
    'users.emailExists': '邮箱已存在',
    'users.invalidRoleIds': '存在无效的角色 ID',
    'users.missingUsers': '存在不存在的用户',
    'users.notFound': '用户不存在',
    'validation.invalid': '参数不合法',
  },
} as const

export type MessageKey = keyof (typeof messages)['zh-CN']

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

  return value.toLowerCase().startsWith('en') ? 'en-US' : 'zh-CN'
}

export function resolveRequestLocale(request: Request) {
  const localeHeader = request.headers.get('X-Locale')

  if (localeHeader) {
    return normalizeLocale(localeHeader)
  }

  return normalizeLocale(request.headers.get('Accept-Language'))
}

export function translate(
  locale: AppLocale,
  key: MessageKey,
  params?: MessageParams,
) {
  return formatMessage(messages[locale][key], params)
}

export class LocalizedHTTPException extends HTTPException {
  constructor(
    status: LocalizedStatusCode,
    public readonly messageKey: MessageKey,
    public readonly params?: MessageParams,
  ) {
    super(status)
  }
}
