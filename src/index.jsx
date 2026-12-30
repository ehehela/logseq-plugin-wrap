import "@logseq/libs"
import { setup, t } from "logseq-l10n"
import { render } from "preact"
import { debounce, throttle } from "rambdax"
import * as og from "./defaults/og.mjs"
import * as db from "./defaults/db.mjs"
import { loadConfig } from "./config.mjs"
import { convert, encode } from "./transform.mjs"
import Toolbar from "./Toolbar.jsx"
import zhCN from "./translations/zh-CN.json"

const TOOLBAR_ID = "kef-wrap-toolbar"
let toolbar
let textarea

async function main() {
  // Reset values.
  toolbar = null
  textarea = null

  await setup({ builtinTranslations: { "zh-CN": zhCN } })

  const isDb = await isCurrentDbGraph()
  const { definitions, styles } = loadConfig(logseq.settings, isDb ? db : og, t)
  provideStyles(styles)

  const model = {}
  for (const definition of definitions) {
    if (definition.key.startsWith("group-")) {
      for (const def of definition.items) {
        registerModel(model, def)
      }
    } else {
      registerModel(model, definition)
    }
  }
  logseq.provideModel(model)

  if (logseq.settings?.toolbar ?? true) {
    logseq.provideUI({
      key: TOOLBAR_ID,
      path: "#app-container",
      template: `<div id="${TOOLBAR_ID}"></div>`,
    })

    if (logseq.settings?.toolbarShortcut) {
      logseq.App.registerCommandPalette(
        {
          key: "toggle-toolbar",
          label: t("Toggle toolbar display"),
          keybinding: { binding: logseq.settings?.toolbarShortcut },
        },
        toggleToolbarDisplay,
      )
    } else {
      logseq.App.registerCommandPalette(
        { key: "toggle-toolbar", label: t("Toggle toolbar display") },
        toggleToolbarDisplay,
      )
    }

    // Let div root element get generated first.
    setTimeout(async () => {
      toolbar = parent.document.getElementById(TOOLBAR_ID)
      render(<Toolbar items={definitions} model={model} />, toolbar)

      toolbar.addEventListener("transitionend", onToolbarTransitionEnd)
      parent.document.addEventListener("focusout", onBlur)

      const mainContentContainer = parent.document.getElementById(
        "main-content-container",
      )
      mainContentContainer.addEventListener("scroll", onScroll, {
        passive: true,
      })
    }, 0)
  }

  parent.document.addEventListener("selectionchange", onSelectionChange)

  logseq.beforeunload(async () => {
    if (textarea) {
      textarea.removeEventListener("keydown", deletionWorkaroundHandler)
    }
    const mainContentContainer = parent.document.getElementById(
      "main-content-container",
    )
    mainContentContainer.removeEventListener("scroll", onScroll, {
      passive: true,
    })
    toolbar?.removeEventListener("transitionend", onToolbarTransitionEnd)
    parent.document.removeEventListener("focusout", onBlur)
    parent.document.removeEventListener("selectionchange", onSelectionChange)
  })

  for (const definition of definitions) {
    if (definition.key.startsWith("group-")) {
      for (const def of definition.items) {
        registerCommand(model, def)
      }
    } else {
      registerCommand(model, definition)
    }
  }

  console.log("#wrap loaded")
}

async function isCurrentDbGraph() {
  // Recheck after subscribing in case the first graph opened in between.
  if (!(await logseq.App.getCurrentGraph())) {
    await new Promise((resolve, reject) => {
      const checkGraph = async () => {
        try {
          if (await logseq.App.getCurrentGraph()) {
            stop()
            resolve()
          }
        } catch (error) {
          stop()
          reject(error)
        }
      }
      const stop = logseq.App.onCurrentGraphChanged(checkGraph)
      checkGraph()
    })
  }
  try {
    return (await logseq.App.checkCurrentIsDbGraph()) === true
  } catch (error) {
    // Logseq OG 1.0.0 rejects this SDK call.
    if (error?.message !== "Not existed method #checkCurrentIsDbGraph") {
      throw error
    }
    return false
  }
}

