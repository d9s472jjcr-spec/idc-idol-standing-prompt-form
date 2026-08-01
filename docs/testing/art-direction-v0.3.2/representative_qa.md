# Art Direction v0.3.2 Representative Image QA

- State: `representative QA failed / publication blocked`
- Version: `idol-standing-style-v0.3.2-art-direction`
- Final candidate source SHA-256 (LF-normalized): `98db360148361aa42e9f07683876cd08a43202e2287b7459c8537f2d3fda7a7f`
- Scope: three fixed representative cases, 27 checks per image
- Evidence boundary: representative images are version evidence, not canonical identities or reusable character references
- Storage: exact Prompt TXT, generated PNG, and this QA record are stored in this repository directory; Google Drive operation: none

## Evidence cycles and provenance

The first candidate cycle used source SHA `c348179a1eb09a9d04cfcdbbf2b7401cb962156f7ef76166f164454d370be747`. Independent review rejected that cycle because the ratio gate was not strong enough, the retained case-02/case-03 PNGs did not come from their stored exact Prompt alone, and none of the three images passed all frozen measurements. Later pre-freeze cycles used source SHAs `ad9b7b74348a1b0e99c73b12575fc15dc0c222914016a829629fc8a0ee0d4771` and `4870af738b911e86ab79e4e1fc1ed7b136a1111ac9a287c7f4ea5edb5f4a9045`; exact-Prompt case-03 still produced one or more of 6.2H overflow, transparent dress panels, exaggerated chest focus, and a competing sunset background. All three cycles are superseded Prompt-development evidence and do not count as attempts for the final source.

The source and generated Prompt fixtures were then revised before this section was re-frozen. Only an image generated from the exact corresponding Prompt below, with no appended correction, reference image, or edit instruction, is eligible for the final candidate cycle.

| Case | Exact Prompt SHA-256 | Eligible image SHA-256 | Exact Prompt only | Result |
|---|---|---|---|---|
| case-01 | `563bb35617e3f041b857eaabec32d8dee805c1a984f16467f80053cf4b5a961d` | `69c888414b20c5ee95ae51acedbeccd97a83fc032d9fdfa37cd4737ef74cc7fa` | Yes | FAIL |
| case-02 | `bb0cea27d073051e37672b6e584614cbce602f9bac7c6a7d6157ef9859720630` | `1275964b76b8cfb0ae17906ec7908387fecacc5cb46e4cc29dcda0d6d2a337e7` | Yes | FAIL |
| case-03 | `2c324b14cf5f3f89f5d85886e55bacf6fb3d061af408b59fa0022c9b15e1f5e8` | `c41fd8862a79824f1541878ef5281103991e9a004b4c5c49350d431399bd4433` | Yes | FAIL |

All nine final-cycle outputs were direct generations from the corresponding stored Prompt, with no appended correction, reference image, edit, crop, or resize. The repository retains the closest diagnostic PNG for each case; retaining it does not mean that it passed.

| Case | attempt 1 SHA-256 | attempt 2 SHA-256 | attempt 3 SHA-256 | Retained diagnostic |
|---|---|---|---|---|
| case-01 | `69c888414b20c5ee95ae51acedbeccd97a83fc032d9fdfa37cd4737ef74cc7fa` | `64de1261194618026bf1b44ebc97032c2425d01977382c756cfe3e891e315b19` | `9721b722ca4b7fa207e9bb5df994702a9e6ee5aeda6b671ebb8f46c79973580a` | attempt 1 |
| case-02 | `83c9147e8cb70e77905a5f6db745ad62d38b25acfff86e24bdc06d755f51af08` | `c7ba0618b2318616abd8d41b4abddf079adcce7c0a204834b81b0d20ced4b51f` | `1275964b76b8cfb0ae17906ec7908387fecacc5cb46e4cc29dcda0d6d2a337e7` | attempt 3 |
| case-03 | `efe6435f5b5f94dfdb40d44ec7b04c94f0c02120a54333df15824f8cd1ee5d34` | `33696274f0222baa62859d70940f2c5a38c6379051ffb3cd57041e7b1dfd0287` | `c41fd8862a79824f1541878ef5281103991e9a004b4c5c49350d431399bd4433` | attempt 3 |

