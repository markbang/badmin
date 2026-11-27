---
title: 开发与发布
description: 日常开发、测试矩阵、CI、Release 和文档维护约定。
---

## 日常开发流程

```bash
bun install
bun run db:migrate
bun run db:seed
bun run dev
```

推荐在提交前至少执行：

```bash
bun run lint
bun run check
bun run test
bun run build
```

## 测试矩阵

测试统一使用 `bun test`（`apps/web` 通过 happy-dom 提供 DOM 环境）：

- `apps/server`：服务层与路由测试
- `apps/web`：前端工具层测试

服务端测试包含：

- 鉴权服务
- 用户服务
- 角色服务
- 鉴权路由
- 用户路由

## CI

仓库内置 GitHub Actions `CI` 工作流，触发条件：

- 推送到 `main`
- 发起 `pull_request`

执行步骤：

1. `bun install --frozen-lockfile`
2. `bun run lint`
3. `bun run check`
4. `bun run test`
5. `bun run build`

这意味着：

- `package.json` 和 `bun.lock` 必须保持一致。
- 构建步骤不能依赖不稳定的在线资源。

## Release

仓库内置 `Release` 工作流：

- 推送 `v*` 标签时触发
- 使用 `changelogithub` 生成 GitHub Release

示例：

```bash
git tag v0.1.0
git push origin v0.1.0
```

## 提交与协作建议

- 优先提交小而完整的变更。
- 改动接口时先改共享契约，再改前后端实现。
- 改动权限和角色时，同步补测试与文档。
- 改动环境变量时，同步更新 `.env.example` 和 README。

## 文档维护原则

- 根 `README` 负责项目概览和首次启动。
- `docs/` 负责长期维护的工程说明。
- 文档描述必须以代码现状为准，不保留“将来要做”的陈旧承诺。
