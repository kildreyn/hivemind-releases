// Ukrainian and Russian release notes from the app's own changelog (src/renderer/src/changelog.ts).
// Usage: node translated-notes.mjs <source dir> <version>. Prints Markdown, or nothing when the version has no entry.
// The app updater and the Discord bot pick a language by these section headings (Додано…, Добавлено…).
import { readFileSync } from "node:fs"

const [dir, version] = process.argv.slice(2)
const ts = readFileSync(`${dir}/src/renderer/src/changelog.ts`, "utf8")
const start = ts.indexOf(`version: "${version}"`)
if (start < 0) process.exit(0)
const next = ts.indexOf("version: \"", start + 10)
const block = ts.slice(start, next < 0 ? undefined : next)
const str = '"((?:[^"\\\\]|\\\\.)*)"'
const changes = [...block.matchAll(new RegExp(`type:\\s*"(\\w+)",\\s*text:\\s*t3\\(\\s*${str},\\s*${str},\\s*${str}\\s*\\)`, "g"))]
  .map(m => ({ type: m[1], uk: JSON.parse(`"${m[3]}"`), ru: JSON.parse(`"${m[4]}"`) }))
if (!changes.length) process.exit(0)

const ORDER = ["add", "change", "optimize", "fix", "remove"]
const LABELS = {
  uk: { add: "Додано", change: "Змінено", optimize: "Оптимізовано", fix: "Виправлено", remove: "Прибрано" },
  ru: { add: "Добавлено", change: "Изменено", optimize: "Оптимизировано", fix: "Исправлено", remove: "Удалено" }
}
const out = []
for (const lang of ["uk", "ru"]) {
  for (const type of ORDER) {
    const items = changes.filter(c => c.type === type)
    if (!items.length) continue
    out.push(`### ${LABELS[lang][type]}`, "", ...items.map(c => `- ${c[lang]}`), "")
  }
}
process.stdout.write(out.join("\n").trim() + "\n")
