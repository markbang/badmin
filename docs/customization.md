---
title: 定制与扩展
description: 扩展语言、权限、模块、主题和数据库接入时应修改的关键位置。
---

## 新增语言

当前语言入口在：

- `apps/web/src/lib/i18n.tsx`
- `apps/web/src/lib/i18n/messages/zh-CN.ts`
- `apps/web/src/lib/i18n/messages/en-US.ts`
- `apps/server/src/lib/i18n.ts`

新增语言时需要同步四处：

1. 前端消息词典。
2. 前端语言列表与持久化逻辑。
3. 后端错误翻译词典。
4. 设置页语言切换选项。

原则上不要只做前端翻译，不做后端错误翻译，否则界面语言和接口报错会割裂。

## 新增权限点

新增权限建议按这个顺序：

1. 在 `packages/contracts/src/permissions.ts` 增加权限定义。
2. 在 `apps/server/src/lib/roles.ts` 决定哪些系统角色默认拥有它。
3. 在前端消息词典中补权限名称翻译。
4. 在后端路由中使用 `requirePermission(...)`。
5. 在前端路由或页面中使用 `AuthGuard`。

## 新增后台模块

新增一个管理模块时，建议保持现有结构：

### 前端

- `src/routes/<module>.tsx`
- `src/features/<module>/...`
- `src/components` 中只放真正可复用的组件

### 后端

- `src/routes/<module>.ts`
- `src/modules/<module>/<module>.service.ts`
- `src/repositories/<module>-repository.ts`

### 共享类型

- 把输入输出 schema 放到 `packages/contracts`

这样能保证：

- 表单校验、接口类型和页面渲染使用同一份契约。
- 模块边界清晰，不会把路由和数据库逻辑混在一起。

## 调整主题和品牌色

主题相关落点：

- `apps/web/src/lib/theme.tsx`
- `apps/web/uno.config.ts`
- `packages/ui/src/styles/globals.css`

可以调整的部分：

- 明暗模式默认值
- palette 列表
- CSS 变量
- 字体与阴影

模板当前已经把字体改为本地静态依赖，构建不会再依赖外网字体服务。

## 修改默认角色或种子数据

种子逻辑在：

- `apps/server/src/db/seed.ts`
- `apps/server/src/lib/roles.ts`

如果你修改了系统角色蓝图：

- 重新执行 `bun run db:seed`
- 保持 `slug` 稳定，避免已有环境角色关系紊乱

## 替换数据库

当前模板默认是 SQLite，原因是本地启动成本低，适合作为后台模板起点。

如果你要切换到其他数据库：

1. 修改 Drizzle client 与配置。
2. 重建 schema 与迁移。
3. 检查 repository 中和方言相关的查询。
4. 重新验证 seed、测试和 CI。

建议先保持契约层和服务层不动，只替换数据库接入与迁移体系。

## 接入新的业务字段

以用户扩展字段为例，建议同步修改：

1. `apps/server/src/db/schema.ts`
2. Drizzle 迁移
3. `packages/contracts/src/admin.ts`
4. repository 的数据映射
5. 前端表单与表格

不要只改数据库或只改前端，否则很容易出现类型与运行时数据不一致。
