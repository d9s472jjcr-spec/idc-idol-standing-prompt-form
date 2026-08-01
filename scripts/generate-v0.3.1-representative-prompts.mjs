import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  NEGATIVE_CONSTRAINTS,
  QUALITY_CONSTRAINTS,
  STYLE_LOCK,
  STYLE_LOCK_VERSION,
  buildSelectedArtDirection
} from '../src/art-direction-v0.3.1.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const characterMaster = JSON.parse(readFileSync(join(root, 'data/master/character-master.json'), 'utf8'));
const sceneMaster = JSON.parse(readFileSync(join(root, 'data/master/scene-master.json'), 'utf8'));
const outputDir = join(root, 'docs/testing/art-direction-v0.3.1');

const cases = [
  {
    id: 'case-01',
    timestamp: '20260801_190001',
    values: {
      face_impression: 'cute', face_shape: 'round', eye_shape: 'round', eye_size: 'large',
      eye_corner: 'drooping', iris_color: 'blue', skin_tone: 'fair', hair_color: 'white',
      hairstyle: 'bob', bangs: 'wide', hair_length: 'standard', hair_texture: 'straight',
      height: 'petite', body_type: 'slender', bust: 'subtle', hips: 'subtle',
      outfit_category: 'idol', outfit_primary_color: 'pink', expression: 'full_smile',
      pose: 'wave', background: 'school_rooftop', lighting: 'soft_natural'
    }
  },
  {
    id: 'case-02',
    timestamp: '20260801_190002',
    values: {
      face_impression: 'beautiful', face_shape: 'oval', eye_shape: 'narrow', eye_size: 'small',
      eye_corner: 'upturned', iris_color: 'green', skin_tone: 'standard', hair_color: 'navy',
      hairstyle: 'down', bangs: 'side_part', hair_length: 'longer', hair_texture: 'straight',
      height: 'standard', body_type: 'slender', bust: 'subtle', hips: 'standard',
      outfit_category: 'idol', outfit_primary_color: 'blue', expression: 'serious',
      pose: 'slight_twist', background: 'idol_stage', lighting: 'idol_stage'
    }
  },
  {
    id: 'case-03',
    timestamp: '20260801_190003',
    values: {
      face_impression: 'mature', face_shape: 'oval', eye_shape: 'almond', eye_size: 'standard',
      eye_corner: 'standard', iris_color: 'brown', skin_tone: 'brown', hair_color: 'brown',
      hairstyle: 'half_up', bangs: 'side_swept', hair_length: 'standard', hair_texture: 'slightly_wavy',
      height: 'tall', body_type: 'standard', bust: 'standard', hips: 'standard',
      outfit_category: 'dress', outfit_primary_color: 'orange', expression: 'wink',
      pose: 'one_hand_on_cheek', background: 'park', lighting: 'warm_sunset'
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

function compilePrompt({ timestamp, values }) {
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
${NEGATIVE_CONSTRAINTS}

【SAVE】
画像生成後、Googleドライブの「IDC_Idol_Standing_Artifacts」直下に「${timestamp}」フォルダを作成する。
この依頼文全文を「${timestamp}_prompt.txt」、生成画像を「${timestamp}_image.png」として同じフォルダへ保存する。
Googleドライブ連携を利用できない場合は、保存したと表現しない。`;
}

mkdirSync(outputDir, { recursive: true });
for (const representativeCase of cases) {
  writeFileSync(
    join(outputDir, `${representativeCase.id}_prompt.txt`),
    `${compilePrompt(representativeCase)}\n`,
    'utf8'
  );
}

console.log(`Generated ${cases.length} representative prompts for ${STYLE_LOCK_VERSION}.`);
