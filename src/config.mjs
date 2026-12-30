const commandKey = /^(?:wrap|repl|transform|group)-/

export function loadConfig(settings, defaults, translate) {
  const custom = Object.entries(settings ?? {}).filter(([key]) => commandKey.test(key))
  const entries = custom.length ? custom : Object.entries(defaults.commands)
  const command = ([key, options]) => ({
    ...options,
    key,
    label: custom.length ? options.label : translate(options.label),
  })
  const definitions = entries.map(([key, options]) => {
    if (!key.startsWith("group-")) return command([key, options])
    const items = Object.entries(options)
      .filter(([name]) => commandKey.test(name) && !name.startsWith("group-"))
      .map(command)
    return { key, items }
  })
  return { definitions, styles: custom.length ? "" : defaults.styles }
}
