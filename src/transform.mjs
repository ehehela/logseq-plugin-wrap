export function encode(value, escape) {
  return escape === "json-string" ? JSON.stringify(value).slice(1, -1) : value
}

function replaceCapture(value, rule) {
  if (rule.unescape === "json-string") return JSON.parse('"' + value + '"')
  return encode(value, rule.escape)
}

function replaceRegex(text, rule) {
  const regex = new RegExp(rule.regex, "g")
  if (!rule.escape && !rule.unescape) return text.replace(regex, rule.replacement)
  return text.replace(regex, (...args) => {
    const match = args.slice(0, typeof args.at(-1) === "object" ? -3 : -2)
    return expand(rule, match, (index) => match[index])
  })
}

function expand(rule, match, capture) {
  try {
    return rule.replacement.replace(/\$\$|\$&|\$(\d{1,2})/g, (token, number) => {
      if (token === "$$") return "$"
      if (token === "$&") return match[0]
      const index = Number(number)
      if (!index || index >= match.length) return token
      return replaceCapture(capture(index) ?? "", rule)
    })
  } catch (error) {
    // An invalid quoted string must remain intact.
    if (error instanceof SyntaxError && rule.unescape === "json-string") return match[0]
    throw error
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

// A complete protected string is one token, even when it contains delimiters.
function pairedMatches(text, rules, protect) {
  const starts = new Map(rules.map((rule) => [rule.start, rule]))
  const delimiters = [...new Set(rules.flatMap(({ start, end }) => [start, end]))]
  const patterns = delimiters.sort((a, b) => b.length - a.length).map(escapeRegex)
  if (protect) patterns.unshift(protect)
  const stack = []
  const matches = []
  for (const token of text.matchAll(new RegExp(patterns.join("|"), "g"))) {
    const value = token[0]
    const parent = stack.at(-1)
    if (parent?.rule.end === value) {
      stack.pop()
      if (parent.nested) continue
      const end = token.index + value.length
      const match = [text.slice(parent.start, end), text.slice(parent.content, token.index)]
      match.index = parent.start
      match.indices = [[parent.start, end], [parent.content, token.index]]
      matches.push({ rule: parent.rule, match })
    } else if (starts.has(value)) {
      if (parent) parent.nested = true
      stack.push({
        rule: starts.get(value),
        start: token.index,
        content: token.index + value.length,
      })
    }
  }
  return matches
}

function singlePass(text, rules, protect) {
  const paired = rules.filter((rule) => rule.start && rule.end)
  const matches = paired.length ? pairedMatches(text, paired, protect) : []
  for (const rule of rules) {
    if (rule.regex == null) continue
    for (const match of text.matchAll(new RegExp(rule.regex, "gd"))) {
      matches.push({ rule, match })
    }
  }
  matches.sort((a, b) =>
    a.match.index - b.match.index || rules.indexOf(a.rule) - rules.indexOf(b.rule),
  )

  // Only original captures can contain other matches. Never scan generated text.
  function render(start, end, first) {
    let result = ""
    let offset = start
    for (let i = first; i < matches.length; i++) {
      const { rule, match } = matches[i]
      const [from, to] = match.indices[0]
      if (from >= end && (from !== to || first !== 0)) break
      if (from < offset || to > end) continue
      result += text.slice(offset, from)
      result += expand(rule, match, (index) => {
        const range = match.indices[index]
        if (!range || rule.unescape) return match[index]
        return render(range[0], range[1], i + 1)
      })
      offset = to
    }
    return result + text.slice(offset, end)
  }
  return render(0, text.length, 0)
}

export function convert(text, command) {
  if (!command.rules) return replaceRegex(text, command)
  const { rules, protect, mode } = command
  if (mode === "single-pass") return singlePass(text, rules, protect)
  return rules.reduce((value, rule) => {
    if (rule.start && rule.end) return singlePass(value, [rule], protect)
    return replaceRegex(value, rule)
  }, text)
}