function provideStyles(styles) {
  logseq.provideStyle(`
    :root {
      --kef-wrap-tb-fallback: #333e;
      --kef-wrap-fg-fallback: #262626;
    }
    :root.dark {
      --kef-wrap-tb-fallback: #777e;
      --kef-wrap-fg-fallback: #fff;
    }
    #kef-wrap-toolbar {
      position: absolute;
      top: 0;
      left: -99999px;
      z-index: var(--ls-z-index-level-2);
      opacity: 0;
      will-change: opacity;
      transition: opacity 100ms ease-in-out;
      background: var(--kef-wrap-tb-bg, var(--ls-secondary-background-color, var(--kef-wrap-tb-fallback)));
      border-radius: 6px;
      color: var(--ls-primary-text-color, var(--kef-wrap-fg-fallback));
      box-shadow: 0 0 0 1px var(--ls-border-color, transparent);
      display: flex;
      align-items: center;
      height: 30px;
      padding: 0 10px;
    }
    .kef-wrap-tb-list {
      position: relative;
    }
    .kef-wrap-tb-list:hover .kef-wrap-tb-itemlist {
      transform: scaleY(1);
    }
    .kef-wrap-tb-itemlist {
      position: absolute;
      top: 100%;
      left: 0;
      background: var(--kef-wrap-tb-bg, var(--ls-secondary-background-color, var(--kef-wrap-tb-fallback)));
      border-radius: 0 0 6px 6px;
      transform: scaleY(0);
      transform-origin: top center;
      will-change: transform;
      transition: transform 100ms ease-in-out;
    }
    .kef-wrap-tb-item {
      width: 28px;
      line-height: 20px;
      height: 30px;
      overflow: hidden;
      text-align: center;
      padding: 5px 4px;
      margin: 0;
      cursor: pointer;
    }
    .kef-wrap-tb-item:hover {
      background: var(--ls-primary-background-color, transparent);
    }
    .kef-wrap-tb-outline {
      display: inline-block;
      line-height: 0;
      filter: drop-shadow(0 0 0.5px currentColor);
    }
    .kef-wrap-tb-icon {
      display: inline-block;
      mask-position: center;
      mask-size: contain;
      mask-repeat: no-repeat;
      mask-mode: alpha;
      width: 20px;
      height: 20px;
      vertical-align: initial;
    }
    .kef-wrap-hidden #kef-wrap-toolbar {
      display: none;
    }

    ${styles}
  `)
}

function registerCommand(model, { key, label, binding }) {
  if (binding) {
    logseq.App.registerCommandPalette(
      { key, label, keybinding: { binding } },
      model[key],
    )
  } else {
    logseq.App.registerCommandPalette({ key, label }, model[key])
  }
}

function registerModel(model, command) {
  const { key } = command
  const producer = key.startsWith("wrap-") ? wrap : replaceSelection
  model[key] = () => updateBlockText(producer, command)
}

async function updateBlockText(producer, command) {
  const block = await logseq.Editor.getCurrentBlock()

  if (block == null || textarea == null) {
    logseq.App.showMsg(
      t("This command can only be used when editing text"),
      "error",
    )
    return
  }

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const before = textarea.value.substring(0, start)
  const selection = textarea.value.substring(start, end)
  const after = textarea.value.substring(end)
  const result = await producer(before, selection, after, start, end, command)
  if (result == null) return
  const [text, selStart, selEnd] = result
  await logseq.Editor.updateBlock(block.uuid, text)
  if (textarea?.isConnected) {
    textarea.focus()
    textarea.setSelectionRange(selStart, selEnd)
  } else {
    await logseq.Editor.editBlock(block.uuid)
    parent.document.activeElement.setSelectionRange(selStart, selEnd)
  }
}

