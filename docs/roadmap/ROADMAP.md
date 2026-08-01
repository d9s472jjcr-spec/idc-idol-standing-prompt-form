# Roadmap

## Goals

1. Create an independent input form specialized for idol-game full-body standing illustrations.
2. Generate one self-contained prompt that users can paste into ChatGPT for image generation.
3. Let users copy the actual prompt or download it as a timestamped local TXT file.

## MVP completion criteria

- [x] Independent repository exists.
- [x] Character Master and Scene Master exist.
- [x] Master-driven UI renders.
- [x] Required input validation works.
- [x] One ChatGPT prompt is generated.
- [x] Prompt can be copied.
- [x] Timestamped `prompt.txt` can be downloaded.
- [x] Underwear category applies adult, non-sexual safety constraints.
- [x] Browser end-to-end test is completed.
- [x] Prompt output is reviewed with representative character cases for v0.3.1.
- [x] GitHub Pages or equivalent static hosting is enabled.
- [x] Google Drive save workflow is removed from the product scope.

## Art Direction v0.3

- [x] Standing-compatible adoption boundary is documented.
- [x] Fixed STYLE LOCK v0.3 is implemented and published.
- [x] All 61 expression, pose, background, lighting, and outfit options have deterministic direction mappings.
- [x] Post-generation QA contains 17 manual checks.
- [x] Character / Scene Master versions, 22 required inputs, and the v0.2 storage key remain compatible.
- [x] Input UI is grouped into four pages and Prompt controls are limited to the Generate page.
- [x] Local browser regression is completed.
- [ ] Representative generated images are reviewed.
- [x] PR #2 is squash-merged and GitHub Pages publication is complete.

## Later work

- Improve the fixed idol-game standing illustration style block from representative image tests.
- Add category-specific outfit prompt tuning.
- Add regression tests for all Master options.
- Do not add event CG, live shot, three-view, or character identity reproduction to MVP.

## Art Direction v0.3.1

- [x] Add an immutable v0.3.1 while retaining v0.3.
- [x] Correct eye geometry, upper eyelashes, and nose rendering.
- [x] Expand post-generation QA from 17 to 20 checks.
- [x] Preserve the 22-input and 61-option compatibility boundary.
- [x] Pass local browser regression at desktop and 390px.
- [x] Generate and retain three representative prompt/image pairs.
- [x] Pass all representative images against the 20-item checklist.
- [x] Merge the implementation and verify GitHub Pages.
- [x] Record v0.3.1 as adopted and published after live verification.

## Art Direction v0.3.2

- [x] Add an immutable v0.3.2 while retaining v0.3 and v0.3.1.
- [x] Add the compact body-proportion, S-curve posture, and outfit-illusion rules.
- [x] Add the high-key palette, value hierarchy, material, and lighting rules.
- [x] Preserve the 22-input and 61-option compatibility boundary.
- [x] Expand post-generation QA from 20 to 27 checks.
- [x] Pass local browser regression at desktop and 390px.
- [x] Generate and retain three representative prompt/image pairs with exact Prompt provenance.
- [ ] Pass all representative images against the 27-item checklist. Blocked at 0 / 3 after three attempts per case.
- [ ] Merge the implementation and verify GitHub Pages.
- [ ] Record v0.3.2 as adopted and published only after live verification.
