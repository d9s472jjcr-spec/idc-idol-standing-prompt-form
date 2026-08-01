import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  NEGATIVE_CONSTRAINTS,
  QUALITY_CONSTRAINTS,
  STYLE_LOCK,
  STYLE_LOCK_VERSION,
  buildSelectedArtDirection
} from '../src/art-direction-v0.3.2.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const characterMaster = JSON.parse(readFileSync(join(root, 'data/master/character-master.json'), 'utf8'));
const sceneMaster = JSON.parse(readFileSync(join(root, 'data/master/scene-master.json'), 'utf8'));
const outputDir = join(root, 'docs/testing/art-direction-v0.3.2');

export const REPRESENTATIVE_CASES = [
  {
    id: 'case-01',
    values: {
      face_impression: 'cute', face_shape: 'round', eye_shape: 'round', eye_size: 'large',
      eye_corner: 'drooping', iris_color: 'blue', skin_tone: 'fair', hair_color: 'white',
      hairstyle: 'bob', bangs: 'wide', hair_length: 'shorter', hair_texture: 'straight',
      height: 'petite', body_type: 'slender', bust: 'subtle', hips: 'subtle',
      outfit_category: 'idol', outfit_primary_color: 'pink', expression: 'gentle_smile',
      pose: 'one_leg_bent', background: 'solid_gradient', lighting: 'bright_studio'
    }
  },
  {
    id: 'case-02',
    values: {
      face_impression: 'beautiful', face_shape: 'oval', eye_shape: 'almond', eye_size: 'standard',
      eye_corner: 'standard', iris_color: 'green', skin_tone: 'standard', hair_color: 'navy',
      hairstyle: 'down', bangs: 'side_part', hair_length: 'standard', hair_texture: 'straight',
      height: 'standard', body_type: 'standard', bust: 'standard', hips: 'standard',
      outfit_category: 'casual', outfit_primary_color: 'blue', expression: 'neutral',
      pose: 'basic_standing', background: 'room', lighting: 'soft_natural'
    }
  },
  {
    id: 'case-03',
    values: {
      face_impression: 'mature', face_shape: 'oval', eye_shape: 'narrow', eye_size: 'standard',
      eye_corner: 'upturned', iris_color: 'purple', skin_tone: 'brown', hair_color: 'dark_brown',
      hairstyle: 'half_up', bangs: 'side_swept', hair_length: 'longer', hair_texture: 'wavy',
      height: 'tall', body_type: 'soft_curvy', bust: 'full', hips: 'full',
      outfit_category: 'dress', outfit_primary_color: 'orange', expression: 'gentle_smile',
      pose: 'weight_on_one_leg', background: 'park', lighting: 'warm_sunset'
    }
  }
];

const allItems = [
  ...characterMaster.sections.flatMap((section) => section.items),
  ...sceneMaster.items
];
const itemIndex = new Map(allItems.map((item) => [item.item_id, item]));

function option(values, itemId) {
  const item = itemIndex.get(itemId);
  const selected = item?.options.find((entry) => entry.option_id === values[itemId]);
  if (!selected) throw new Error(`Unknown representative value: ${itemId}=${values[itemId]}`);
  return selected;
}

export function compilePrompt({ values }) {
  const selected = (itemId) => option(values, itemId);
  const face = ['face_impression', 'face_shape', 'eye_shape', 'eye_size', 'eye_corner', 'iris_color', 'skin_tone']
    .map((id) => selected(id).output_ja).join('。');
  const hair = ['hair_color', 'hairstyle', 'bangs', 'hair_length', 'hair_texture']
    .map((id) => selected(id).output_ja).join('。');
  const body = ['height', 'body_type', 'bust', 'hips']
    .map((id) => selected(id).output_ja).join('。');
  const outfitCategory = selected('outfit_category');
  const outfitColor = selected('outfit_primary_color');
  const outfitSection = characterMaster.sections.find((section) => section.section_id === 'outfit');
  const template = outfitSection.category_templates.find((entry) => entry.template_profile_id === outfitCategory.template_profile_id);
  const outfit = [
    outfitCategory.output_ja,
    outfitColor.output_ja,
    `シルエットは${template.silhouette}`,
    template.decoration,
    `靴は${template.footwear}`,
    `アクセサリーは${template.accessories}`
  ].join('。');
  const expression = selected('expression');
  const pose = selected('pose');
  const background = selected('background');
  const lighting = selected('lighting');
  const scene = [expression, pose, background, lighting].map((entry) => entry.output_ja).join('。');
  const selectedArtDirection = buildSelectedArtDirection({ expression, pose, background, lighting, outfitCategory });
  const fixed = sceneMaster.fixed_values.map((entry) => entry.output_ja).join('。');

  return `次の条件に従って、画像を1枚生成してください。

【REQUEST】
${fixed}。

【STYLE LOCK：${STYLE_LOCK_VERSION}】
${STYLE_LOCK}

【CHARACTER：顔・目・肌】
${face}。

【CHARACTER：髪】
${hair}。

【CHARACTER：体格】
${body}。

【OUTFIT】
${outfit}。

【SCENE】
${scene}。

【SELECTED ART DIRECTION：${STYLE_LOCK_VERSION}】
${selectedArtDirection}

【QUALITY CONSTRAINTS】
${QUALITY_CONSTRAINTS}

【NEGATIVE CONSTRAINTS】
${NEGATIVE_CONSTRAINTS}`;
}

export function generateRepresentativePrompts() {
  mkdirSync(outputDir, { recursive: true });
  for (const representativeCase of REPRESENTATIVE_CASES) {
    writeFileSync(
      join(outputDir, `${representativeCase.id}_prompt.txt`),
      `${compilePrompt(representativeCase)}\n`,
      'utf8'
    );
  }
  return REPRESENTATIVE_CASES.length;
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const count = generateRepresentativePrompts();
  console.log(`Generated ${count} representative prompts for ${STYLE_LOCK_VERSION}.`);
}
