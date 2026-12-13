# SciVeyra development roadmap

Plan derived from `SciVeyra_Master_Development_Prompt.md` and an audit of the
current repository. It keeps what already works, closes the gaps that matter
most to scientific trust, and turns the brief into small, testable slices.

Last updated: 2026-12-14

## 1. Audit snapshot

### Stack

| Layer | Current choice |
| --- | --- |
| UI | React 18 + TypeScript 5.6, React Router 7 |
| Build | Vite 6, Tailwind 3, PostCSS |
| Storage | IndexedDB via `idb`, schema version 2 |
| Charts | Plotly (`plotly.js-dist-min`), custom SVG figure composer |
| Documents | `papaparse`, `exceljs`, `mammoth`, `docx`, `jspdf`, `pdfjs-dist` |
| Tests | Vitest, Testing Library, jsdom — 24 files / 218 tests |
| Delivery | Static Netlify build, JSON backups, hand-written service worker |
| CI | GitHub Actions: typecheck, tests, production build |

No server, account system, telemetry, paid API or hosted AI service exists, and
none should be added for the current scope.

### What already works (keep it)

- CSV, TSV, TXT and XLSX import with type inference, missing-value rules,
  50,000-row / 200-column limits and clearly labelled synthetic sample data.
- Graph Studio: Plotly plots, descriptive statistics, confidence intervals,
  regression, outlier checks, interpolation, normalization, config export.
- 3D Graph Studio, Image Studio, Vector Studio, Figure Composer and Diagram
  Studio, all local.
- Reference Finder (OpenAlex, DOAJ, Crossref, Europe PMC, arXiv, Unpaywall,
  Datacite) with a volatile search cache, plus Reference Manager.
- Writing Lab: Markdown/Word import-export, citations, bibliography,
  figure/table numbering, quality scoring, quality-report export.
- Projects, version history, JSON backup/restore, clear-all-data, Feature Tester,
  PWA install and offline shell.
- Error handling, backup exclusions, volatile-cache rules and privacy wording
  are already deliberate.

### Gaps against the brief

| Capability | Status | Notes |
| --- | --- | --- |
| Raw source preservation | Done (1.1) | Original bytes stored in `sourceFiles` up to 32 MB; larger files keep a fingerprint only. |
| SHA-256 provenance | Done (1.1) | `src/lib/integrity.js` hashes imported bytes with Web Crypto; metadata kept on the dataset. |
| Import run / source model | Missing | `Dataset` has `source` as a text label only. |
| Instrument templates | Missing | Import is automatic; no column mapping, units, decimal/date rules, saved templates or confirmation step. |
| Encoding / delimiter / decimal overrides | Partial | Delimiter is detected; no explicit override or encoding warning. |
| Deterministic balances | Missing | No mass, energy, carbon or stoichiometry modules. |
| Units layer | Missing | No unit registry or dimensional checks. |
| Uncertainty | Missing | No Type A/B, combined or expanded uncertainty. |
| Inferential statistics | Missing | No t-tests, ANOVA, non-parametric tests, post-hoc or effect sizes. |
| Assumption diagnostics | Missing | No normality/variance diagnostics feeding test choice. |
| SPC and capability | Missing | No control charts, Cp/Cpk, Pp/Ppk or run rules. |
| Physical figure sizing | Partial | Fixed pixel canvas; no mm/inches, DPI validation or export metadata. |
| Significance brackets | Missing | No link between statistics output and figure annotations. |
| Event history / hash chain | Missing | Version snapshots exist, but not an append-only event model. |
| Report builder / CoA | Partial | Writing Lab exports quality/evidence reports; no project-level report or machine-readable manifest. |
| Offline review bundle | Missing | JSON backup only; no `.sciveyra` container, reviewer view or response import. |
| Thesis/grant presets | Partial | Writing Lab outline templates only; no verified layout presets. |
| CSP and security headers | Missing | `netlify.toml` sets cache/content-type headers but no CSP, frame or referrer policy. |
| Lint / format | Missing | No ESLint or Prettier configuration. |
| Required docs | Partial | README, ARCHITECTURE, DEPLOYMENT, GRAPHING, SECURITY and this roadmap exist; CALCULATIONS, VALIDATION, PRIVACY, DEPENDENCIES, BUNDLE_FORMAT, CHANGELOG do not. |

Two rendering paths use `dangerouslySetInnerHTML`: the Writing Lab preview and
Vector Studio. Both need an explicit audit before a CSP is enforced.

## 2. Decisions to lock before coding

