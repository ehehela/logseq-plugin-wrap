中文 | [English](README.en.md)

# Text Wrapper Rev

**安装并启用后即可使用，无需配置。** 在编辑块时选中文字，浮动工具栏就会出现。点击按钮即可添加高亮、下划线等格式。

本插件是 [Text Wrapper](https://github.com/sethyuan/logseq-plugin-wrap) 的延续，原版插件已经删库，Rev 版同时支持 Logseq OG 和 DB。OG 版沿用原版的样式标记，DB 版则用 Hiccup 标记实现彩色高亮、下划线等样式。由于 [Long Form](https://github.com/sethyuan/logseq-long-form) 插件与 Logseq DB 不兼容，DB 版暂不提供依赖该插件的标注功能。

## 使用展示

https://github.com/user-attachments/assets/137ecb07-54ca-4f5c-b21e-f510aab10fcd

![demo](./docs/demo.gif)

## 在 Logseq DB 中迁移 OG 样式

导入 OG 图谱后，在编辑块时选中带有完整标记的文字，点击浮动栏中「去除格式化」旁的 **迁移 OG 样式**。例如，`[[HashTag-red]]==示例==` 会转换为 `[:mark {:class "kef-wrap-hl-red"} "示例"]`。

一次点击会转换选区内所有并列的完整标记，支持彩色高亮、下划线、彩色文字、Caption 和隐藏文字。嵌套样式从内向外逐层转换，保留选区后可再次点击。外层会把内层标记当作文字，页面上可能显示样式代码。给图片引用应用 Caption 后，页面会显示文字 `[[UUID]]`。

使用自定义工具栏时，请从 [DB 配置](docs/config.md#logseq-db) 复制 `repl-migrate-og` 规则。

## 自定义配置（可选）

如果想调整默认按钮、快捷键或文字样式，可以参考以下指南。

- [自定义文字包围、替换和快捷键](docs/config.md) · [OG 示例](docs/config.md#logseq-og) · [DB 示例](docs/config.md#logseq-db)
- [自定义工具栏和文字样式](docs/styles.md)

## 与 Text Wrapper Plus 的兼容性

Logseq 插件市场中的 [Text Wrapper Plus](https://github.com/Hugh-Afterlight/logseq-plugin-wrap) v0.8.5 仅支持 OG。它可以与 Text Wrapper Rev 同时安装，但两者不能同时启用。两款插件共用工具栏标识和部分 CSS 规则，同时启用可能导致按钮被覆盖或样式冲突。

## 关于内置的去除格式化

出于技术原因，嵌套的格式不会被去除干净，这种情况下你可以尝试多次去除。
