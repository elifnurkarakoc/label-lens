# Label Lens

Bilingual (tr/en) Next.js 16 PWA: barcode/label → ingredients matched against a local watch list. No backend; data from Open Food/Beauty/Products Facts.

## Commands
- `npm test` (vitest) · `npm run typecheck` · `npm run lint` · `npm run dev`
- Run all three checks before committing.

## Map
- Matching: `src/lib/matching/` — `engine.ts` (matchWatchList), `traces.ts` (may-contain / içerebilir scope), `normalize.ts` (tr/en/flexible case folding), `verdict.ts`
- Presets (gluten, lactose, …): `src/data/presets.ts`
- API fetch + mapping: `src/lib/api/` (`products.ts`, `map-product.ts`)
- Parsing (barcode, ingredients, fibers): `src/lib/parsing/`
- UI strings: `messages/tr.json`, `messages/en.json` · Routes: `src/app/[locale]/`
- Tests: `tests/` (`helpers.ts` has `watchItem`, `foodInput`)

## Rules
- Turkish text: always handle dotted İ/ı via `normalize.ts` foldings, never plain `toLowerCase`.
- Traces: a comma-separated ingredient list must never be marked as traces; "içerebilir" scope = after last comma in sentence, or from "eser/iz miktarda".
- Matching changes need a test in `tests/matching.test.ts`.