1. **Keep the modular monolith.** No backend, database server, accounts or
   cloud processing. Scientific logic stays in framework-free `src/lib/*.js`
   with JSDoc types, called by UI, tests, reports and future bundle verifier.
2. **Do not restructure the repository.** The brief's sample tree is a target
   shape, not a reason to rewrite. Add modules under the existing `src/lib`
   and `src/features` conventions.
3. **Add stores through a schema migration, not a reset.** Bump
   `SCHEMA_VERSION` to 3 and create `sourceFiles`, `importRuns`, `templates`,
   `analyses`, `reports` and `events` only when their slice lands. Never drop
   user data.
4. **Raw bytes are optional and capped.** Keep the original file for
   fingerprinting and download, but default to a 32 MB per-file cap. Above the
   cap, keep the digest and metadata and say plainly that bytes were not
   stored.
5. **JSON backups stay JSON.** Source bytes are excluded from JSON backups;
   digest metadata is included and the omission is labelled. The `.sciveyra`
   bundle in Phase 5 is where original bytes travel.
6. **Unit handling is a small reviewed registry, not a general maths
   dependency.** A dimension-vector registry with explicit SI conversions is
   easier to audit than pulling in a large expression engine. Revisit only if
   an approved slice needs more.
7. **Statistics are implemented and validated in-house.** Add t/ANOVA/
   non-parametric functions with documented equations and reference cases.
   Do not let a library hide the method or its assumptions.
8. **Do not swap working libraries for their brief equivalents.** Keep Plotly,
   jsPDF, Mammoth and `docx`; add `fflate` for ZIP, `qrcode` for local QR and
   `zod` for manifest/schema validation when those slices arrive. Record every
   licence in `docs/DEPENDENCIES.md`.
9. **Workstation UI inside scientific modules.** The public landing keeps its
   current identity; analysis, import and reporting screens use the calmer,
   dense, light workstation style the brief asks for. Do not tear down the
   landing page.
10. **Honest language is a product feature.** Say "integrity fingerprint
    generated", "checks passed under the stated assumptions" and "supports
    traceability workflows". Never "ISO compliant", "verified data" or "zero
    errors".

## 3. Phase plan

Estimates are focused engineering days for one developer and exclude review
waits. Each slice ships domain logic, tests, UI, docs and a browser smoke check.

### Phase 0 — Hardening (2–3 days)

| Slice | Work | Exit check |
| --- | --- | --- |
| 0.1 | ESLint flat config + Prettier + `lint`/`format` scripts; add lint to CI | CI green, no mass reformat |
| 0.2 | Security headers: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, frame denial. Allow only same-origin, the disclosed scholarly APIs and required `blob:`/`data:` workers | Production preview has zero CSP violations in import, Plotly, PDF worker, image and vector flows |
| 0.3 | Audit the two `dangerouslySetInnerHTML` paths; sanitize or prove parser-generated content is safe | XSS regression test with `<script>`, `onerror`, `javascript:` payloads |
| 0.4 | `docs/SECURITY.md`, `PRIVACY.md`, `DEPENDENCIES.md`, `CHANGELOG.md`; `npm audit` triage | Threat model and licence table reviewed |
| 0.5 | Property-based tests for parsers and numbers (`fast-check`) | Invalid/boundary inputs covered |

**Exit:** the app still builds offline, CI runs lint + typecheck + tests + build,
and security headers do not break real workflows.

### Phase 1 — Provenance and import (4–6 days)

| Slice | Work | Exit check |
| --- | --- | --- |
| 1.1 | Source-file preservation + SHA-256 fingerprint (implemented; smoke-tested) | Same bytes → same digest; edited byte → different digest; UI shows source metadata |
| 1.2 | Import-run record: parser version, app version, warnings, row/column counts, local timestamp | Dataset audit card reconstructs how it was imported |
| 1.3 | Import wizard: preview, delimiter/encoding/decimal/header overrides, explicit column mapping | A semicolon file with decimal commas imports correctly after confirmation |
| 1.4 | Instrument template editor + suggestion: header signature, mapping, units, missing rules, validation rules; never auto-apply an ambiguous match | Save, reload, re-import, confirm; ambiguity asks instead of guessing |
| 1.5 | Figure Composer physical sizing: mm/inches, DPI, pixel dimensions, clipping/overflow validation, metadata JSON + plotted-data CSV | 600 DPI at 180 mm computes the correct pixels; vector claims stay accurate |
| 1.6 | Docs: CALCULATIONS seed, data model and provenance notes | New stores and fields documented |

