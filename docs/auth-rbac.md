---
title: 鉴权与 RBAC
description: 查看 badmin 的 Session、权限点、系统角色、接口保护与前端路由守卫设计。
---

## 鉴权模型

模板默认采用基于 Cookie Session 的后台鉴权：

- 登录后服务端写入 HttpOnly Session Cookie。
- 前端不自行保存 token。
- 每次请求依赖 Cookie 自动续用会话。
- 会话用户结构中包含 `roles` 与 `permissions` 快照。

## 后端接口

### 鉴权相关

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/auth/login` | 登录并写入 Session Cookie |
| `POST` | `/auth/logout` | 清除当前 Session Cookie |
| `GET` | `/auth/session` | 返回当前登录用户 |
| `POST` | `/auth/change-password` | 修改密码并刷新当前会话 |

### 仪表盘

| 方法 | 路径 | 权限 |
| --- | --- | --- |
| `GET` | `/dashboard/summary` | `dashboard:view` |

### 用户管理

| 方法 | 路径 | 权限 |
| --- | --- | --- |
| `GET` | `/users` | `users:read` |
| `POST` | `/users` | `users:write` |
| `POST` | `/users/batch` | `users:write` |
| `PATCH` | `/users/:userId` | `users:write` |
| `POST` | `/users/:userId/password` | `users:write` |
| `POST` | `/users/:userId/revoke-sessions` | `users:write` |
| `DELETE` | `/users/:userId` | `users:write` |

### 角色管理

| 方法 | 路径 | 权限 |
| --- | --- | --- |
| `GET` | `/roles` | `roles:read` |
| `POST` | `/roles` | `roles:write` |
| `PATCH` | `/roles/:roleId` | `roles:write` |
| `DELETE` | `/roles/:roleId` | `roles:write` |

## 权限点

当前内置权限点如下：

- `dashboard:view`
- `users:read`
- `users:write`
- `roles:read`
- `roles:write`
- `settings:write`

新增权限建议按这个顺序：

1. 在 `packages/contracts/src/permissions.ts` 增加权限定义。
2. 在 `apps/server/src/lib/roles.ts` 决定哪些系统角色默认拥有它。
3. 在前端 i18n 里的权限翻译词典补名称。
4. 在后端路由中使用 `requirePermission(...)`。
5. 在前端路由或页面中使用 `AuthGuard`。

## 默认系统角色

模板自带四个系统角色蓝图：

- `super-admin`：拥有全部权限。
- `admin`：管理用户与角色。
- `operator`：看仪表盘并维护用户。
- `auditor`：只读查看用户与角色。

系统角色特性：

- 种子脚本会自动创建或更新。
- 角色标识不可任意修改。
- 系统角色不可直接删除。
- 有成员绑定的普通角色也不能直接删除。

## 前端保护方式

前端保护分为两层：

### 会话保护

- 未登录用户访问后台页面时会被重定向到 `/login`。

### 权限保护

- 页面组件通过 `AuthGuard permission="..."` 声明权限要求。
- 侧边栏导航只展示当前用户可访问的菜单。
- 无权限时会显示明确的拒绝提示，而不是静默隐藏错误状态。

## 会话失效策略

以下操作会让旧会话失效：

- 用户修改自己的密码
- 管理员重置目标用户密码并选择撤销会话
- 管理员手动执行撤销会话

这样能保证：

- 密码变更后旧浏览器不会继续有效。
- 管理员可以强制使异常登录设备退出。

## 国际化错误

鉴权和权限错误支持中英文：

- 前端请求默认会附带 `X-Locale`
- 后端根据请求头返回本地化错误消息
- 常见消息包括未登录、权限不足、参数校验失败和资源不存在
