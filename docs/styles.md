中文 | [English](styles.en.md) | [返回 README](../README.md)

# 自定义工具栏样式

以下工具栏样式适用于 Logseq OG 和 DB。将需要的规则放入 Logseq 的 `custom.css`。主工具栏和子菜单默认使用主题的次级背景色，悬停时使用主背景色，普通图标跟随正文颜色。以下示例用 `--kef-wrap-tb-bg` 自定义明暗背景。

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
  background: var(--ls-primary-background-color);
}

/* 这里可以定义svg图标的样式 */
.kef-wrap-tb-icon {
  width: 20px;
  height: 20px;
}
```

## 高亮、下划线与文字色

在 Logseq 的 `custom.css` 中覆盖下方的 CSS 变量，可以同时调整工具栏图标和笔记中的对应样式。例如，将 `--kef-wrap-hl-green` 设为 `#e5d5ff`，绿色高亮按钮和笔记中的绿色高亮背景都会变成浅紫色。只想调整暗色模式时，把该变量放在 `:root.dark` 中。

如果只想改笔记里的颜色，可以直接覆盖下方 OG 或 DB 示例中的正文选择器。此时工具栏图标仍使用对应变量的色值。

插件用全局 `mark` 规则设置普通高亮的背景色和文字色，手动输入的 `==重点==` 也会受影响。红、绿、蓝高亮有各自的规则，修改 `--kef-wrap-hl-yellow` 不会改变这三种高亮的背景色。

```css
:root {
  --kef-wrap-hl-yellow: #fef3ac;
  --kef-wrap-hl-red: #ffc7c7;
  --kef-wrap-hl-green: #ccffc1;
  --kef-wrap-hl-blue: #abdfff;
  --kef-wrap-underline-red: #e20f0f;
  --kef-wrap-underline-green: #1ac407;
  --kef-wrap-underline-blue: #0764c4;
  --kef-wrap-text-red: #e20f0f;
  --kef-wrap-text-green: #1ac21a;
  --kef-wrap-text-blue: #104de0;
}
```

### Logseq OG

在 OG 中，选中「重点」并点击绿色高亮按钮，插件会写入 `[[#green]]==重点==`。其中 `[[#green]]` 是指向 `#green` 页面的链接，`==重点==` 表示高亮文字。下方的 CSS 隐藏页面链接，并将紧随其后的高亮背景设为绿色。

```css
mark {
  background: var(--kef-wrap-hl-yellow) !important;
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
  background: var(--kef-wrap-hl-red) !important;
  color: #262626 !important;
}
span[data-ref="#green"] + mark {
  background: var(--kef-wrap-hl-green) !important;
  color: #262626 !important;
}
span[data-ref="#blue"] + mark {
  background: var(--kef-wrap-hl-blue) !important;
  color: #262626 !important;
}
span[data-ref="_red"] + mark {
  text-decoration: underline 2px solid var(--kef-wrap-underline-red) !important;
  text-underline-position: under !important;
  text-underline-offset: 2px;
  padding: 0;
  border-radius: 0;
  background: unset !important;
  color: unset !important;
}
span[data-ref="_green"] + mark {
  text-decoration: underline 2px solid var(--kef-wrap-underline-green) !important;
  text-underline-position: under !important;
  text-underline-offset: 2px;
  padding: 0;
  border-radius: 0;
  background: unset !important;
  color: unset !important;
}
span[data-ref="_blue"] + mark {
  text-decoration: underline 2px solid var(--kef-wrap-underline-blue) !important;
  text-underline-position: under !important;
  text-underline-offset: 2px;
  padding: 0;
  border-radius: 0;
  background: unset !important;
  color: unset !important;
}
span[data-ref="$red"] + mark {
  color: var(--kef-wrap-text-red) !important;
  background: unset !important;
  padding: 0;
  border-radius: 0;
}
span[data-ref="$green"] + mark {
  color: var(--kef-wrap-text-green) !important;
  background: unset !important;
  padding: 0;
  border-radius: 0;
}
span[data-ref="$blue"] + mark {
  color: var(--kef-wrap-text-blue) !important;
  background: unset !important;
  padding: 0;
  border-radius: 0;
}
```

### Logseq DB

以下示例使用绿色。将类名中的 `green` 换为 `red` 或 `blue` 即可调整另外两种颜色。

```css
mark.kef-wrap-hl-green {
  background: var(--kef-wrap-hl-green) !important;
  color: #262626 !important;
}
u.kef-wrap-underline-green {
  text-decoration: underline 2px solid var(--kef-wrap-underline-green) !important;
}
mark.kef-wrap-text-green {
  color: var(--kef-wrap-text-green) !important;
  background: unset !important;
}
```
