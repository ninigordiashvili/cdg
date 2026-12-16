# Foundation for CDG Syndrome and Autism — website

Next.js 15 (App Router) + styled-components, bilingual (`/ge`, `/en`). Structure mirrors the SIDA project.

```bash
npm install
npm run dev     # http://localhost:3000 → redirects to /ge
npm run build
```

- Texts: `src/dictionary/ge.json`, `src/dictionary/en.json` (same keys in both)
- Links / contacts / bank details: `src/config/site.ts` — empty values are hidden or shown as "coming soon"
- Colors: `src/theme.ts` (logo green + Facebook cover cream/sage)
- Logos: `public/assets/logo/` (extracted from the brand-book PDF)

Pages: home, `/cdg`, `/autism`, `/rare-diseases`, `/about`, `/events`, `/beneficiary`, `/donate`, `/contact`.

## Admin panel (editing texts and events)

Staff sign in at `/admin` to edit every page text (Georgian and English), add/edit/delete
events and, for administrators, manage staff accounts. Edits are stored in the database and
override the built-in texts in `src/dictionary/*.json`; ticking "Restore original" brings back the
built-in text. Saving refreshes the public pages immediately.

### Setup

```bash
cp .env.example .env.local        # set SESSION_SECRET (openssl rand -hex 32)
npm run create-user -- you@example.com "a-long-password" "Your Name" admin
npm run dev                       # then open http://localhost:3000/admin
```

- **Development:** data lives in a local file, `data/cdg.db` (git-ignored).
- **Production:** use a hosted libSQL database such as [Turso](https://turso.tech) and set
  `DATABASE_URL`, `DATABASE_AUTH_TOKEN` and `SESSION_SECRET` in the hosting provider. Create the
  first admin by running `npm run create-user` with the same `DATABASE_URL`/`DATABASE_AUTH_TOKEN`.
- Passwords are stored as scrypt hashes; sessions are signed, HTTP-only cookies valid for 12 hours.
- If the database is unreachable the public site falls back to the built-in texts.
