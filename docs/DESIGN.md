# 样式转换设计

## 默认配置的适用范围

插件自带的默认配置主要针对当前 Logseq 宿主类型的格式，同时支持两种宿主共用的 Markdown 格式。OG 的 `repl-clear` 没有专门清除 DB 样式标记的规则。DB 的 `transform-migrate-og` 用于迁移 OG 样式；DB 的 `transform-clear` 也能清除部分 OG 样式标记（如 `[[#red]]`、`[[_red]]`），但不保证清除所有 OG 标记。

## OG 样式迁移到 DB

DB 的 `transform-migrate-og` 一次转换选区内所有并列的完整标记，支持彩色高亮、下划线、彩色文字、Caption 和隐藏文字。自定义工具栏可使用 [DB 配置示例](config.md#logseq-db)中的规则。

嵌套样式从内向外逐层转换，需要保留选区并再次执行。转换外层时，内层标记被当作文字，页面上可能显示样式代码。给图片引用应用 Caption 后，页面会显示文字 `[[UUID]]`。

## 去除格式化

OG 使用 `repl-clear`；DB 使用 `transform-clear`。DB 的 `transform-clear` 一次可清除外层 Markdown 格式和其中的 DB 样式。刚从 DB 字符串中还原的文字要到下一次执行才会重新匹配。样式标记仅部分重叠时，不保证渲染和清除效果。
