import { PERMISSION_CATALOG } from '@repo/contracts'

export const DEFAULT_ROLE_BLUEPRINTS = [
  {
    name: '超级管理员',
    slug: 'super-admin',
    description: '拥有全部权限，负责系统初始化与安全管理。',
    isSystem: true,
    permissions: PERMISSION_CATALOG.map((item) => item.key),
  },
  {
    name: '管理员',
    slug: 'admin',
    description: '负责日常后台维护，可以管理用户与角色。',
    isSystem: true,
    permissions: [
      'dashboard:view',
      'users:read',
      'users:write',
      'roles:read',
      'roles:write',
    ],
  },
  {
    name: '运营',
    slug: 'operator',
    description: '查看运营数据，并维护用户资料。',
    isSystem: true,
    permissions: ['dashboard:view', 'users:read', 'users:write'],
  },
  {
    name: '审计员',
    slug: 'auditor',
    description: '只读查看用户与角色配置。',
    isSystem: true,
    permissions: ['dashboard:view', 'users:read', 'roles:read'],
  },
] as const
