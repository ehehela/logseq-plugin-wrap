中文 | [English](README.en.md)

# Text Wrapper Rev

**安装并启用后即可使用，无需配置。** 在编辑块时选中文字，浮动工具栏就会出现。点击按钮即可添加高亮、下划线等格式。

本插件是 [Text Wrapper](https://github.com/sethyuan/logseq-plugin-wrap) 的延续，原版插件已经删库，Rev 版同时支持 Logseq OG 和 DB。OG 版沿用原版的样式标记，DB 版则用 Hiccup 标记实现彩色高亮、下划线等样式。由于 [Long Form](https://github.com/sethyuan/logseq-long-form) 插件与 Logseq DB 不兼容，DB 版暂不提供依赖该插件的标注功能。

## 使用展示

https://github.com/user-attachments/assets/137ecb07-54ca-4f5c-b21e-f510aab10fcd

![demo](./docs/demo.gif)

## 自定义配置（可选）

如果想调整默认按钮、快捷键或文字样式，可以参考以下指南。

- [自定义文字包围、替换和快捷键](docs/config.md) · [OG 示例](docs/config.md#logseq-og) · [DB 示例](docs/config.md#logseq-db)
- [自定义工具栏和文字样式](docs/styles.md)

## 与 Text Wrapper Plus 的兼容性

Logseq 插件市场中的 [Text Wrapper Plus](https://github.com/Hugh-Afterlight/logseq-plugin-wrap) v0.8.5 仅支持 OG。它可以与 Text Wrapper Rev 同时安装，但两者不能同时启用。两款插件共用工具栏标识和部分 CSS 规则，同时启用可能导致按钮被覆盖或样式冲突。

## 关于内置的去除格式化

出于技术原因，嵌套的格式不会被去除干净，这种情况下你可以尝试多次去除。
