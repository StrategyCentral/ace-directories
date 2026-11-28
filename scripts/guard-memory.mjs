#!/usr/bin/env node
/*
  Memory-leak guard. Runs before every build (npm "prebuild"), so Railway
  refuses to deploy code that reintroduces a known leak.

  Rule 1: supabase-js createClient() may only be called in the files listed in
  ALLOWED. A client built per request leaks ~8.5 KB of heap per call on a
  long-running Node server (found in the Hub, Nov 2026: $14/mo of RAM). Import
  the shared client instead.

  Rule 2 (Next.js only): if next.config sets no cacheMaxMemorySize, ISR pages
  pile up in RAM as crawlers walk the sitemap (ald, Nov 2026: 12 GB, $46/mo).

  Escape hatch for a genuine one-off (a script that exits): put
  "guard-memory: allow" on the same line.
*/
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = process.cwd()
const cfg = existsSync(join(ROOT, 'guard-memory.json'))
  ? JSON.parse(readFileSync(join(ROOT, 'guard-memory.json'), 'utf8'))
  : {}
const ALLOWED = new Set(cfg.allowedClientFiles ?? ['src/lib/db.ts', 'src/lib/supabase.ts'])
const SCAN = cfg.scanDirs ?? ['src', 'app', 'lib', 'pages']
const SKIP = /node_modules|\.next|dist|build|\.test\.|\.spec\./

const problems = []
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (SKIP.test(p)) continue
    const st = statSync(p)
    if (st.isDirectory()) walk(p)
    else if (/\.(m?[jt]sx?)$/.test(name)) check(p)
  }
}
function check(p) {
  const rel = relative(ROOT, p)
  const src = readFileSync(p, 'utf8')
  if (!/@supabase\/(supabase-js|ssr)/.test(src)) return
  src.split('\n').forEach((line, i) => {
    if (/\bcreate(Server|Browser)?Client\s*\(/.test(line) && !line.includes('guard-memory: allow') && !ALLOWED.has(rel)) {
      problems.push(`${rel}:${i + 1}  creates a Supabase client outside ${[...ALLOWED].join(', ')}. Import the shared client instead.`)
    }
  })
}
for (const d of SCAN) if (existsSync(join(ROOT, d))) walk(join(ROOT, d))

const nextCfg = ['next.config.ts', 'next.config.mjs', 'next.config.js'].map((f) => join(ROOT, f)).find(existsSync)
if (nextCfg && cfg.requireCacheMaxMemorySize !== false) {
  if (!/cacheMaxMemorySize/.test(readFileSync(nextCfg, 'utf8'))) {
    problems.push(`${relative(ROOT, nextCfg)}  has no cacheMaxMemorySize. Set it (e.g. 64 * 1024 * 1024) so ISR pages cannot fill the container's RAM.`)
  }
}

if (problems.length) {
  console.error('\nguard-memory: build stopped, this code would leak memory on Railway.\n')
  for (const m of problems) console.error('  ' + m)
  console.error('\nSee scripts/guard-memory.mjs for why. Do not delete the guard to get past it.\n')
  process.exit(1)
}
console.log('guard-memory: ok')
