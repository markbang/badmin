export const PERMISSION_CATALOG = [
  {
    key: 'dashboard:view',
    label: '查看仪表盘',
    group: 'dashboard',
  },
  {
    key: 'users:read',
    label: '查看用户',
    group: 'users',
  },
  {
    key: 'users:write',
    label: '编辑用户',
    group: 'users',
  },
  {
    key: 'roles:read',
    label: '查看角色',
    group: 'roles',
  },
  {
    key: 'roles:write',
    label: '编辑角色',
    group: 'roles',
  },
  {
    key: 'settings:write',
    label: '修改设置',
    group: 'settings',
  },
] as const

export const PERMISSIONS = PERMISSION_CATALOG.map((item) => item.key)

export type PermissionCatalogItem = (typeof PERMISSION_CATALOG)[number]
export type PermissionKey = (typeof PERMISSIONS)[number]