async function wrap(
  before,
  selection,
  after,
  start,
  end,
  { template, pluginCommand, escape },
) {
  const m = selection.match(/\s+$/)
  const [text, whitespaces] =
    m == null ? [selection, ""] : [selection.substring(0, m.index), m[0]]

  if (template.includes("$%") && pluginCommand) {
    const pluginId = pluginCommand.split(".")[0]
    const pluginInfo = await logseq.App.getExternalPlugin(pluginId)
    if (pluginInfo != null && !pluginInfo.settings?.disabled) {
      const commandRet = await logseq.App.invokeExternalPlugin(pluginCommand)
      template = template.replace("$%", commandRet == null ? "" : commandRet)
    } else {
      logseq.UI.showMsg(
        t('You must have the plugin "${pluginId}" installed and enabled.', {
          pluginId,
        }),
        "warning",
        { timeout: 10000 },
      )
      return [`${before}${selection}${after}`, start, end]
    }
  }

  const [wrapBefore, wrapAfter] = template.split("$^")
  const content = encode(text, escape)
  return [
    `${before}${wrapBefore}${content}${wrapAfter ?? ""}${whitespaces}${after}`,
    start,
    end + wrapBefore.length - whitespaces.length + wrapAfter.length + (content.length - text.length),
  ]
}

function replaceSelection(before, selection, after, start, end, command) {
  const result = convert(selection, command)
  if (result === selection) return null
  return [before + result + after, start, start + result.length]
}

async function onSelectionChange(e) {
  const activeElement = parent.document.activeElement
  if (
    activeElement !== textarea &&
    activeElement.nodeName.toLowerCase() === "textarea"
  ) {
    if (toolbar != null && textarea != null) {
      textarea.removeEventListener("keydown", deletionWorkaroundHandler)
    }
    textarea = activeElement
    if (toolbar != null) {
      textarea.addEventListener("keydown", deletionWorkaroundHandler)
    }
  }

  if (toolbar != null && activeElement === textarea) {
    if (
      textarea.selectionStart === textarea.selectionEnd &&
      toolbar.style.opacity !== "0"
    ) {
      toolbar.style.opacity = "0"
    } else if (textarea.selectionStart !== textarea.selectionEnd) {
      await positionToolbar()
    }
  }
}

function deletionWorkaroundHandler(e) {
  if (
    (e.key === "Backspace" || e.key === "Delete") &&
    textarea.selectionStart === 0 &&
    textarea.selectionEnd === textarea.value.length &&
    toolbar.style.opacity !== "0"
  ) {
    toolbar.style.opacity = "0"
  }
}

async function positionToolbar() {
  const curPos = await logseq.Editor.getEditingCursorPosition()
  if (curPos != null) {
    toolbar.style.top = `${curPos.top + curPos.rect.y - 35}px`
    if (
      curPos.left + curPos.rect.x + toolbar.clientWidth <=
      parent.window.innerWidth
    ) {
      toolbar.style.left = `${curPos.left + curPos.rect.x}px`
    } else {
      toolbar.style.left = `${
        -toolbar.clientWidth + parent.window.innerWidth
      }px`
    }
    toolbar.style.opacity = "1"
  }
}

function onToolbarTransitionEnd(e) {
  if (toolbar.style.opacity === "0") {
    toolbar.style.top = "0"
    toolbar.style.left = "-99999px"
  }
}

function onBlur(e) {
  // Update toolbar visibility upon activeElement change.
  if (document.activeElement !== textarea && toolbar?.style.opacity !== "0") {
    toolbar.style.opacity = "0"
  }
}

// There is a large gap between 2 displays of the toolbar, so a large
// ms number is acceptable.
const hideToolbar = throttle(() => {
  if (toolbar.style.opacity !== "0") {
    toolbar.style.opacity = "0"
  }
}, 1000)

const showToolbar = debounce(async () => {
  if (textarea != null && textarea.selectionStart !== textarea.selectionEnd) {
    await positionToolbar()
  }
}, 100)

function onScroll(e) {
  hideToolbar()
  showToolbar()
}

function toggleToolbarDisplay() {
  const appContainer = parent.document.getElementById("app-container")
  if (appContainer.classList.contains("kef-wrap-hidden")) {
    appContainer.classList.remove("kef-wrap-hidden")
  } else {
    appContainer.classList.add("kef-wrap-hidden")
  }
}

logseq.ready(main).catch(console.error)
