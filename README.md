# Label Lens — Ingredient Detective

A bilingual (Turkish / English) progressive web app that checks the ingredients of food, cosmetics, household products and clothing against a personal **watch list**. It is built to be used one-handed in front of a supermarket shelf: scan a barcode or photograph a label, and get an answer in about three seconds.

- No accounts, no sign-up, no tracking cookies. All personal data lives in the browser (`localStorage`).
- No backend or database of our own: Next.js Server Components + ISR, and the Open Food Facts family of APIs.
- Public pages are server-rendered and indexable; personal results are added on the client.

## Screenshots

| Home | Product verdict | My list | Clothing label | Dark theme |
|---|---|---|---|---|
| <img src=".github/screenshots/home-tr.png" width="180" alt="Home page in Turkish"> | <img src=".github/screenshots/product-verdict.png" width="180" alt="Product page with an avoid verdict for gluten"> | <img src=".github/screenshots/my-list.png" width="180" alt="My list with presets"> | <img src=".github/screenshots/clothing-label.png" width="180" alt="Clothing label fibre breakdown"> | <img src=".github/screenshots/dark-theme.png" width="180" alt="Product page in dark theme"> |

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict |
| Styling | Tailwind CSS v4 (CSS-first tokens in `src/app/globals.css`) |
| i18n | `next-intl` 4 with localized pathnames and locale detection in `src/proxy.ts` |
| Barcode | `@zxing/browser` (works on iOS Safari; `BarcodeDetector` is not used) |
| OCR | `tesseract.js` 7 with `tur+eng`, dynamically imported on the label page only |
| Validation | `zod` |
| Client state | `zustand` + `persist` (watch list and history only) |
| Guides | MDX via `@next/mdx` with frontmatter (`remark-frontmatter`, `remark-mdx-frontmatter`, `remark-gfm`) |
| Tests | `vitest` |
| Deploy | Netlify with `@netlify/plugin-nextjs` (ISR and proxy/middleware supported) |

## Getting started

Requires Node.js 20.9 or newer (Netlify builds with Node 22).

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000 → redirects to /tr or /en
```

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run dev:https` | Development server over HTTPS (needed for the camera, see below) |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Unit tests |
| `npm run icons` | Regenerates PNG/ICO icons from `public/icons/icon.svg` |

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://label-lens-ai.netlify.app` | Canonical origin. Every absolute URL (canonical, hreflang, sitemap, Open Graph, JSON-LD) is derived from it. |

### Testing the camera on a phone

Browsers only expose the camera over HTTPS (or `localhost`). Two options:

1. **Local HTTPS:** `npm run dev:https` starts Next.js with a self-signed certificate. Open `https://<your-computer-ip>:3000` on a phone in the same network and accept the certificate warning.
2. **Netlify deploy preview:** push a branch or open a pull request; the preview URL is served over HTTPS.

## Deploying to Netlify

1. Create a new site from the Git repository.
2. Netlify reads `netlify.toml`: publish directory `.next`, Node 22 and the `@netlify/plugin-nextjs` plugin. The build command runs lint, typecheck and tests before `npm run build`, so a failing check fails the deploy and the previous version stays live.
3. Optional: set `NEXT_PUBLIC_SITE_URL` in **Site configuration → Environment variables**. The default already matches the production URL (`https://label-lens-ai.netlify.app`), so this is only needed for a custom domain.
4. Deploy. ISR pages (product pages) and the locale proxy run as Netlify Functions / Edge Functions automatically.

## Architecture

```
src/
  app/
    [locale]/            pages (home, product, guide, about, scan, read-label, my-list)
    og/route.tsx         dynamic Open Graph images (next/og, 1200×630)
    manifests/[locale]/  localized PWA manifests
    sitemap.ts, robots.ts
  components/            UI, grouped by feature
  content/guides/        MDX guides (tr/, en/), slug registry and loader
  data/presets.ts        ready-made watch-list presets
  i18n/                  routing, navigation, request config
  lib/
    api/                 Open Facts fetching (server only), Zod schemas, mapping
    matching/            pure matching engine, verdicts, E-numbers, preset merging
    parsing/             barcode validation, fibre and certification parsing, text cleanup
    seo/                 metadata, hreflang, JSON-LD, OG helpers
  store/                 zustand stores (watch list, history)
  proxy.ts               next-intl locale detection and localized routing
messages/                tr.json, en.json — every UI string
public/                  icons, favicon, service worker
tests/                   vitest suites
```

### Server / client split

| Rendered on the server | Rendered on the client |
|---|---|
| Home, product, guide and about pages; ingredients text; tags; JSON-LD; metadata | Verdict card, highlights, history, watch list, camera, OCR |

