# Art Direction v0.3.1 Representative Image QA

- Version: `idol-standing-style-v0.3.1-art-direction`
- Date: 2026-08-01
- Result: **PASS (3 / 3 cases, first generation)**
- Scope: eye geometry, upper eyelashes, nose rendering, and the complete 20-item post-generation checklist
- Storage: each representative Prompt fixture and its generated PNG are stored together in this directory
- Storage note: the Prompt fixtures were normalized after the storage-policy change by removing only the former `SAVE` block; all image-generation instructions used for QA remain unchanged

## Representative cases

| Case | Coverage | Prompt | Image | Result |
|---|---|---|---|---|
| 01 | cute / round face / large round drooping blue eyes / full smile / wave / soft natural light | `case-01_prompt.txt` | `case-01_image.png` | PASS |
| 02 | beautiful / oval face / small narrow upturned green eyes / serious / slight twist / idol-stage light | `case-02_prompt.txt` | `case-02_image.png` | PASS |
| 03 | mature / oval face / standard almond brown eye / wink / hand on cheek / warm sunset | `case-03_prompt.txt` | `case-03_image.png` | PASS |

All three images contain exactly one character and keep the complete figure from the top of the head through the soles of the shoes inside the frame.

## Focused v0.3.1 findings

### Eye geometry

- Case 01 preserves a large, round, slightly drooping eye opening. The iris occupies most of the opening while retaining readable sclera.
- Case 02 preserves the selected small, narrow, upturned eye instead of enlarging it into a generic cute eye.
- Case 03 preserves the open eye and closed wink as different structures; the open iris, sclera, and upper lid remain connected.

### Upper eyelashes

- Each open eye uses a colored upper-lid/upper-lash mass that begins thinner near the inner corner and gains weight toward the outer third.
- Lash tips are grouped at the outer corner instead of being distributed as many realistic individual hairs.
- The closed wink in Case 03 remains a smooth, readable dark arc rather than disappearing into a thin line.

### Nose rendering

- Cases 01 and 02 use a small, soft light mark with restrained warm modeling and no explicit nostrils or nose bridge.
- Case 03 uses a compact warm-light leaf/short highlight that follows the sunset illumination and remains integrated with the face.
- No case shows a large sticker-like white triangle, paired nostrils, or a realistic outlined nose.

## 20-item checklist

| QA item | Case 01 | Case 02 | Case 03 |
|---|---:|---:|---:|
| `face-shape` | PASS | PASS | PASS |
| `expression` | PASS | PASS | PASS |
| `eye-geometry` | PASS | PASS | PASS |
| `iris` | PASS | PASS | PASS |
| `upper-lash` | PASS | PASS | PASS |
| `nose-rendering` | PASS | PASS | PASS |
| `warmth` | PASS | PASS | PASS |
| `weight` | PASS | PASS | PASS |
| `twist` | PASS | PASS | PASS |
| `hands` | PASS | PASS | PASS |
| `follow-through` | PASS | PASS | PASS |
| `silhouette` | PASS | PASS | PASS |
| `wrinkles` | PASS | PASS | PASS |
| `materials` | PASS | PASS | PASS |
| `decoration` | PASS | PASS | PASS |
| `linework` | PASS | PASS | PASS |
| `shadow-color` | PASS | PASS | PASS |
| `focus` | PASS | PASS | PASS |
| `full-body` | PASS | PASS | PASS |
| `depth` | PASS | PASS | PASS |

## Adoption conclusion

The three representative outputs cover the principal eye-size extremes, different eye shapes and corners, open-eye, full-smile, serious, and wink behavior, and three different lighting environments. The v0.3.1 face-rendering correction is therefore accepted for publication without a second generation attempt. This QA supports the version-level art direction; it does not adopt any representative image as a canonical character identity.
