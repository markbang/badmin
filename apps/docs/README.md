# badmin docs

`apps/docs` 现在是基于 Fumadocs 的正式文档站点应用。

## 启动

```bash
bun --cwd apps/docs run dev
```

默认地址：

- 文档站：`http://localhost:3001`
- 文档首页：`http://localhost:3001/docs`

## 内容来源

文档内容源位于根目录 [`/docs`](../../docs/index.md)。

主要入口：

- [文档总览](../../docs/index.md)
- [快速开始](../../docs/getting-started.md)
- [架构总览](../../docs/architecture.md)
- [鉴权与 RBAC](../../docs/auth-rbac.md)
- [定制与扩展](../../docs/customization.md)
- [开发与发布](../../docs/development.md)
