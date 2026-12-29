[中文](styles.md) | English | [Back to README](../README.en.md)

# Toolbar style customization

These toolbar rules work in Logseq OG and DB. Add the rules you want to Logseq’s `custom.css`. The toolbar and its submenus use the theme’s secondary background, with the primary background on hover. Ordinary icons follow the text color. This example overrides the light and dark backgrounds with `--kef-wrap-tb-bg`.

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
  background: var(--ls-primary-background-color);
}

/* Here you can define styles for the svg icon */
.kef-wrap-tb-icon {
  width: 20px;
  height: 20px;
}
```

## Highlights, underlines, and text colors

Override the CSS variables below in Logseq’s `custom.css` to change both the toolbar icon and the corresponding style in your notes. For example, setting `--kef-wrap-hl-green` to `#e5d5ff` turns the green highlight icon and the highlighted background in your notes light purple. For dark mode only, set the variable inside `:root.dark`.

To change only the color in your notes, override the relevant selector in the OG or DB example below. The toolbar icon will still use the color defined by the variable.

The plugin uses a global `mark` rule for the background and text colors of ordinary highlights, including `==Key point==` entered manually. Red, green, and blue highlights have their own rules, so changing `--kef-wrap-hl-yellow` leaves their backgrounds unchanged.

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

In OG, selecting “Key point” and clicking Green highlight inserts `[[#green]]==Key point==`. The first part links to the `#green` page, and `==Key point==` marks the highlighted text. The CSS below hides the page link and gives the text immediately after it a green background.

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

These examples use green. Replace `green` in the class names with `red` or `blue` to customize the other colors.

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
