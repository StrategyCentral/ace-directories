@AGENTS.md

## Memory rules (Railway bills every GB of RAM)
- Never call supabase-js `createClient()` outside `src/lib/supabase.ts`. Use `db()`. A client per call leaks ~8.5 KB each time (Hub, Nov 2026).
- Keep `cacheMaxMemorySize` in `next.config.mjs`. ISR pages crawled from the sitemap filled 12 GB on 18 to 26 Nov 2026 without it.
- Firm and practice pages must stay cacheable (no `cookies()`/`headers()` in the page) so Cloudflare serves crawlers, not Railway.
- `npm run build` runs `scripts/guard-memory.mjs` first and fails on a breach. Fix the code; never remove the guard.
