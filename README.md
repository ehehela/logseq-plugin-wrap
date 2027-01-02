[中文](README.zh.md) | English

# Text Wrapper Rev — Logseq Text Formatting Plugin

**Install and enable the plugin to start using it right away. No configuration is required.** Select text while editing a block to open the floating toolbar. Click a button to highlight, underline, or format the selection.

Text Wrapper Rev continues [Text Wrapper](https://github.com/sethyuan/logseq-plugin-wrap), whose original repository has been deleted. Rev supports both Logseq OG and DB. OG retains the original style markup. DB uses Hiccup markup for colored highlights, underlines, and other styles. Since [Long Form](https://github.com/sethyuan/logseq-long-form) is incompatible with Logseq DB, annotation through Long Form is currently unavailable in DB.

## Usage

https://github.com/user-attachments/assets/137ecb07-54ca-4f5c-b21e-f510aab10fcd

![Floating toolbar applying colored highlights to text in Logseq](./docs/demo.gif)

## Migrate OG styles in Logseq DB

After importing an OG graph, select the text including its complete markup while editing a block, then click **Migrate OG styles** next to **Remove formatting**. For example, `[[HashTag-red]]==sample==` becomes `[:mark {:class "kef-wrap-hl-red"} "sample"]`.
![Selecting OG-formatted text and migrating its style in Logseq DB](./docs/migrate-og.gif)

## Optional customization

Use these guides if you want to change the default buttons, keyboard shortcuts, or text styles.

- [Customize text wrapping, replacements, and shortcuts](docs/config.en.md) · [OG example](docs/config.en.md#logseq-og) · [DB example](docs/config.en.md#logseq-db)
- [Practical custom command examples](docs/custom-examples.en.md)
- [Customize the toolbar and text styles](docs/styles.en.md)

## Compatibility with Text Wrapper Plus

[Text Wrapper Plus](https://github.com/Hugh-Afterlight/logseq-plugin-wrap) v0.8.5 in the Logseq Marketplace supports OG only. You can install it alongside Text Wrapper Rev, but enable only one at a time. Both plugins use the same toolbar ID and share some CSS rules, so enabling both can cause one to overwrite the other’s buttons or styles.

## About builtin "Remove formatting"

For technical reasons, some nested formatting requires running "Remove formatting" multiple times to clear.