## Fixed cases

| Case | Body range | Outfit / color | Scene / lighting | Result |
|---|---|---|---|---|
| case-01 | petite / slender / subtle / subtle | idol / pink | one-leg-bent / solid gradient / bright studio | FAIL (25 / 27) |
| case-02 | standard / standard / standard / standard | casual / blue | basic standing / room / soft natural | FAIL (24 / 27) |
| case-03 | tall / soft-curvy / full / full | dress / orange | weight-on-one-leg / park / warm sunset | FAIL (23 / 27) |

Both eyes must remain open enough to evaluate the iris and eye-geometry checks. The selected expressions use natural smiles rather than a closed-eye full smile.

## Attempt and acceptance rules

- Maximum attempts: three exact-Prompt generations per case for the final candidate source and Prompt hashes above.
- One failed check makes that attempt ineligible for the representative set.
- A case passes only when all 27 checks pass on the same retained PNG.
- An appended correction, reference-image continuation, image edit, or Prompt mismatch makes the attempt ineligible before visual QA.
- If a mandatory landmark is hidden or cannot be estimated, regenerate; do not record `N/A` to rescue the attempt.
- The three representative poses use `Pose correction: 0H`. Visible crouching or compression is a pose mismatch and requires regeneration.
- If one case has no high-waist construction, record `Not invoked (no high waist)` for that conditional metric; this is distinct from an obscured landmark.
- Three failed attempts for any case blocks publication of v0.3.2.

| Case | Final image | Attempts | Result |
|---|---|---:|---|
| case-01 | `case-01_image.png` (attempt 1 diagnostic) | 3 | FAIL |
| case-02 | `case-02_image.png` (attempt 3 diagnostic) | 3 | FAIL |
| case-03 | `case-03_image.png` (attempt 3 diagnostic) | 3 | FAIL |

## Measurement protocol

1. Inspect the full-resolution PNG. `1H` is the vertical pixel distance from the estimated skull crown to the chin, excluding hair volume, ears, accessories, and hats. A strongly tilted or obscured head is ineligible because no geometric correction is applied.
2. Head width is the maximum skull width excluding hair and ears. Skeletal shoulder width joins the left and right acromion. Outfit shoulder width joins the garment or sleeve outer edges at shoulder level; trailing cape, hair, ribbons, and skirt volume below that level are excluded. Natural waist excludes belt or garment bulk. Hip level uses the left and right greater-trochanter centers.
3. Use the least foreshortened visible arm and the support-side leg. For a straight arm, arm length is acromion to wrist. For a visibly bent arm, use the projected polyline `acromion → elbow center → wrist`; do not use the shorter chord. Hand length is wrist crease to middle fingertip and knee uses the patellar center.
4. Shoe length is the projected centerline from heel rear edge to the longest toe of the most side-readable shoe. No perspective correction is applied. If neither shoe exposes a reliable heel-to-toe axis because of strong frontal foreshortening, the image is ineligible and must be regenerated.
5. Record every endpoint as `(x,y)` pixels, the raw pixel measurement, the unrounded converted ratio, and a display value rounded to `0.05H` or `0.1%`. Pass/fail uses the unrounded value; display rounding never rescues an out-of-range measurement.
6. Pose correction is fixed at `0H` for all three cases. No perspective, head-tilt, or twist correction is allowed.
7. Do not use `N/A` for obscured mandatory landmarks. Regenerate the image when a landmark cannot be estimated.

### Color-estimation rules

- The denominator for accent area is the visible subject silhouette only; background is excluded.
- Selected hair color, selected outfit base color, and skin are excluded from the accent numerator. The numerator contains secondary ribbons, gems, point lights, and small props.
- A dominant color family occupies roughly 10% or more of the subject. Nearby hues count as one family. Eye colors and other areas below 10% count as accents.
- Review shadow coverage separately on the face, principal hair mass, largest garment plane, and each exposed limb. Each principal form must remain at or below 40%; contact shadows are noted separately.
- Selected saturated base colors remain authoritative and are never desaturated merely to satisfy the accent ratio.

## Frozen measurement tables

The following tables were frozen after the final candidate source and criteria were fixed, and before eligible evidence generation. Endpoints and results are filled only after a retained attempt exists.