**Exit:** import a real instrument file, preserve and fingerprint it, map it
with a saved template, and export a correctly sized figure with metadata.

### Phase 2 — Deterministic scientific core (7–10 days)

| Slice | Work | Exit check |
| --- | --- | --- |
| 2.1 | Unit registry + dimensional checks + conversion/format helpers | Incompatible units rejected; round-trip and boundary cases pass |
| 2.2 | Mass balance with system boundary, accumulation/generation terms, tolerance, residual, pass/warn/fail | Reference case matches hand calculation; changing tolerance changes status |
| 2.3 | Energy, carbon and stoichiometry balances, each a separate module | Elemental carbon vs CO₂-equivalent kept distinct; unbalanced equations rejected |
| 2.4 | Uncertainty engine: Type A, Type B, standard, combined, expanded, sensitivity coefficients | Reference calculation within stated tolerance; zero/invalid uncertainty handled |
| 2.5 | Reconciliation workspace UI, calculation steps, assumptions, method/version identifiers | Every result displays inputs, units, formula, assumptions and residual |
| 2.6 | `docs/CALCULATIONS.md` + `docs/VALIDATION.md` reference cases | Each method cites its equation, assumptions and test evidence |

**Exit:** every supported calculation is reproducible from stored inputs,
shows its equation and assumptions, and has independent reference tests.

### Phase 3 — Statistics and QC (7–10 days)

| Slice | Work | Exit check |
| --- | --- | --- |
| 3.1 | Hypothesis tests: independent/Welch/paired t, one-way/Welch ANOVA, Kruskal-Wallis, documented post-hoc with correction, effect sizes, exact p-values | Results match published reference values; paired vs independent is never guessed silently |
| 3.2 | Assumption diagnostics (normality, variance, sample size) and design questionnaire before a test is suggested | A normality test alone never chooses the test |
| 3.3 | Analysis result object with method version, settings, diagnostics, plain-language statement | Same inputs → same result; export includes settings |
| 3.4 | SPC: control charts, control vs specification limits, Cp/Cpk, Pp/Ppk, run rules | Capability output warns on instability, subgrouping and sample adequacy |
| 3.5 | Significance brackets in Figure Composer generated from stored analysis results | Bracket p-value cannot drift from the analysis that produced it |

**Exit:** statistical output is inspectable, correctly qualified and consistent
between panel, export and figure.

### Phase 4 — Integrity and reporting (5–7 days)

| Slice | Work | Exit check |
| --- | --- | --- |
| 4.1 | Append-only event model with previous/current hashes and a verification view | Editing an event breaks the chain visibly; limitations stated in UI |
| 4.2 | Report builder: project/sample metadata, fingerprint, method versions, results, uncertainty, spec status, figures, warnings, approval state | PDF + JSON manifest generated from the same stored objects |
| 4.3 | Integrity seal and optional local QR payload | QR never uploads data; URL use is disclosed |

**Exit:** a report can be checked against its included source digest and
manifest on another device.

### Phase 5 — Bundles, review and presets (5–7 days)

| Slice | Work | Exit check |
| --- | --- | --- |
| 5.1 | `.sciveyra` ZIP container with manifest, canonical data, analysis, figures, reports, events and checksums (`fflate`) | Malformed/oversized bundle rejected safely; no script executes |
| 5.2 | Offline reviewer mode: inspect, recalculate supported analyses, verify hashes, comment, record decision | Review response imports without overwriting the original project |
| 5.3 | Thesis/grant preset engine with source URL, verification date and version | Preset labelled compliant only after the official guideline is checked |

**Exit:** student and reviewer exchange and verify a bundle without an account
or server.

## 4. First slice — source preservation and SHA-256 (implemented)

**Status:** shipped. SHA-256 fingerprinting, source-byte preservation (≤ 32 MB),
the provenance card, backup/restore rules, delete and clear-all cleanup, tests
and docs all landed. See `docs/SECURITY.md` for the limitation wording.

**Why first:** every later claim about provenance, reports, review bundles and
audit depends on knowing exactly which bytes were imported. It is small,
self-contained and immediately visible.

### Data model

```ts
type SourceFile = {
  id: string
  datasetId: string
  name: string
  mime: string
  size: number
  sha256: string          // lowercase hex, 64 chars
  importedAt: string      // local device timestamp, labelled as such
  appVersion: string
  bytesStored: boolean
}

type Dataset = {
  // ...existing fields
  sourceFile?: SourceFile
}
```

Store the blob separately in a new `sourceFiles` store (`{ id, datasetId, mime,
bytes }`) so dataset reads stay cheap. Keep digest metadata on the dataset so
JSON backups retain provenance even though bytes are omitted.

