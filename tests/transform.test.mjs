import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { loadConfig } from "../src/config.mjs"
import * as og from "../src/defaults/og.mjs"
import * as db from "../src/defaults/db.mjs"
import { convert, encode } from "../src/transform.mjs"

const migrate = db.commands["transform-migrate-og"]
const clear = db.commands["transform-clear"]

test("built-in color buttons and their text styles use the same variables", () => {
  for (const [kind, defaults] of [["og", og], ["db", db]]) {
    for (const [group, type, colors] of [
      ["group-hl", "hl", ["yellow", "red", "green", "blue"]],
      ["group-underline", "underline", ["red", "green", "blue"]],
      ["group-text", "text", ["red", "green", "blue"]],
    ]) {
      for (const color of colors) {
        const key = `wrap-${color}-${type}`
        const variable = `var(--kef-wrap-${type}-${color})`
        assert.equal(defaults.commands[group][key].iconColor, variable)
        const selector = color === "yellow" ? "mark" : kind === "db"
          ? `${type === "underline" ? "u" : "mark"}.kef-wrap-${type}-${color}`
          : `span[data-ref="${type === "hl" ? "#" : type === "underline" ? "_" : "$"}${color}"] + mark`
        const block = defaults.styles.split(`${selector} {`)[1]?.split("}")[0]
        assert.ok(block?.includes(variable), `${kind} ${key} style must use ${variable}`)
      }
    }
  }
})

test("only command keys replace defaults, including when only a shortcut or icon is set", () => {
  const load = (settings, defaults = db) => loadConfig(settings, defaults, (label) => label)
  for (const defaults of [og, db]) {
    const base = load({}, defaults)
    assert.deepEqual(load({ toolbar: false, toolbarShortcut: "mod+k", css: "mark {}" }, defaults), base)
    for (const prefix of ["wrap", "repl", "group", "transform"]) {
      const options = { icon: "<svg/>", binding: "mod+k" }
      const key = prefix + "-custom"
      const custom = load({ [key]: prefix === "group" ? { "wrap-child": options } : options }, defaults)
      assert.deepEqual(custom.definitions.map((item) => item.key), [key])
      assert.equal(custom.styles, defaults.styles)
    }
  }
  assert.ok(og.commands["group-ref"]["wrap-annotate"].pluginCommand)
  assert.ok(!db.commands["group-ref"]["wrap-annotate"])
  assert.ok(!og.commands["transform-migrate-og"])
  assert.equal(convert("**sample**", og.commands["repl-clear"]), "sample")
})

test("default configurations match both documentation examples", () => {
  for (const name of ["config.md", "config.en.md"]) {
    const doc = readFileSync(new URL("../docs/" + name, import.meta.url), "utf8")
    const examples = [...doc.matchAll(/\x60\x60\x60json\r?\n([\s\S]*?)\r?\n\x60\x60\x60/g)]
    assert.equal(examples.length, 2)
    for (const [i, defaults] of [og, db].entries()) {
      const { disabled, toolbar, toolbarShortcut, ...commands } = JSON.parse(examples[i][1])
      if (i === 1) commands["transform-migrate-og"].label = "Migrate OG styles"
      assert.deepEqual(commands, defaults.commands)
    }
  }
})

test("all eleven styles migrate together, with escaped text and unchanged surroundings", () => {
  const value = '他说"你好"\\a\n$1'
  const input = []
  const expected = []
  for (const [group, items] of Object.entries(db.commands)) {
    if (!group.startsWith("group-")) continue
    for (const [key, item] of Object.entries(items)) {
      if (!item.escape) continue
      const original = og.commands[group][key].template.replace("$^", () => value)
      const target = item.template.replace("$^", () => encode(value, item.escape))
      input.push(original.replace("#", "HashTag-"))
      expected.push(target)
      assert.equal(convert(original, migrate), target)
      assert.equal(convert(target, clear), value)
    }
  }
  assert.equal(input.length, 11)
  const result = convert(input.join(" / "), migrate)
  assert.equal(result, expected.join(" / "))
  assert.equal(convert(result, migrate), result)
  assert.equal(convert("[[HashTag-red]]==未闭合", migrate), "[[HashTag-red]]==未闭合")
  assert.equal(convert("[[HashTag-caption]]==[[UUID]]==", migrate),
    '[:span {:class "kef-wrap-caption"} "[[UUID]]"]')
})

test("nested migration advances one layer per click and skips existing quoted markers", () => {
  const inner = '[:u {:class "kef-wrap-underline-red"} "内==文"]'
  const outer = "[[HashTag-red]]==前" + inner + "后=="
  const target = '[:mark {:class "kef-wrap-hl-red"} ' + JSON.stringify("前" + inner + "后") + "]"
  assert.equal(convert(outer, migrate), target)
  const nested = "[[HashTag-red]]==前[[_red]]==中==后=="
  const once = convert(nested, migrate)
  assert.equal(once, outer.replace("内==文", "中"))
  const twice = convert(once, migrate)
  assert.equal(twice, target.replace("内==文", "中"))
  assert.equal(convert(twice, migrate), twice)
})

test("clear removes enclosing Markdown and DB markup, without rescanning decoded text", () => {
  assert.equal(convert('**前[:mark {:class "kef-wrap-hl-red"} "中"]后**', clear), "前中后")
  assert.equal(convert('[:mark {:class "kef-wrap-hl-red"} "**中**"]', clear), "**中**")
  assert.equal(convert('[:mark {:class "kef-wrap-hl-red"} "a\\q"]', clear),
    '[:mark {:class "kef-wrap-hl-red"} "a\\q"]')
})

test("custom text conversions use sequential or single-pass rules", () => {
  const rules = [{ regex: "，", replacement: "," }, { regex: ",", replacement: ", " }]
  assert.equal(convert("甲，乙,丙", { rules }), "甲, 乙, 丙")
  assert.equal(convert("甲，乙,丙", { rules, mode: "single-pass" }), "甲,乙, 丙")
  assert.equal(convert("《三体》", { rules: [{ start: "《", end: "》", replacement: "<$1>" }] }), "<三体>")
  const rule = { regex: "《([^》]+)》", replacement: "<$1>" }
  assert.equal(convert('《他说"你好"》', rule), '<他说"你好">')
  assert.equal(convert('《他说"你好"》', { ...rule, escape: "json-string" }), '<他说\\"你好\\">')
})
