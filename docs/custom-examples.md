中文 | [English](custom-examples.en.md)

# 实用自定义功能示例

这里收集可以添加到 Text Wrapper Rev 的实用按钮。以下配置适用于 Logseq OG 和 DB；选中编辑块中的文本后，点击浮动工具栏上的相应按钮即可。

在 Logseq 的插件页面打开 Text Wrapper Rev 设置。每个示例都是独立的 JSON 对象：要同时使用多个示例，请将各对象中的命令项合并到同一个顶层对象，命令项之间用逗号分隔，不要粘贴多组顶层花括号。

**自定义命令会替换整套默认命令及其文字样式。** 如果要保留默认按钮，请先从[配置指南](config.md)复制对应 OG 或 DB 的完整配置，再将命令项加入顶层对象，并在 `custom.css` 中定义需要的样式。已有自定义配置的用户可直接添加命令项；修改前建议备份配置。

## 转换标点

一次点击将选区内所有 `（ ） ： “ ” ‘ ’` 分别转换为 `( ) : 「 」 『 』`，并将 `·` 转换为一个反引号（`` ` ``）。其他文字不变。

```json
{
  "transform-punctuation": {
    "label": "转换标点",
    "binding": "",
    "icon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path d=\"M4 7h14l-4-4m4 4-4 4M20 17H6l4-4m-4 4 4 4\" fill=\"none\" stroke=\"black\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "rules": [
      { "regex": "（", "replacement": "(" },
      { "regex": "·", "replacement": "`" },
      { "regex": "）", "replacement": ")" },
      { "regex": "：", "replacement": ":" },
      { "regex": "“", "replacement": "「" },
      { "regex": "”", "replacement": "」" },
      { "regex": "‘", "replacement": "『" },
      { "regex": "’", "replacement": "』" }
    ]
  }
}
```

## 切换网址和 iframe

选中 HTTP 或 HTTPS 网址并点击按钮，可以将网址包裹为 `<iframe src="网址" height="500px"></iframe>`。选中完整的该结构再点击一次，即可恢复网址。同一选区内的多个网址或 iframe 会分别切换。

```json
{
  "transform-url-iframe": {
    "label": "切换网址和 iframe",
    "binding": "",
    "icon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\" fill=\"none\" stroke=\"black\" stroke-width=\"2\"/><path d=\"M3 9h18M8 13l-2 2 2 2m8-4 2 2-2 2\" fill=\"none\" stroke=\"black\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "mode": "single-pass",
    "rules": [
      {
        "regex": "<iframe src=\"(https?://[^\"\\\\\\s<>]+)\" height=\"500px\"></iframe>",
        "replacement": "$1",
        "unescape": "json-string"
      },
      {
        "regex": "https?://[^\\s<>\"'“”‘’\\\\]+",
        "replacement": "<iframe src=\"$&\" height=\"500px\"></iframe>"
      }
    ]
  }
}
```

去包裹规则针对本按钮生成的固定结构；如果修改了高度、属性顺序或标签内容，就不会匹配。网址末尾紧跟的标点可能被识别为网址的一部分，建议选区只包含网址，或转换后检查结果。生成的是 iframe 文本；是否渲染及目标网站是否允许嵌入，取决于 Logseq 和目标网站。