### Implementation checklist

1. `src/lib/integrity.js`
   - `MAX_SOURCE_BYTES = 32 * 1024 * 1024`
   - `async sha256Hex(input)` using `crypto.subtle.digest`, clear error when
     the secure-context API is unavailable.
   - `formatDigest(hex)` for readable display; `describeSource()` for UI.
   - No network, clock, randomness or hidden state.
2. `src/lib/storage.js`
   - `SCHEMA_VERSION = 3`, add `sourceFiles` to `STORES`.
   - Create the store in the `upgrade` path; leave existing records untouched.
   - Do **not** add `sourceFiles` to `HISTORY_STORES` (immutable source bytes
     should not be snapshotted).
   - Backup export: include source metadata, omit blobs and mark the omission.
   - `clearAllData` must remove source bytes too.
3. `src/features/graph-studio/GraphStudio.tsx`
   - Read `file.arrayBuffer()` once; hash it; parse as today.
   - Store bytes when under the cap; otherwise metadata-only with a warning.
   - Catch quota errors and fall back to metadata-only without losing import.
   - Show a "Source file" card: name, size, digest (copyable), local timestamp,
     app version, download-original button, omission/limitation note.
4. Types and docs
   - Extend `src/types.ts`; update README and `docs/ARCHITECTURE.md` storage
     section; add `docs/SECURITY.md` limitation wording.
5. Tests (`tests/integrity.test.js`, plus storage/backup coverage)
   - Known vectors: SHA-256 of `""` and `"abc"`.
   - Same bytes → identical digest; one changed byte → different digest.
   - Cap behaviour and quota fallback.
   - Backup retains digest metadata and excludes blobs.
   - Clear-all removes stored source bytes.

### Acceptance criteria

- Importing a CSV shows a 64-character lowercase SHA-256 digest.
- Re-importing the same file gives the same digest; editing one byte changes it.
- A file over the cap imports with a visible "bytes not stored" notice.
- JSON backup/restore preserves the digest but not the bytes, and says so.
- No network request occurs during import, hashing or display.
- `npm run typecheck`, `npm test`, `npm run build` pass; browser smoke shows no
  console errors.

**Estimate:** 0.5–1 focused day.

## 5. Working agreement for every slice

1. Inspect the current feature before changing it.
2. Put scientific logic in a pure `src/lib` module; keep React out of it.
3. Add tests for known values, boundaries, invalid input and determinism.
4. Include UI, validation, warning text and documentation in the same slice.
5. Run typecheck, tests, production build and a relevant browser smoke check.
6. Report files changed, commands run, evidence and known limitations.
7. Never fake a result, placeholder button, instrument reading or validation.
8. Ask before deleting a working feature, changing a stored format
   destructively, or adding a network dependency.
9. Keep the exact identity: copyright owner and developer
   `Srinath Vatchavari Venkateshan`.
10. Commit only after the tree is clean and no secret, `.env` file, token or
    private key is included.

## 6. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| IndexedDB quota from raw bytes | 32 MB cap, metadata-only fallback, storage estimate, clear/download original controls |
| CSP breaks Plotly, pdf.js or workers | Allow only required `blob:` workers and `data:` images; smoke every studio before enforcing |
| Numerical claims without validation | Reference vectors, documented equations, method versions, explicit assumptions |
| Statistical mistakes from edge cases | Paired/independent confirmation, sample-size and assumption warnings, exact p-values, no silent post-hoc |
| Scope explosion across 11 modules | Ship the phases in order; do not start Phase 2 before Phase 1 exit |
| Landing style vs workstation brief | Keep public landing, apply dense workstation styling inside analysis screens |
| Backup growth | Keep JSON backups metadata-only for sources; use bundles for byte transport |
| Compliance overclaiming | Fixed wording rules in UI, reports and docs; never call a hash scientific proof |
| Dependency licence drift | `docs/DEPENDENCIES.md`, pinned lockfile, review before adoption |

## 7. Immediate next actions

1. Approve or adjust the phase order.
2. Implement slice 1.1 (source preservation + SHA-256) as specified above.
3. Add the Phase 0 lint/format and CSP slices alongside it if CI time allows.
4. After 1.1 lands, run a real CSV through import → digest → backup → restore →
   clear, and record the evidence in `docs/VALIDATION.md`.
5. Then proceed to 1.2–1.4 (import runs, mapping, instrument templates).

Do not start with balances, statistics or bundles. They are higher-risk and
depend on the provenance and import foundation.