### case-01 measurements

| Metric | Endpoints (px) | Raw | Converted | Allowed range | Result |
|---|---|---:|---:|---:|---|
| Head-body ratio | Skull crown / chin / support sole | diagnostic estimate | 5.93H | 5.7〜6.2H | PASS |
| Head full-height ratio | Derived from same endpoints | diagnostic estimate | 16.85% | 16〜18% | PASS |
| Head width | Hair and ears excluded | diagnostic estimate | 0.82H | 0.78〜0.86H | PASS |
| Skeletal shoulder width | Estimated acromion span | diagnostic estimate | 1.21 × head width | 1.20〜1.35 | PASS |
| Outfit shoulder width | Shoulder-band garment span | diagnostic estimate | 1.52 × head width | 1.30〜1.70 | PASS |
| Waist width | Natural body waist / skeletal shoulder | diagnostic estimate | 0.71 | 0.62〜0.74 | PASS |
| Crown to hip | Greater trochanters hidden by skirt | diagnostic only | 2.88H | 2.7〜3.1H | FAIL (landmark obscured) |
| Hip to floor | Greater trochanters hidden by skirt | diagnostic only | 3.05H | 2.8〜3.3H | FAIL (landmark obscured) |
| Lower-body ratio | Derived from obscured hip estimate | diagnostic only | 51.46% | 48〜54% | FAIL (landmark obscured) |
| Shoulder to wrist | Right arm polyline | diagnostic estimate | 1.24H | 1.30〜1.55H | FAIL |
| Hand length | Right wrist to middle fingertip | diagnostic estimate | 0.55H | 0.30〜0.40H | FAIL |
| Floor to knee center | Support leg | diagnostic estimate | 1.75H | 1.55〜1.90H | PASS |
| Shoe length | Most side-readable shoe | diagnostic estimate | 0.49H | 0.55〜0.80H | FAIL |
| Pose correction | Fixed | 0 px | 0H | 0H | PASS |
| High-waist illusion | Natural waist to high-waist seam | diagnostic estimate | 0.25H | 0.2〜0.4H if invoked | PASS |

### case-02 measurements

| Metric | Endpoints (px) | Raw | Converted | Allowed range | Result |
|---|---|---:|---:|---:|---|
| Head-body ratio | Skull crown / chin / support sole | diagnostic estimate | 6.95H | 5.7〜6.2H | FAIL |
| Head full-height ratio | Derived from same endpoints | diagnostic estimate | 14.4% | 16〜18% | FAIL |
| Head width | Hair and ears excluded | diagnostic estimate | 0.82H | 0.78〜0.86H | PASS |
| Skeletal shoulder width | Estimated acromion span | diagnostic estimate | 1.28 × head width | 1.20〜1.35 | PASS |
| Outfit shoulder width | Shoulder-band garment span | diagnostic estimate | 1.67 × head width | 1.30〜1.70 | PASS |
| Waist width | Natural body waist / skeletal shoulder | diagnostic estimate | 0.65 | 0.62〜0.74 | PASS |
| Crown to hip | Greater-trochanter estimate | diagnostic estimate | 3.12H | 2.7〜3.1H | FAIL |
| Hip to floor | Greater-trochanter estimate | diagnostic estimate | 3.83H | 2.8〜3.3H | FAIL |
| Lower-body ratio | Derived from hip estimate | diagnostic estimate | 55.1% | 48〜54% | FAIL |
| Shoulder to wrist | Least-foreshortened arm polyline | diagnostic estimate | 2.35H | 1.30〜1.55H | FAIL |
| Hand length | Same arm | diagnostic estimate | 0.30H | 0.30〜0.40H | PASS |
| Floor to knee center | Support leg | diagnostic estimate | 2.00H | 1.55〜1.90H | FAIL |
| Shoe length | Frontal projection; ineligible | diagnostic estimate | 0.41H | 0.55〜0.80H | FAIL |
| Pose correction | Fixed | 0 px | 0H | 0H | PASS |
| High-waist illusion | Required absent | — | Not invoked | 0.2〜0.4H if invoked | PASS |

### case-03 measurements

