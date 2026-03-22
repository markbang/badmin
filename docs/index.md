---
title: 文档总览
description: badmin 的正式文档入口，覆盖启动、架构、权限、定制和发布流程。
---

`badmin` 的根 `README` 负责说明项目定位和快速启动，这里的文档页负责补充可维护的工程说明。

## 文档目录

- [快速开始](./getting-started.md)：本地启动、环境变量、数据库初始化、默认账号和常见排查。
- [架构总览](./architecture.md)：前后端分层、共享契约、数据模型、主题和 i18n 的落点。
- [鉴权与 RBAC](./auth-rbac.md)：Session、权限点、系统角色、前端路由守卫和后端接口保护。
- [定制与扩展](./customization.md)：新增语言、权限、后台模块、主题色盘，以及数据库相关调整。
- [开发与发布](./development.md)：日常开发命令、测试矩阵、CI、Release 和开源协作约定。

## 适用场景

- 想把模板作为新后台项目起点，先看 [快速开始](./getting-started.md)。
- 想理解代码应从哪里改，先看 [架构总览](./architecture.md)。
- 想改权限、角色或登录链路，先看 [鉴权与 RBAC](./auth-rbac.md)。
- 想扩语言、换主题或新增业务模块，先看 [定制与扩展](./customization.md)。
- 想开源协作或接入 CI，先看 [开发与发布](./development.md)。
