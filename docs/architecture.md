---
title: 架构总览
description: 了解 badmin 的 Monorepo 结构、前后端分层、共享契约与主题国际化设计。
---

## Monorepo 结构

```text
.
├── apps
│   ├── docs     # Fumadocs 文档站
│   ├── server   # Hono API、Drizzle、SQLite、seed
│   └── web      # TanStack Start 管理后台
├── docs         # 文档内容源（Fumadocs MD/MDX）
└── packages
    ├── contracts # 前后端共享 Zod schema / 类型契约
    └── ui        # 基于 ui-sdk 的组件、样式和字体资源
```

## 前端分层

`apps/web` 按职责拆分为：

- `src/routes`：TanStack Start 文件路由。
- `src/features`：按业务模块组织页面逻辑。
- `src/components`：后台壳、导航、通用交互组件。
- `src/lib`：API 客户端、鉴权上下文、主题、i18n、格式化工具。

典型访问链路：

1. 路由进入页面。
2. `AuthGuard` 校验当前会话和权限。
3. 业务组件通过 `api.ts` 请求后端。
4. 请求自动携带 Cookie 与 `X-Locale`。
5. 响应经过共享类型契约消费并渲染到 UI。

## 后端分层

`apps/server` 采用轻量分层：

- `routes`：HTTP 路由与输入解析。
- `middleware`：Session 与权限中间件。
- `modules`：鉴权、用户、角色、仪表盘等业务服务。
- `repositories`：面向 Drizzle 的数据访问实现。
- `db`：数据库连接、Schema、种子与迁移配置。
- `lib`：密码处理、i18n、请求解析、系统角色蓝图。

依赖方向保持单向：

- `routes -> modules -> repositories -> db`

## 共享契约

`packages/contracts` 定义前后端共用的 Zod schema 与 TypeScript 类型：

- `auth.ts`：登录、改密、Session 用户结构。
- `admin.ts`：用户、角色、分页、仪表盘响应结构。
- `permissions.ts`：权限点清单。

这样做的作用：

- 前端和后端对请求与响应结构使用同一份定义。
- 路由输入可以直接校验。
- 后台页面可以直接消费稳定的类型。

## 数据模型

当前模板以 SQLite 为默认数据库，核心表为：

- `users`：后台账号。
- `roles`：角色定义。
- `permissions`：权限点字典。
- `user_roles`：用户与角色的多对多关系。
- `role_permissions`：角色与权限的多对多关系。

这是标准 RBAC 结构：

- 用户不直接持有权限。
- 用户通过角色间接获得权限。
- Session 中会缓存角色和权限快照，减少每次渲染时的前端推导成本。

## 鉴权与会话

- 登录成功后，服务端写入 Session Cookie。
- 每次请求通过 `requireSession` 解析当前用户。
- 需要权限的接口再通过 `requirePermission` 二次保护。
- 修改密码或手动撤销会话时，会通过 `sessionVersion` 失效旧会话。

## 主题系统

视觉层分成三部分：

- 颜色模式：`light` / `dark` / `system`
- 品牌色盘：当前内置多套 palette
- UI 组件：基于 ui-sdk，样式由 `@repo/ui` 和 UnoCSS 驱动
- Agent：`apps/web/src/lib/agent.ts` 创建 ui-sdk agent bridge 并通过 WebMCP 注册；带 `data-agent-confirm` 的操作（如删除用户）需要人在页面中确认

字体已改为本地静态依赖，不再依赖构建期外网请求。

## 国际化

当前默认支持：

- `zh-CN`
- `en-US`

设计原则：

- 前端文案走消息词典。
- API 请求透传 `X-Locale`。
- 后端异常消息按语言返回。
- 系统角色名、权限 label 在前端映射翻译，不强依赖数据库种子语言。