**Why:** search engines and first paint get the neutral, public content (product name, ingredients, allergens, additives) straight from the server. The verdict depends on the user's private list, which never leaves the browser, so it is computed after hydration. The verdict card has a reserved minimum height and a skeleton, so it doesn't cause layout shift. The ingredients text is rendered on the server as plain text and the same text is re-rendered with highlights once the list is loaded.

### Product data flow

1. The barcode is validated (EAN-8, EAN-13, UPC-A with check digit). Invalid → `notFound()`.
2. Open Food Facts → Open Beauty Facts → Open Products Facts are queried in order, with `User-Agent: LabelLens/1.0 (+repo URL)` and `revalidate: 86400`. The first hit decides the category (food / beauty / household).
3. The response is validated with Zod and mapped to our own `Product` type, preferring `_tr` / `_en` fields for the page language and recording which language is shown.
4. Product pages are ISR (`generateStaticParams` returns `[]`, pages are generated on demand and revalidated daily).

| State | HTTP | Indexed |
|---|---|---|
| Invalid barcode format | 404 | no |
| Not found in any source | 404 | no |
| Found, no ingredients text and no tags | 200 | no (`noindex`) |
| Found with content | 200 | yes |
| Upstream network error / 5xx | 500 (see assumptions) | no |

## i18n

- Locales `tr` (default) and `en`, always prefixed (`/tr/...`, `/en/...`).
- Localized pathnames are declared in `src/i18n/routing.ts` (`/tr/urun/[barcode]` ↔ `/en/product/[barcode]`, `/tr/rehber` ↔ `/en/guide`, …). Folder names under `app/[locale]` use the English internal paths.
- `/` is redirected by `src/proxy.ts` based on the `NEXT_LOCALE` cookie, then `Accept-Language`, defaulting to `/tr`.
- The header language switcher links to the same page in the other language. Barcodes are kept; guide slugs are translated through the registry in `src/content/guides/registry.ts`. The choice is stored in the `NEXT_LOCALE` cookie for one year.
- All UI text is in `messages/tr.json` and `messages/en.json`; a test enforces identical keys.

## Matching rules (summary)

Implemented in `src/lib/matching` as pure functions, fully covered by tests.

