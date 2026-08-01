# Decisions

## Product boundary

- One person, full-body, one idol-game standing illustration per generated prompt.
- UI accepts only Character and Scene information.
- Output is one complete ChatGPT request text.
- No image-generation API in MVP.
- No cloud database, ZIP, manifest, hash, or bundle re-import in MVP.
- Generated prompt and image are stored in one Google Drive timestamp folder.

## Input structure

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
