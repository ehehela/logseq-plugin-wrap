中文 | [English](styles.en.md) | [返回 README](../README.md)

# 自定义工具栏样式

以下工具栏样式适用于 Logseq OG 和 DB。将需要的规则放入 Logseq 的 `custom.css`。主工具栏和子菜单共用背景变量，亮色模式使用 `#333e`，暗色模式使用 `#777e`。

```css
/* 工具栏的背景色 */
:root {
  --kef-wrap-tb-bg: #333e;
}
:root.dark {
  --kef-wrap-tb-bg: #777e;
}

/* 这里更改工具栏本身的样式 */
#kef-wrap-toolbar {
  border-radius: 6px;
}

/* 这里是工具栏上按钮的样式 */
.kef-wrap-tb-item {
}

/* 这里是工具栏上按钮在有鼠标悬浮时的样式 */
.kef-wrap-tb-item:hover {
  filter: drop-shadow(0 0 3px #fff);
}

/* 这里可以定义svg图标的样式 */
.kef-wrap-tb-item img {
  width: 20px;
  height: 20px;
}
```

## 高亮、下划线与文字色

普通黄色高亮在两版中都使用 `mark`。该选择器也会影响其他高亮。

### Logseq OG

在 OG 中，选中「重点」并点击绿色高亮按钮，插件会写入 `[[#green]]==重点==`。其中 `[[#green]]` 是指向 `#green` 页面的链接，`==重点==` 表示高亮文字。下方的 CSS 隐藏页面链接，并将紧随其后的高亮背景设为绿色。

```css
mark {
  background: #fef3ac !important;
  color: #262626 !important;
}
span[data-ref="#red"],
span[data-ref="#green"],
span[data-ref="#blue"],
span[data-ref="$red"],
span[data-ref="$green"],
span[data-ref="$blue"],
span[data-ref="_red"],
span[data-ref="_green"],
span[data-ref="_blue"] {
  display: none;
}
span[data-ref="#red"] + mark {
  background: #ffc7c7 !important;
  color: #262626 !important;
}
span[data-ref="#green"] + mark {
  background: #ccffc1 !important;
  color: #262626 !important;
}
span[data-ref="#blue"] + mark {
  background: #abdfff !important;
  color: #262626 !important;
}
span[data-ref="_red"] + mark {
  text-decoration: underline 2px solid #e20f0f !important;
  text-underline-position: under !important;
  text-underline-offset: 2px;
  padding: 0;
  border-radius: 0;
  background: unset !important;
  color: unset !important;
}
span[data-ref="_green"] + mark {
  text-decoration: underline 2px solid #1ac407 !important;
  text-underline-position: under !important;
  text-underline-offset: 2px;
  padding: 0;
  border-radius: 0;
  background: unset !important;
  color: unset !important;
}
span[data-ref="_blue"] + mark {
  text-decoration: underline 2px solid #0764c4 !important;
  text-underline-position: under !important;
  text-underline-offset: 2px;
  padding: 0;
  border-radius: 0;
  background: unset !important;
  color: unset !important;
}
span[data-ref="$red"] + mark {
  color: #e20f0f !important;
  background: unset !important;
  padding: 0;
  border-radius: 0;
}
span[data-ref="$green"] + mark {
  color: #1ac21a !important;
  background: unset !important;
  padding: 0;
  border-radius: 0;
}
span[data-ref="$blue"] + mark {
  color: #104de0 !important;
  background: unset !important;
  padding: 0;
  border-radius: 0;
}
```

### Logseq DB

以下示例使用绿色。将类名中的 `green` 换为 `red` 或 `blue` 即可调整另外两种颜色。

```css
mark.kef-wrap-hl-green {
  background: #ccffc1 !important;
  color: #262626 !important;
}
u.kef-wrap-underline-green {
  text-decoration: underline 2px solid #1ac407 !important;
}
mark.kef-wrap-text-green {
  color: #1ac21a !important;
  background: unset !important;
}
```
