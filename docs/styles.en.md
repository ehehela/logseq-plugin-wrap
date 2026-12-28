[中文](styles.md) | English | [Back to README](../README.en.md)

# Toolbar style customization

These toolbar rules work in Logseq OG and DB. Add the rules you want to Logseq’s `custom.css`. The toolbar and its submenus share a background variable that defaults to `#333e` in light mode and `#777e` in dark mode.

```css
/* Toolbar's background color */
:root {
  --kef-wrap-tb-bg: #333e;
}
:root.dark {
  --kef-wrap-tb-bg: #777e;
}

/* Here goes styles for the toolbar itself */
#kef-wrap-toolbar {
  border-radius: 6px;
}

/* Here goes styles for toolbar buttons */
.kef-wrap-tb-item {
}

/* Here goes styles for toolbar buttons when hovered */
.kef-wrap-tb-item:hover {
  filter: drop-shadow(0 0 3px #fff);
}

/* Here you can define styles for the svg icon */
.kef-wrap-tb-item img {
  width: 20px;
  height: 20px;
}
```

## Highlights, underlines, and text colors

Both versions use `mark` for ordinary yellow highlights. This selector also affects other highlights.

### Logseq OG

In OG, selecting “Key point” and clicking Green highlight inserts `[[#green]]==Key point==`. The first part links to the `#green` page, and `==Key point==` marks the highlighted text. The CSS below hides the page link and gives the text immediately after it a green background.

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

These examples use green. Replace `green` in the class names with `red` or `blue` to customize the other colors.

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
