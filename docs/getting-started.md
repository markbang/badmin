---
title: 快速开始
description: 本地启动 badmin、初始化数据库并排查常见启动问题。
---

## 环境要求

- Bun `>= 1.4.5`（`apps/server` 直接运行在 Bun 上）
- Node.js `>= 22.13`（Vite / Next.js 构建工具链使用）
- Linux、macOS、WSL 均可

## 安装依赖

```bash
bun install
```

## 初始化环境变量

```bash
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
```

### 服务端变量

`apps/server/.env`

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

关键项说明：

- `DB_FILE_NAME`：SQLite 文件路径。
- `WEB_ORIGIN`：允许携带 Cookie 的前端地址。
- `SESSION_SECRET`：必须替换成足够长的随机字符串。
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`：初始管理员账号。

### 前端变量

`apps/web/.env`

```bash
VITE_API_BASE_URL=http://localhost:4000
```

也可以写成 `/api`：开发时由 Vite 代理到 `http://localhost:4000`，前端与接口同源，任意主机名都能访问。

## 初始化数据库

```bash
bun run db:migrate
bun run db:seed
```

默认数据库文件位于 `apps/server/data/badmin.sqlite`。

## 启动开发环境

```bash
bun run dev
```

启动后：

- 前端：`http://localhost:3000`
- 后端：`http://localhost:4000`
- 文档站：`http://localhost:3001`

## 默认管理员账号

- 邮箱：`admin@badmin.dev`
- 密码：`ChangeMe123!`

## 常用命令

```bash
# 开发
bun run dev

# 校验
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

## 中英文与主题

- 默认支持 `zh-CN` 和 `en-US`
- 设置页可以切换语言、明暗模式和品牌色盘
- 前端请求会自动带 `X-Locale`
- 服务端会根据 `X-Locale` 返回本地化错误消息

## 常见启动问题

### `GET /auth/session` 返回 `500`

优先检查以下几项：

1. 是否已经执行 `bun run db:migrate` 和 `bun run db:seed`。
2. `apps/server/.env` 是否存在且 `SESSION_SECRET` 已填写。
3. `WEB_ORIGIN` 与前端实际访问地址是否一致。
4. `VITE_API_BASE_URL` 是否指向正确的后端地址。
5. `apps/server/data/badmin.sqlite` 是否可写。

### 登录后马上掉会话

- 检查 `SESSION_DOMAIN` 是否误填。
- 本地开发通常保持 `SESSION_SECURE=false`。
- 跨域调试时必须保证前端请求携带 Cookie，模板默认已在 API 客户端中处理。
