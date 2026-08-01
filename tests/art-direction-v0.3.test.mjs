import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  ART_DIRECTION_QA_GROUPS,
  NEGATIVE_CONSTRAINTS,
  QUALITY_CONSTRAINTS,
  STYLE_LOCK,
  STYLE_LOCK_VERSION,
  assertArtDirectionCoverage,
  buildSelectedArtDirection
} from '../src/art-direction-v0.3.js';

const root = new URL('../', import.meta.url);
const characterMaster = JSON.parse(await readFile(new URL('data/master/character-master.json', root), 'utf8'));
const sceneMaster = JSON.parse(await readFile(new URL('data/master/scene-master.json', root), 'utf8'));
const specification = await readFile(new URL('docs/specifications/art-direction-v0.3.md', root), 'utf8');

assert.equal(STYLE_LOCK_VERSION, 'idol-standing-style-v0.3-art-direction');
assert.doesNotThrow(() => assertArtDirectionCoverage(characterMaster, sceneMaster));

const sceneItems = new Map(sceneMaster.items.map((item) => [item.item_id, item]));
const outfitItem = characterMaster.sections
  .find((section) => section.section_id === 'outfit')
  .items.find((item) => item.item_id === 'outfit_category');

assert.equal(sceneItems.get('expression').options.length, 10);
assert.equal(sceneItems.get('pose').options.length, 29);
assert.equal(sceneItems.get('background').options.length, 10);
assert.equal(sceneItems.get('lighting').options.length, 4);
assert.equal(outfitItem.options.length, 8);

const defaults = {
  expression: sceneItems.get('expression').options[0],
  pose: sceneItems.get('pose').options[0],
  background: sceneItems.get('background').options[0],
  lighting: sceneItems.get('lighting').options[0],
  outfitCategory: outfitItem.options[0]
};

for (const [itemId, argumentName] of [
  ['expression', 'expression'],
  ['pose', 'pose'],
  ['background', 'background'],
  ['lighting', 'lighting']
]) {
  for (const option of sceneItems.get(itemId).options) {
    const output = buildSelectedArtDirection({ ...defaults, [argumentName]: option });
    assert.match(output, new RegExp(escapeRegExp(option.output_ja)));
    assert.doesNotMatch(output, /undefined|null/);
  }
}

for (const option of outfitItem.options) {
  const output = buildSelectedArtDirection({ ...defaults, outfitCategory: option });
  assert.match(output, new RegExp(escapeRegExp(option.output_ja)));
  assert.doesNotMatch(output, /undefined|null/);
}

for (const requiredText of [
  '選択された人物属性、衣装、表情、ポーズ、背景、照明を画風側の一般化で上書きしない',
  '正面でも眉、瞼、口角へ制御された微細な左右差を残す',
  '周囲の光色を映す',
  '軸足を成立させる',
  '手を第二の表情として扱う',
  '選択されていない素材、透過、濡れ、金属、ガラス、水を新たに発生させない',
  '人物は1人だけとし、頭頂から靴底まで画面内に収める'
]) {
  assert.ok(STYLE_LOCK.includes(requiredText), `STYLE LOCK不足: ${requiredText}`);
}

assert.ok(QUALITY_CONSTRAINTS.includes('瞳、顔、手を知覚上の焦点'));
assert.ok(NEGATIVE_CONSTRAINTS.includes('頭頂または靴底のフレームアウト'));

const qaItems = ART_DIRECTION_QA_GROUPS.flatMap((group) => (
  group.items.map(([itemId]) => `${group.group_id}:${itemId}`)
));
assert.equal(ART_DIRECTION_QA_GROUPS.length, 4);
assert.equal(qaItems.length, 17);
assert.equal(new Set(qaItems).size, qaItems.length);

assert.ok(specification.includes('adopted / published / representative image QA pending'));
assert.ok(specification.includes('髪、手足、衣装を画面外へ切る構図'));
assert.ok(specification.includes('localStorageキー`idspf:v0.2:form-state`を維持'));

console.log('Art Direction v0.3 historical regression: 61 mapped options, 17 QA checks, and immutable prompt rules passed.');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
