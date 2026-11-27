<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/badmin-horizontal-white.svg">
    <img src="assets/brand/badmin-horizontal.svg" alt="badmin" height="48">
  </picture>
</h1>

[English](./README.md) | 简体中文

`badmin` 是一个前后端分离的管理后台模板。它的目标不是演示概念，而是提供一套可以持续演进的后台基座：登录、会话、RBAC、用户与角色管理开箱即用。

- **前端**：TanStack Start、React 19、ui-sdk、UnoCSS
- **后端**：Bun、Hono、Drizzle ORM、SQLite（`bun:sqlite`）、Zod
- **内置能力**：登录鉴权、Session Cookie、RBAC、用户与角色管理、多主题、`zh-CN` / `en-US` 国际化、文档站

## 使用模板

在 GitHub 页面点击 **Use this template**，或使用 `gh` CLI：

```bash
gh repo create my-admin --template markbang/badmin --private --clone
```

然后改成你自己的项目：

- 把 `badmin` 替换为你的项目名，它出现在 Session Cookie 名、本地存储键、SQLite 文件名和页面标题中。
- 替换 `assets/brand`、`packages/ui/src/components/logo.tsx` 和 `apps/web/public` 中的标志。
- 在 `apps/server/.env` 中设置新的 `SESSION_SECRET` 和你自己的初始管理员账号。
- 更新 [`LICENSE`](./LICENSE) 中的版权人。

## 特性

- **布局**：桌面端固定侧边栏，移动端抽屉导航，顶部 Header 与面包屑
- **鉴权**：登录、登出、会话读取、修改密码、会话失效、权限校验全部打通
- **RBAC**：权限点、角色、用户关系可直接扩展
- **用户生命周期**：重置密码、强制下线、启停账号、批量操作、删除用户
- **列表**：搜索、筛选、分页、行级操作、批量操作
- **主题**：`light`、`dark`、`system`，以及品牌色盘切换
- **国际化**：内置 `zh-CN` / `en-US`，可在设置页切换。前端请求自动携带 `X-Locale`，服务端按语言返回错误消息
- **可被 Agent 操作**：基于 ui-sdk 的组件可通过 WebMCP 被 Agent 读取和操作，删除用户等危险操作仍需人在页面中确认
- **文档站**：`apps/docs` 中的 Fumadocs 应用，内容来自根目录 `docs`
- **默认 SQLite**：本地开发无需额外数据库服务

## 项目结构

```text
.
├── apps
│   ├── docs      # Fumadocs 文档站
│   ├── server    # Hono API、Drizzle、SQLite、seed
│   └── web       # TanStack Start 管理后台
├── assets
│   └── brand     # 标志与品牌资源
├── docs          # 文档内容（Markdown/MDX）
├── packages
│   ├── contracts # 前后端共享的 Zod schema 与类型
│   └── ui        # 基于 ui-sdk 的共享组件与全局样式
└── .github
    └── workflows # CI 与 Release
```

## 快速开始

需要 Bun `>= 1.4.5` 和 Node.js `>= 22.13`。

```bash
# 1. 安装依赖
bun install

# 2. 创建环境变量文件
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env

# 3. 初始化数据库
bun run db:migrate
bun run db:seed

# 4. 启动全部应用
bun run dev
```

| 应用   | 地址                    |
| ------ | ----------------------- |
| 前端   | `http://localhost:3000` |
| 后端   | `http://localhost:4000` |
| 文档站 | `http://localhost:3001` |

默认管理员账号：

- 邮箱：`admin@badmin.dev`
- 密码：`ChangeMe123!`

## 常用命令

```bash
# 开发
bun run dev

# 代码质量（提交前全部执行，CI 执行相同检查）
bun run lint
bun run check
bun run test
bun run build

# 数据库
bun run db:generate
bun run db:migrate
bun run db:seed
bun run db:studio
```

## 环境变量

### `apps/server/.env`

```bash
DB_FILE_NAME=./data/badmin.sqlite
PORT=4000
WEB_ORIGIN=http://localhost:3000
SESSION_SECRET=replace-with-a-long-random-string-at-least-32-chars
SESSION_DOMAIN=
SESSION_SAME_SITE=lax
SESSION_SECURE=false
SEED_ADMIN_EMAIL=admin@badmin.dev
SEED_ADMIN_PASSWORD=ChangeMe123!
```

- `SESSION_DOMAIN`：跨子域部署时显式指定 Cookie 域
- `SESSION_SAME_SITE`：可选 `lax`、`strict`、`none`
- `SESSION_SECURE`：显式覆盖 Cookie 的 `Secure` 标记

### `apps/web/.env`

```bash
VITE_API_BASE_URL=http://localhost:4000
```

也可以写成 `/api`：开发时由 Vite 代理到 `http://localhost:4000`，前端与接口同源，任意主机名都能访问。

## 数据库

- 默认使用 SQLite，文件位于 `apps/server/data/badmin.sqlite`
- 迁移文件位于 `apps/server/drizzle`

## 国际化

- 内置 `zh-CN` 和 `en-US`
- 服务端首屏以中文渲染，hydration 后根据本地设置或浏览器语言切换
- 在设置页切换语言，结果保存在本地存储中

## CI 与 Release

仓库内置两个 GitHub Actions 工作流：

- **CI**：在推送到 `main` 和提交 Pull Request 时执行 `lint`、`check`、`test`、`build`
- **Release**：推送 `v*` 标签时调用 `changelogithub` 自动创建 GitHub Release

```bash
git tag v0.1.0
git push origin v0.1.0
```

## 文档

文档仅提供英文版。

- [文档总览](./docs/index.md)
- [快速开始](./docs/getting-started.md)
- [架构总览](./docs/architecture.md)
- [鉴权与 RBAC](./docs/auth-rbac.md)
- [定制与扩展](./docs/customization.md)
- [开发与发布](./docs/development.md)

## 协议

[MIT](./LICENSE)
