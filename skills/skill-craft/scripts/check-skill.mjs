#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const MAX_NAME_LENGTH = 64
const HARD_DESC_LIMIT = 1024
const WARN_DESC_LIMIT = 250
const WARN_BODY_LINES = 500

const usage = `Usage: check-skill.mjs <path...> [options]

Validate one or more skill directories, SKILL.md files, or skills root directories.

Options:
  --readme FILE    Verify README.md catalog entries match frontmatter description verbatim
  --forbid TEXT    Fail if TEXT appears (case-insensitive) in skill markdown (repeatable)
  -h, --help       Show this help`

const LOCAL_PATH_PATTERNS = [
  { label: 'file:// URI', regex: /file:\/\/(?:\/|localhost\/)[^\s"'`)\]>]*/g },
  { label: 'Linux home path', regex: /(?:^|[\s("'[`=])(\/home\/[A-Za-z0-9._-]+(?:\/[^\s"'`)\]>]*)?)/g, group: 1 },
  { label: 'macOS home path', regex: /(?:^|[\s("'[`=])(\/Users\/[A-Za-z0-9._-]+(?:\/[^\s"'`)\]>]*)?)/g, group: 1 },
  { label: 'Windows drive path', regex: /(?:^|[\s("'[`=])([A-Za-z]:[\\/][A-Za-z0-9._-]+[^\s"'`)\]>]*)/g, group: 1 },
]

function finding(severity, file, rule, message, line = undefined) {
  return { severity, file, line, rule, message }
}

function isFile(filePath) {
  return existsSync(filePath) && statSync(filePath).isFile()
}

function discoverSkills(targets) {
  const skills = new Map()
  const rootDirs = []
  const findings = []

  for (const rawTarget of targets) {
    const abs = resolve(rawTarget)
    if (!existsSync(abs)) {
      findings.push(finding('ERROR', rawTarget, 'path', 'path does not exist'))
      continue
    }

    const stat = statSync(abs)
    if (stat.isFile()) {
      if (basename(abs) !== 'SKILL.md') {
        findings.push(finding('ERROR', rawTarget, 'path', 'expected a SKILL.md file or directory'))
        continue
      }
      skills.set(resolve(abs, '..'), abs)
      continue
    }

    if (!stat.isDirectory()) {
      findings.push(finding('ERROR', rawTarget, 'path', 'expected a file or directory'))
      continue
    }

    const directSkill = join(abs, 'SKILL.md')
    if (isFile(directSkill)) {
      skills.set(abs, directSkill)
      continue
    }

    let foundInRoot = 0
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue
      if (!entry.isDirectory() && !entry.isSymbolicLink()) continue
      const childDir = join(abs, entry.name)
      const childSkill = join(childDir, 'SKILL.md')
      if (isFile(childSkill)) {
        skills.set(childDir, childSkill)
        foundInRoot++
      }
    }

    if (foundInRoot === 0) {
      findings.push(finding('ERROR', rawTarget, 'path', 'no SKILL.md found in directory or immediate subdirectories'))
    } else {
      rootDirs.push(abs)
    }
  }

  return {
    skills: [...skills.entries()].sort((a, b) => a[0].localeCompare(b[0])),
    rootDirs,
    findings,
  }
}

function unquoteScalar(raw) {
  const trimmed = raw.trim()
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replace(/\\([nt"\\])/g, (_, ch) => {
      if (ch === 'n') return '\n'
      if (ch === 't') return '\t'
      return ch
    })
  }
  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'")
  }
  return trimmed.replace(/\s+#.*$/, '')
}

function foldBlockLines(lines, style, chomp, explicitIndent = null) {
  let indent = explicitIndent
  if (indent === null) {
    for (const line of lines) {
      if (line.trim() !== '') {
        indent = line.match(/^ */)[0].length
        break
      }
    }
  }

  const stripped =
    indent === null
      ? lines.map(() => '')
      : lines.map((line) => (line.trim() === '' ? '' : line.slice(Math.min(indent, line.length))))

  let trailingEmpty = 0
  while (stripped.length > 0 && stripped[stripped.length - 1] === '') {
    stripped.pop()
    trailingEmpty++
  }

  let out = ''
  if (style === '|') {
    out = stripped.join('\n')
  } else {
    let emptyRun = 0
    for (const line of stripped) {
      if (line === '') {
        emptyRun++
        continue
      }
      if (out !== '') {
        out += emptyRun > 0 ? '\n'.repeat(emptyRun) : ' '
      }
      emptyRun = 0
      out += line
    }
  }

  if (chomp === '+') {
    out += '\n'.repeat(trailingEmpty + (out ? 1 : 0))
  } else if (chomp === '' && out) {
    out += '\n'
  }

  return out
}

function parseBlockHeader(rest) {
  const match = rest.trim().match(/^([>|])(?:([1-9])([+-]?)|([+-]?)([1-9])?)(?:\s+#.*)?$/)
  if (!match) return null
  const style = match[1]
  const indentRaw = match[2] ?? match[5] ?? null
  const chomp = match[3] ?? match[4] ?? ''
  return { style, chomp, indent: indentRaw ? Number(indentRaw) : null }
}

function parseFrontmatter(content) {
  const lines = content.split(/\r?\n/)
  if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()

  if (lines[0] !== '---') {
    return { error: 'missing YAML frontmatter opening delimiter (---) on line 1' }
  }

  let endIndex = -1
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '---' || lines[i] === '...') {
      endIndex = i
      break
    }
  }

  if (endIndex === -1) {
    return { error: 'unterminated YAML frontmatter (missing closing ---)' }
  }

  const fields = {}
  const fmLines = lines.slice(1, endIndex)
  let i = 0

  while (i < fmLines.length) {
    const line = fmLines[i]
    if (line.trim() === '' || line.trimStart().startsWith('#')) {
      i++
      continue
    }

    const match = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/)
    if (!match) {
      i++
      continue
    }

    const [, key, rest] = match
    const block = parseBlockHeader(rest)
    if (block) {
      const blockLines = []
      i++
      while (i < fmLines.length) {
        const nextLine = fmLines[i]
        if (nextLine === '' || /^[ \t]/.test(nextLine)) {
          blockLines.push(nextLine)
          i++
        } else {
          break
        }
      }
      fields[key] = foldBlockLines(blockLines, block.style, block.chomp, block.indent)
    } else {
      const parts = [rest.trim()]
      i++
      while (i < fmLines.length) {
        const nextLine = fmLines[i]
        if (/^[ \t]+\S/.test(nextLine) && !/^[ \t]*#/.test(nextLine)) {
          parts.push(nextLine.trim())
          i++
        } else {
          break
        }
      }
      fields[key] = unquoteScalar(parts.filter(Boolean).join(' '))
    }
  }

  return { fields, bodyLines: lines.slice(endIndex + 1), allLines: lines }
}

function collectMarkdownFiles(skillDir) {
  const files = []
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue
      if (dir === skillDir && entry.name === 'scripts') continue
      const full = join(dir, entry.name)
      let stat
      try {
        stat = entry.isSymbolicLink() ? statSync(full) : null
      } catch {
        continue
      }
      const isDir = entry.isDirectory() || Boolean(stat?.isDirectory())
      const isMd = (entry.isFile() || Boolean(stat?.isFile())) && entry.name.endsWith('.md')
      if (isDir) {
        walk(full)
      } else if (isMd) {
        files.push(full)
      }
    }
  }
  walk(skillDir)
  return files.sort()
}

function formatPath(absPath) {
  const rel = relative(process.cwd(), absPath)
  return rel && !rel.startsWith('..') ? rel : absPath
}

function scanLines(mdFile, lines, loweredForbids, findings) {
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx]
    const lineNo = idx + 1

    for (const pattern of LOCAL_PATH_PATTERNS) {
      pattern.regex.lastIndex = 0
      let match
      while ((match = pattern.regex.exec(line)) !== null) {
        const hit = pattern.group ? match[pattern.group] : match[0]
        findings.push(finding('ERROR', mdFile, 'local-path', `machine-local ${pattern.label} found: ${hit}`, lineNo))
      }
    }

    if (loweredForbids.length > 0) {
      const lowerLine = line.toLowerCase()
      for (const { raw, lower } of loweredForbids) {
        if (lowerLine.includes(lower)) {
          findings.push(finding('ERROR', mdFile, 'forbid', `forbidden term "${raw}" found`, lineNo))
        }
      }
    }
  }
}

function checkSkill(skillDir, skillFile, forbidTerms) {
  const findings = []
  const folderName = basename(skillDir)
  const content = readFileSync(skillFile, 'utf8')
  const parsed = parseFrontmatter(content)

  if (parsed.error) {
    findings.push(finding('ERROR', skillFile, 'frontmatter', parsed.error, 1))
    return { name: folderName, description: null, findings }
  }

  const { fields, bodyLines, allLines } = parsed
  const name = fields.name ?? ''
  const description = (fields.description ?? '').trim()
  const modelInvoked = String(fields['disable-model-invocation'] ?? '').toLowerCase() !== 'true'

  if (!name) {
    findings.push(finding('ERROR', skillFile, 'name', 'missing required frontmatter field "name"'))
  } else {
    if (name.length > MAX_NAME_LENGTH) {
      findings.push(finding('ERROR', skillFile, 'name-length', `name "${name}" is ${name.length} chars (max ${MAX_NAME_LENGTH})`))
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
      findings.push(finding('ERROR', skillFile, 'name-format', `name "${name}" must use lowercase letters, digits, and single hyphens only`))
    }
    if (name !== folderName) {
      findings.push(finding('ERROR', skillFile, 'name-folder', `frontmatter name "${name}" does not match folder name "${folderName}"`))
    }
  }

  if (!description) {
    findings.push(finding('ERROR', skillFile, 'description', 'missing or empty required frontmatter field "description"'))
  } else {
    if (description.length > HARD_DESC_LIMIT) {
      findings.push(finding('ERROR', skillFile, 'description-max', `description is ${description.length} chars (hard limit ${HARD_DESC_LIMIT})`))
    } else if (description.length > WARN_DESC_LIMIT) {
      findings.push(finding('WARN', skillFile, 'description-budget', `description is ${description.length} chars (recommended <= ${WARN_DESC_LIMIT})`))
    }

    if (modelInvoked && !/\buse when\b/i.test(description)) {
      findings.push(finding('WARN', skillFile, 'description-trigger', 'model-invoked skill description lacks a "Use when" trigger phrase'))
    }
  }

  if (bodyLines.length > WARN_BODY_LINES) {
    findings.push(finding('WARN', skillFile, 'body-length', `body is ${bodyLines.length} lines (recommended <= ${WARN_BODY_LINES})`))
  }

  const loweredForbids = forbidTerms.filter(Boolean).map((term) => ({ raw: term, lower: term.toLowerCase() }))
  for (const mdFile of collectMarkdownFiles(skillDir)) {
    const lines = mdFile === skillFile ? allLines : readFileSync(mdFile, 'utf8').split(/\r?\n/)
    scanLines(mdFile, lines, loweredForbids, findings)
  }

  return { name: name || folderName, description: description || null, findings }
}

function parseReadmeEntries(readmePath) {
  const entries = new Map()
  const duplicates = []
  const lines = readFileSync(readmePath, 'utf8').split(/\r?\n/)

  for (let idx = 0; idx < lines.length; idx++) {
    const match = lines[idx].match(/^- \*\*([a-z0-9-]+)\*\*\s+[—–-]\s+(.+)$/)
    if (!match) continue
    const [, name, desc] = match
    const entry = { description: desc.trim(), line: idx + 1 }
    if (entries.has(name)) {
      duplicates.push({ name, line: idx + 1 })
    } else {
      entries.set(name, entry)
    }
  }

  return { entries, duplicates }
}

function checkReadme(readmePath, checkedSkills, checkMissingFromDisk) {
  const findings = []
  const absReadme = resolve(readmePath)
  if (!existsSync(absReadme)) {
    findings.push(finding('ERROR', absReadme, 'readme', 'README file does not exist'))
    return findings
  }

  const { entries, duplicates } = parseReadmeEntries(absReadme)
  const checkedNames = new Set(checkedSkills.map((s) => s.name))

  for (const dup of duplicates) {
    if (checkedNames.has(dup.name) || checkMissingFromDisk) {
      findings.push(finding('ERROR', absReadme, 'readme-duplicate', `duplicate README entry for "${dup.name}"`, dup.line))
    }
  }

  for (const skill of checkedSkills) {
    const entry = entries.get(skill.name)
    if (!entry) {
      findings.push(finding('ERROR', absReadme, 'readme-missing', `missing README catalog entry for skill "${skill.name}"`))
      continue
    }
    if (skill.description !== null && entry.description !== skill.description) {
      findings.push(
        finding('ERROR', absReadme, 'readme-sync', `README entry for "${skill.name}" does not match frontmatter description verbatim`, entry.line),
      )
    }
  }

  if (checkMissingFromDisk) {
    for (const [name, entry] of entries) {
      if (!checkedNames.has(name)) {
        findings.push(
          finding('ERROR', absReadme, 'readme-orphan', `README lists "${name}" but no matching skill directory was found`, entry.line),
        )
      }
    }
  }

  return findings
}

function main() {
  let parsedArgs
  try {
    parsedArgs = parseArgs({
      allowPositionals: true,
      options: {
        readme: { type: 'string' },
        forbid: { type: 'string', multiple: true, default: [] },
        help: { type: 'boolean', short: 'h', default: false },
      },
    })
  } catch (err) {
    console.error(`check-skill: ${err.message}\n\n${usage}`)
    process.exit(64)
  }

  const { values: opts, positionals } = parsedArgs
  if (opts.help || positionals.length === 0) {
    console.error(usage)
    process.exit(opts.help ? 0 : 64)
  }

  const discovery = discoverSkills(positionals)
  const allFindings = [...discovery.findings]
  const checkedSkills = []

  for (const [dir, file] of discovery.skills) {
    const result = checkSkill(dir, file, opts.forbid)
    checkedSkills.push(result)
    allFindings.push(...result.findings)
  }

  if (opts.readme) {
    const checkOrphans = discovery.rootDirs.length > 0 && discovery.rootDirs.length === positionals.length
    allFindings.push(...checkReadme(opts.readme, checkedSkills, checkOrphans))
  }

  let errorCount = 0
  let warnCount = 0
  for (const f of allFindings) {
    if (f.severity === 'ERROR') errorCount++
    else warnCount++
    const loc = f.line ? `${formatPath(f.file)}:${f.line}` : formatPath(f.file)
    console.log(`${loc}: ${f.severity} [${f.rule}] ${f.message}`)
  }

  console.log(`Checked ${checkedSkills.length} skill(s): ${errorCount} error(s), ${warnCount} warning(s)`)
  process.exit(errorCount > 0 ? 1 : 0)
}

try {
  main()
} catch (err) {
  console.error(`check-skill: ${err.message}`)
  process.exit(1)
}
