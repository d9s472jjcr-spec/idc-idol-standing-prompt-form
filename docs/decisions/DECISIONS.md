# Decisions

## Product boundary

- One person, full-body, one idol-game standing illustration per generated prompt.
- UI accepts only Character and Scene information.
- Output is one complete ChatGPT request text.
- No image-generation API in MVP.
- No cloud database, ZIP, manifest, hash, or bundle re-import in MVP.
- Generated prompts can be copied or downloaded locally as timestamped TXT files.
- Google Drive saving is not part of the product; generated prompts do not contain a `SAVE` block or external-storage instructions.

## Input structure

### UI pages

- The form has exactly four pages: Face / eyes / skin / hair, Body / outfit, Scene, and Generate.
- There is no separate basic-information or introduction page.
- Prompt preview, generation controls, copy, TXT download, and post-generation QA are visible only on the Generate page.
- Grouping fields into pages does not change the 22 required inputs, Master data, saved input shape, or prompt order.

### Character

- Face / eyes / skin
- Hair
- Body
- Outfit

### Scene

- Expression
- Pose
- Background
- Lighting

### Fixed, not user-selectable

- One subject
- Full-body framing
- Idol-game standing illustration purpose
- Style block
- Quality constraints
- Negative constraints
- Outfit silhouette, decoration, accessories, and footwear

## Character Master principles

- Include only traits that function as beauty or cuteness in an idol-game character design.
- Do not include negative defect wording.
- Do not choose an option count before identifying necessary options.
- Prefer options that image generation can distinguish.
- Avoid unjustified field splitting.
- Use single-select inputs only.

## Adopted character fields

- Face impression: 5
- Face shape: 3
- Eye shape: 3
- Eye size: 3
- Eye corner: 3
- Iris color: 10
- Skin tone: 3
- Hair color: 25
- Hairstyle silhouette: 7
- Bangs: 6
- Hair length: 3
- Hair texture: 4
- Height: 3
- Body type: 3
- Bust: subtle / standard / full
- Hips: subtle / standard / full
- Outfit category: 8
- Outfit primary color: 14

## Excluded from Character MVP

- Eyebrows
- Nose
- Mouth
- Independent accessory input
- Secondary outfit color
- Independent outfit silhouette
- Decoration amount or decoration type
- Independent footwear input

## Scene

- Expression: 10
- Pose: 29
- Background: 10
- Lighting: 4
- Framing is fixed to full body.

## Underwear category

- 20 years or older adult woman only.
- General opaque underwear, non-sexual clothing-reference presentation.
- Youthful face impression is blocked.
- Expression is limited to neutral or gentle smile.
- Pose, background, and lighting are forced to basic standing, white background, and bright studio light.
- Provocative posing, emphasis on breasts or buttocks, transparency, undressing, clothing displacement, fetishistic or sexual staging are prohibited.

## Art Direction v0.3

- State is `adopted / published / representative image QA pending`.
- Selected Character Master and Scene Master values remain authoritative.
- The adopted version keeps one subject, full-body framing, the existing 22 required inputs, and `idspf:v0.2:form-state`.
- Universal drawing rules belong to STYLE LOCK.
- Expression, pose, background, lighting, and outfit-specific rules belong to a deterministic `SELECTED ART DIRECTION` block.
- Missing or unknown option mappings fail closed during initialization and regression validation.
- Post-generation QA is a manual review aid; completing checks does not adopt or publish an image.
- Cropped full-body framing, multiple subjects, and unselected weather, wetness, or materials remain outside the standing-form scope.

## Art Direction v0.3.1

- State is `adopted / published / representative image QA passed`.
- v0.3.1 is an immutable additive version; v0.3 remains available and unchanged.
- Product scope stays at one character, complete full-body framing, 22 inputs, 10 expressions, 4 lighting options, and the existing Master/storage compatibility boundary.
- The correction is limited to eye geometry, upper eyelashes, nose rendering, and their manual QA checks.
- Upper lashes are treated as one colored graphic mass integrated with the upper lid, with weight concentrated in the outer third.
- Nose depiction follows the selected light: a small rounded-triangle or leaf-shaped light mark plus restrained warm modeling, or a compact warm dot/short line under flat light.
- Three fixed representative cases and their exact prompts are versioned in the repository.
- Publication requires all three images to pass the 20-item manual QA; all three passed on the first generation.

## Art Direction v0.3.2

- State is `candidate / representative image QA failed / publication blocked`.
- v0.3.2 is an immutable additive version; v0.3 and v0.3.1 remain unchanged historical regressions.
- The selected height, body type, bust, hips, skin tone, hair color, iris color, outfit, background, and lighting remain authoritative; common style rules must not normalize all characters into one body or palette.
- The base body uses a compact 5.7〜6.2H range. The full numeric proportion table belongs to the specification and post-generation QA, while generated Prompts include only the five major body indicators.
- A support-leg pelvic shift, counterbalanced torso and head, relaxed knee or ankle, and a loose S-curve define the shared standing posture.
- Outfit proportion adjustments are deterministic by the existing eight categories and may not introduce unselected layers, materials, or accessories.
- High-key color design uses two to three principal color families, chromatic darks, limited high-saturation accents, and large readable shadow shapes. Selected saturated base colors remain authoritative and are not mechanically desaturated to meet an area ratio.
- The existing 20 manual checks remain, with four body-measurement checks and three color-design checks added for a total of 27.
- Publication requires three fixed representative cases to pass all 27 checks, including image-derived body measurements and color hierarchy review.
- The final source and exact Prompt fixtures were each sampled three times per representative case without suffixes, references, edits, crops, or resizes. All retained diagnostics passed the 23 qualitative rendering/color checks, but every case failed at least one numeric body-proportion group; publication is therefore blocked.
- Failed image evidence is retained to prevent a later Draft, PR, or Pages deployment from being mislabeled as adopted or published.
- Prompt and image evidence stays in the repository. Google Drive folder creation or upload instructions are not part of the workflow.

## Storage boundary

- The form retains browser-local input persistence and timestamped local Prompt TXT download.
- It does not request Google Drive folder creation, Prompt upload, or image upload.
- Historical test reports and v0.3 specifications may still describe the former `SAVE` block as past behavior; they are not current product instructions. v0.3.1 representative Prompt fixtures are normalized to the current storage-free format.
- v0.3.2 representative Prompt fixtures likewise contain no `SAVE` block, Google Drive folder, or upload instruction.