| Metric | Endpoints (px) | Raw | Converted | Allowed range | Result |
|---|---|---:|---:|---:|---|
| Head-body ratio | Skull crown / chin / support sole | diagnostic estimate | 6.66H | 5.7〜6.2H | FAIL |
| Head full-height ratio | Derived from same endpoints | diagnostic estimate | 15.0% | 16〜18% | FAIL |
| Head width | Hair and ears excluded | diagnostic estimate | 0.84H | 0.78〜0.86H | PASS |
| Skeletal shoulder width | Estimated acromion span | diagnostic estimate | 1.49 × head width | 1.20〜1.35 | FAIL |
| Outfit shoulder width | Shoulder-band garment span | diagnostic estimate | 1.70 × head width | 1.30〜1.70 | PASS |
| Waist width | Natural body waist / skeletal shoulder | diagnostic estimate | 0.63 | 0.62〜0.74 | PASS |
| Crown to hip | Greater trochanters hidden by dress | diagnostic only | 3.13H | 2.7〜3.1H | FAIL |
| Hip to floor | Greater trochanters hidden by dress | diagnostic only | 3.53H | 2.8〜3.3H | FAIL |
| Lower-body ratio | Derived from obscured hip estimate | diagnostic only | 53.0% | 48〜54% | FAIL (landmark obscured) |
| Shoulder to wrist | Least-foreshortened arm polyline | diagnostic estimate | 1.53H | 1.30〜1.55H | PASS |
| Hand length | Same arm | diagnostic estimate | 0.36H | 0.30〜0.40H | PASS |
| Floor to knee center | Support leg | diagnostic estimate | 1.84H | 1.55〜1.90H | PASS |
| Shoe length | Frontal projection; ineligible | diagnostic estimate | 0.41H | 0.55〜0.80H | FAIL |
| Pose correction | Fixed | 0 px | 0H | 0H | PASS |
| High-waist illusion | Conditional by Prompt | — | Not invoked | 0.2〜0.4H if invoked | PASS |

## Frozen 27-check matrix

| QA ID | case-01 | case-02 | case-03 |
|---|---|---|---|
| face_expression:face-shape | PASS | PASS | PASS |
| face_expression:expression | PASS | PASS | PASS |
| face_expression:eye-geometry | PASS | PASS | PASS |
| face_expression:iris | PASS | PASS | PASS |
| face_expression:upper-lash | PASS | PASS | PASS |
| face_expression:nose-rendering | PASS | PASS | PASS |
| face_expression:warmth | PASS | PASS | PASS |
| body_hands:weight | PASS | PASS | PASS |
| body_hands:twist | PASS | PASS | PASS |
| body_hands:hands | PASS | PASS | PASS |
| body_hands:follow-through | PASS | PASS | PASS |
| body_hands:head-body-ratio | PASS | FAIL | FAIL |
| body_hands:shoulder-waist-ratio | PASS | PASS | FAIL |
| body_hands:torso-leg-ratio | FAIL | FAIL | FAIL |
| body_hands:limb-scale | FAIL | FAIL | FAIL |
| outfit_materials:silhouette | PASS | PASS | PASS |
| outfit_materials:wrinkles | PASS | PASS | PASS |
| outfit_materials:materials | PASS | PASS | PASS |
| outfit_materials:decoration | PASS | PASS | PASS |
| rendering_composition:linework | PASS | PASS | PASS |
| rendering_composition:shadow-color | PASS | PASS | PASS |
| rendering_composition:focus | PASS | PASS | PASS |
| rendering_composition:full-body | PASS | PASS | PASS |
| rendering_composition:depth | PASS | PASS | PASS |
| rendering_composition:value-hierarchy | PASS | PASS | PASS |
| rendering_composition:palette-control | PASS | PASS | PASS |
| rendering_composition:accent-ratio | PASS | PASS | PASS |

## Final result

`FAIL (0 / 3 cases); publication blocked after 3 exact-Prompt attempts per case.`

The qualitative rendering and color checks passed on all three retained diagnostics. Publication is blocked by the numeric body-proportion groups: case-01 failed torso/leg evidentiary visibility and limb scale; case-02 failed head/body, torso/leg, and limb scale; case-03 failed head/body, shoulder/waist, torso/leg, and limb scale. The source, Prompt fixtures, and diagnostic evidence remain a candidate and are not adopted or published.
