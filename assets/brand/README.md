# badmin brand / 品牌

The mark is an app window cut down to its sidebar and the selected item, which opens into the page.
标志是一个精简到只剩侧边栏和选中项的应用窗口，选中项与它打开的页面连成一体。

| File / 文件 | Use / 用途 |
|---|---|
| `badmin-horizontal.svg` | Primary logo / 主标志 |
| `badmin-horizontal-white.svg` | On dark backgrounds / 深色背景 |
| `badmin-stacked.svg` | Square spaces / 方形空间 |
| `badmin-symbol.svg`, `badmin-symbol-white.svg` | Symbol only / 仅图形 |
| `badmin-wordmark.svg` | Wordmark only / 仅字标 |
| `app-icon.svg` | App icon master; the frame is the tile / 应用图标母版，外框即图标底板 |

In code, use `Logo` and `LogoMark` from `@repo/ui/components/logo`. They draw in `currentColor`.
`apps/web/src/brand-assets.test.tsx` fails if the component and these files drift apart.
代码中使用 `@repo/ui/components/logo` 的 `Logo` 与 `LogoMark`，颜色继承 `currentColor`；组件与本目录文件不一致时测试会失败。

## Clear space / 留白

At least the width of the frame's right wall (1/6 of the symbol) on every side.
四周至少留出图形右侧边框的宽度（图形宽度的 1/6）。

## Minimum size / 最小尺寸

Symbol 16 px. Horizontal logo 24 px tall.
图形 16 px；横版标志高 24 px。

## Colour / 颜色

| Name / 名称 | HEX | Use / 用途 |
|---|---|---|
| Ink | `#141a29` | Logo on light backgrounds / 浅色背景上的标志 |
| Paper | `#faf9f5` | Opening of the app icon / 应用图标的开口 |
| White | `#ffffff` | Logo on dark backgrounds / 深色背景上的标志 |

## Don't / 禁止

Don't stretch, rotate, recolour outside these colours, add effects, rearrange the lockup, or retype the wordmark.
不要拉伸、旋转、使用以上以外的颜色、添加效果、调整组合排布或用字体重打字标。
