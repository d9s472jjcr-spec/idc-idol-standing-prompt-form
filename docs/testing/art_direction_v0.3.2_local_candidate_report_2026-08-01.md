# Art Direction v0.3.2 Local Candidate Browser Report

- Date: 2026-08-01
- Target: local static server at `http://127.0.0.1:4176/`
- Version under test: `idol-standing-style-v0.3.2-art-direction`
- Source SHA-256 (LF-normalized): `98db360148361aa42e9f07683876cd08a43202e2287b7459c8537f2d3fda7a7f`
- State at test time: `candidate / representative image QA failed / publication blocked`

## Result

PASS. The v0.3.2 candidate preserved the four-page, 22-input form and generated the expanded body/color Prompt with 27 post-generation QA checks.

| Check | Result | Evidence |
|---|---|---|
| Header and footer version labels | PASS | `v0.3.2-art-direction` and `Style v0.3.2` rendered |
| Page structure | PASS | Four tabs: face/eyes/skin/hair, body/outfit, scene, generate |
| Required input count | PASS | Progress changed from `0 / 22` to `22 / 22` through visible UI controls |
| Prompt area boundary | PASS | Preview and QA hidden on input pages; shown only after generation on Generate page |
| Prompt version block | PASS | `idol-standing-style-v0.3.2-art-direction` appeared in STYLE LOCK and SELECTED ART DIRECTION |
| Major body indicators | PASS | 5.7〜6.2H, 16〜18%, shoulder 1.20〜1.35, lower body 48〜54%, hand 0.30〜0.40H present |
| Selected supplements | PASS | Body/outfit-illusion line once; color/lighting line once |
| Light-hair and brown-skin protection | PASS | Both conditional clauses present in generated Prompt |
| Post-generation QA | PASS | 27 unique checkbox items rendered and revealed after generation |
| External-storage boundary | PASS | No `SAVE`, Google Drive, or historical artifact-folder instruction in Prompt |
| Copy action | PASS | The page reported `クリップボードへコピーしました。` after the awaited copy path |
| Input-change invalidation | PASS | Prompt cleared, QA hidden, Copy/TXT disabled after changing eye size |
| 390px responsive layout | PASS | Browser inner width 390px; document horizontal overflow 0px; preview stacked below Generate panel |
| Console errors | PASS | 0 error-level browser log entries |

## Prompt observation

The final-source default input produced an 8,624-character Prompt. The generated Prompt contained two version occurrences, one for STYLE LOCK and one for SELECTED ART DIRECTION, as designed. It also contained the 6.2H high-height gate, reverse-light opacity rule, and no-Drive boundary.

## Compatibility observations

- `idspf:v0.2:form-state` retained the 22 selections across a local page reload.
- The basic-information page did not reappear.
- Existing underwear safety code remains covered by static regression; this browser pass did not alter its forced values or blocked youthful option.
- The local static server helper is `scripts/serve-local.mjs` and does not add a runtime dependency to GitHub Pages.