- **Two sources:** ready-made presets (`src/data/presets.ts`) and the user's own items. Every item carries Turkish *and* English terms, and both are always searched, whatever the UI language.
- **Taxonomy tags:** Open Food Facts tags such as `en:gluten` or `en:e621` are compared with allergen, ingredient and additive tags; `traces_tags` hits count as traces.
- **Normalisation:** NFC; separators (`_`, `*`, brackets, punctuation) become word boundaries; text is lowercased both with Turkish rules (`İ→i`, `I→ı`) and English rules, and both variants are compared. No accent folding, except the optional "flexible matching" switch on the OCR page.
- **Word boundaries:** a term must start at the beginning of a word; the end is free for Turkish suffixes (`buğday` matches `buğdayın`). Terms of three letters or fewer must match a whole word. `excludeTerms` suppress matches that fall inside a known look-alike (`malt` in `maltodekstrin`, `butter` in `cocoa butter`, `gluten` in `glutensiz`).
- **Traces:** matches after "eser miktarda", "iz miktarda", "may contain", "traces of", "produced in a facility" (up to the end of the sentence), and in the clause before "içerebilir", become `traces`. Their effective severity is always `caution`.
- **Verdict:** `avoid` › `caution` › `no-match` (content exists) › `unknown` (no text and no tags) › `empty-list` (no active item for the product's category). The words safe / harmful / healthy are never used.
- **Preset versions:** presets have a `version`. On upgrade the user's own terms are kept, newly added preset terms are merged in, and preset terms the user deleted are not brought back.

## SEO decisions

- `generateMetadata` on every page: localized title (`%s | Label Lens`), description, canonical and `hreflang` (`tr`, `en`, `x-default → /tr`) built from `NEXT_PUBLIC_SITE_URL`.
- Product titles follow "{Product} ({Brand}) ingredients & additives"; descriptions are generated from the first ~155 characters of the ingredients.
- `sitemap.xml` lists home, guide index, all guides and about in both languages with alternates. Product pages are not listed; they are discovered through internal links from guides and the home page.
- `robots.txt` allows everything; private or utility pages use `<meta name="robots" content="noindex">` instead of `Disallow`.
- JSON-LD: `WebSite` + `WebApplication` site-wide, `BreadcrumbList` on product, guide and about pages, `Article` on guides. No `Product` schema is emitted, to avoid incomplete structured data.
- Dynamic OG images via `next/og` for products, guides and other pages.
- One `h1` per page, `<html lang>` per locale, fonts via `next/font` with `display: swap`, images via `next/image`, ZXing and Tesseract loaded only on their own pages.

## PWA

- Localized manifests at `/manifests/tr` and `/manifests/en` with any-purpose and maskable icons.
- `public/sw.js` precaches the `/tr` and `/en` shells together with the static chunks they reference, serves `/_next/static` cache-first and navigations network-first, falling back to the cached page or the locale shell when offline. It only registers in production builds.

## Assumptions (Varsayımlar)

Decisions made where the specification was silent:

1. **`proxy.ts` instead of `middleware.ts`.** Next.js 16 renamed the middleware file convention to `proxy`; behaviour is the same and Netlify supports it.
2. **HTTP status for upstream errors is 500, not 503.** In the App Router an error boundary cannot set a custom status code. `error.tsx` shows the "temporarily unavailable" message with a retry button and `noindex`; stale ISR pages keep being served if a revalidation fails.
3. **Shorter cache for "not found".** Fetch-level `revalidate` must be chosen before the response is known, so when no source has the product, the primary source is queried once more with `revalidate: 3600`. This lowers the page's revalidation to one hour (Next.js only stores successful responses in the data cache, so this costs one extra request per regeneration).
4. **Product 404 page.** A segment-level `not-found.tsx` is not used for ISR product routes in Next.js 16, so `app/[locale]/not-found.tsx` detects product URLs and shows the product-specific view ("invalid barcode" + manual entry, or "photograph the label" + "add to Open Food Facts").
5. **Preset labels and notes live in `messages/*.json`** (`Presets.<id>`) rather than in `presets.ts`, to honour the "no UI text in code" rule. `presets.ts` holds ids, versions, categories, terms, excludes and tags.
6. **Extra preset terms and exclusions.** Besides the examples in the spec, presets include obvious synonyms (e.g. `kuskus`, `krema`, `tereyağı`, `esans`) and "free-from" exclusions (`glutensiz`, `laktozsuz`, `fragrance free`, `kokusuz`, …) so that claims such as "gluten free" are not reported as matches.
7. **Short terms need whole words.** Terms of three letters or fewer (`soy`, `DEP`, `DBP`, `rye`) must match a whole word to avoid false positives such as `soy` in `soyulmuş`.
8. **"İçerebilir" is verb-final in Turkish**, so the clause *before* it (back to the previous `.`, `;`, `:` or line break) is treated as traces, as well as anything after it. If there is no such boundary, only the part after the last comma is used, which errs towards over-warning rather than under-warning.
9. **`empty-list` is per category.** The verdict is "Set up your list" when no *active item applies to the product's category* (e.g. only food items are active and a shampoo is scanned), not only when the whole list is empty.
10. **One match per item.** When an item appears both as an ingredient and as a trace, the ingredient occurrence wins (full severity).
11. **E-numbers** are added to the `additives-custom` preset (which is switched on automatically) as both a term (`e621`) and a tag (`en:e621`). Letter and Roman-numeral sub-classes are kept (`E150a → e150a`, `E322(i) → e322i`).
12. **Fibre totals.** A label is considered complete when the percentages add up to a multiple of 100, so multi-part labels ("Shell: 100% … Lining: 100% …") don't trigger the warning. Common German, French, Spanish and Italian fibre names are recognised, and typical OCR digit errors (`1OO%`, `%9S`) are repaired.
13. **History** keeps the 50 most recent product pages and label checks; revisiting a product moves it to the top instead of duplicating it. It is shown on the home page (last 5) and on My list (all).
14. **OCR assets.** Tesseract worker, core and `tur`/`eng` language data are loaded from the jsDelivr CDN on first use (tesseract.js defaults). Images are downscaled to 2000 px and converted to greyscale before recognition. Nothing is uploaded to our servers.
15. **OG image fonts** are fetched from Google Fonts at render time (subset to the text) so Turkish characters render correctly; if that fails, the default font is used. Images are cached for a week.
16. **Time zone** for date formatting is fixed to `Europe/Istanbul` for deterministic output.
17. **Theme** follows `prefers-color-scheme` by default; the header button cycles system → light → dark and the choice is stored in `localStorage`.
18. **Product names keep their original casing** on product pages, since their language is unknown and CSS uppercasing would apply Turkish dotted-İ rules to English names.
19. **`NEXT_PUBLIC_SITE_URL` default** is `https://label-lens-ai.netlify.app`, the production Netlify site.

## To do (Yapılacaklar)

- [ ] **Content review:** the six guides in `src/content/guides/{tr,en}` are first drafts written by the agent and must be reviewed by the project owner before launch.
- [ ] Add the site to **Google Search Console** and submit `https://<domain>/sitemap.xml`.
- [ ] If a custom domain is connected, update **`NEXT_PUBLIC_SITE_URL`** in Netlify and redeploy.
- [ ] Add screenshots to this README.

## Data and licence

Product data © Open Food Facts, Open Beauty Facts and Open Products Facts contributors, available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Images are licensed under CC BY-SA. Every product page links back to its source.

The application code is MIT-licensed (see `LICENSE`).

This app does not give medical advice. The data is community-sourced and may be incomplete or inaccurate.
