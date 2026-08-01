import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import {
  ART_DIRECTION_QA_GROUPS,
  NEGATIVE_CONSTRAINTS,
  QUALITY_CONSTRAINTS,
  STYLE_LOCK,
  STYLE_LOCK_VERSION,
  assertArtDirectionCoverage,
  buildSelectedArtDirection
} from '../src/art-direction-v0.3.2.js';
import {
  REPRESENTATIVE_CASES,
  compilePrompt
} from '../scripts/generate-v0.3.2-representative-prompts.mjs';

const root = new URL('../', import.meta.url);
const characterMaster = JSON.parse(await readFile(new URL('data/master/character-master.json', root), 'utf8'));
const sceneMaster = JSON.parse(await readFile(new URL('data/master/scene-master.json', root), 'utf8'));
const v03Source = await readFile(new URL('src/art-direction-v0.3.js', root), 'utf8');
const v031Source = await readFile(new URL('src/art-direction-v0.3.1.js', root), 'utf8');
const v032Source = await readFile(new URL('src/art-direction-v0.3.2.js', root), 'utf8');
const appSource = await readFile(new URL('src/app-v2.js', root), 'utf8');
const legacyAppSource = await readFile(new URL('src/app.js', root), 'utf8');
const representativeGenerator = await readFile(new URL('scripts/generate-v0.3.2-representative-prompts.mjs', root), 'utf8');
const indexSource = await readFile(new URL('index.html', root), 'utf8');
const stylesSource = await readFile(new URL('styles.css', root), 'utf8');
const specification = await readFile(new URL('docs/specifications/art-direction-v0.3.2.md', root), 'utf8');

assert.equal(STYLE_LOCK_VERSION, 'idol-standing-style-v0.3.2-art-direction');
assert.equal(hashLf(v03Source), '1f1bd16689a3d503e35120c1497b1b865a249268406a8fd1bb233f77b6de8bc8');
assert.equal(hashLf(v031Source), 'c7faa4b40814c88462e46986792bc278aa7ed91b814dff5e29f3f274a096e154');
assert.equal(hashLf(v032Source), '98db360148361aa42e9f07683876cd08a43202e2287b7459c8537f2d3fda7a7f');
assert.equal(characterMaster.schema_version, '0.1.0');
assert.equal(characterMaster.content_version, '0.1.0');
assert.equal(sceneMaster.schema_version, '0.1.0');
assert.equal(sceneMaster.content_version, '0.1.0');
assert.equal([
  ...characterMaster.sections.flatMap((section) => section.items),
  ...sceneMaster.items
].filter((item) => item.required).length, 22);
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
  assert.match(output, /身体比率・衣装錯視：/);
  assert.match(output, /彩色・照明：/);
  assert.doesNotMatch(output, /undefined|null/);
}

for (const requiredText of [
  '5.7〜6.2H',
  '16〜18%',
  '1.20〜1.35倍',
  '48〜54%',
  '0.30〜0.40H',
  '緩いS字',
  '大人っぽい顔や成人指定を幼い年齢表現へ変換せず',
  '2〜3系統',
  '5〜15%',
  '純黒を使わず',
  '40%以下',
  '選択された光源方向と色を優先'
]) {
  assert.ok(STYLE_LOCK.includes(requiredText), `STYLE LOCK不足: ${requiredText}`);
}

assert.ok(QUALITY_CONSTRAINTS.includes('頭蓋上端から靴底までを5.7〜6.2H'));
assert.ok(QUALITY_CONSTRAINTS.includes('高身長指定も6.2Hを超えるモデル頭身へ変換せず'));
assert.ok(QUALITY_CONSTRAINTS.includes('手首を股関節より少し上'));
assert.ok(QUALITY_CONSTRAINTS.includes('約六頭身の小さな胸郭と骨盤'));
assert.ok(QUALITY_CONSTRAINTS.includes('衣装カテゴリを問わず上身頃、袖、スカート、裾を不透明な布'));
assert.ok(QUALITY_CONSTRAINTS.includes('主要色を無彩色を含む2〜3系統'));
assert.ok(NEGATIVE_CONSTRAINTS.includes('素体を6.2Hより長く引き伸ばしたモデル体型'));
assert.ok(NEGATIVE_CONSTRAINTS.includes('極端に短い靴'));
assert.ok(NEGATIVE_CONSTRAINTS.includes('ポーズによる見かけ上の0.2〜0.5Hの全高短縮は許容'));

const outfitDirections = new Map(outfitItem.options.map((option) => [
  option.option_id,
  buildSelectedArtDirection({ ...defaults, outfitCategory: option })
]));
assert.match(outfitDirections.get('idol'), /短丈または高腰/);
assert.match(outfitDirections.get('lesson'), /動きやすい輪郭/);
assert.match(outfitDirections.get('uniform'), /画面内に実在する白・紺・灰色/);
assert.match(outfitDirections.get('casual'), /量感のある上着/);
assert.match(outfitDirections.get('casual'), /差し色を人物面積の5〜15%/);
assert.match(outfitDirections.get('swimwear'), /未選択の外層を足さず/);
assert.match(outfitDirections.get('underwear'), /20歳以上の成人女性/);
assert.match(outfitDirections.get('dress'), /縦方向の切り替え/);
assert.match(outfitDirections.get('dress'), /不透明な布/);
assert.match(outfitDirections.get('suit'), /パンプスまたは革靴/);

const lightingDirections = new Map(sceneItems.get('lighting').options.map((option) => [
  option.option_id,
  buildSelectedArtDirection({ ...defaults, lighting: option })
]));
assert.match(lightingDirections.get('bright_studio'), /正面上方からの柔らかな拡散光/);
assert.match(lightingDirections.get('soft_natural'), /柔らかな自然光/);
assert.match(lightingDirections.get('warm_sunset'), /夕暮れの暖かな主光/);
assert.match(lightingDirections.get('warm_sunset'), /背景の太陽や発光を第二の焦点にしない/);
assert.match(lightingDirections.get('idol_stage'), /色付きステージ光/);

const qaItems = ART_DIRECTION_QA_GROUPS.flatMap((group) => (
  group.items.map(([itemId]) => `${group.group_id}:${itemId}`)
));
assert.equal(ART_DIRECTION_QA_GROUPS.length, 4);
assert.equal(qaItems.length, 27);
assert.equal(new Set(qaItems).size, qaItems.length);
for (const itemId of [
  'body_hands:head-body-ratio',
  'body_hands:shoulder-waist-ratio',
  'body_hands:torso-leg-ratio',
  'body_hands:limb-scale',
  'rendering_composition:value-hierarchy',
  'rendering_composition:palette-control',
  'rendering_composition:accent-ratio'
]) {
  assert.ok(qaItems.includes(itemId), `v0.3.2 QA不足: ${itemId}`);
}

const qaLabels = ART_DIRECTION_QA_GROUPS.flatMap((group) => group.items.map(([, label]) => label)).join('\n');
for (const numericRule of [
  '5.7〜6.2H', '16〜18%', '0.78〜0.86H', '1.20〜1.35倍', '1.30〜1.70倍',
  '0.62〜0.74倍', '2.7〜3.1H', '2.8〜3.3H', '48〜54%', '1.30〜1.55H',
  '0.30〜0.40H', '1.55〜1.90H', '0.55〜0.80H', '0.2〜0.5H', '0.2〜0.4H'
]) {
  assert.ok(qaLabels.includes(numericRule), `QAラベルの数値不足: ${numericRule}`);
}

assert.equal((appSource.match(/from '\.\/art-direction-v0\.3\.2\.js';/g) || []).length, 1);
assert.equal((appSource.match(/【SELECTED ART DIRECTION：\$\{STYLE_LOCK_VERSION\}】/g) || []).length, 1);
assert.ok(appSource.includes("const STORAGE_KEY = 'idspf:v0.2:form-state'"));
assert.ok(appSource.includes('【下着カテゴリ安全条件】'));
assert.ok(appSource.includes('setArtDirectionQaVisible(true)'));
assert.ok(appSource.includes('setArtDirectionQaVisible(false)'));
assert.ok(appSource.includes("const tabOrder = ['appearance', 'body_outfit', 'scene', 'generate']"));
assert.ok(appSource.includes("sectionIds: ['face_eye_skin', 'hair']"));
assert.ok(appSource.includes("sectionIds: ['body', 'outfit']"));
assert.ok(appSource.includes("const previewVisible = resolved === 'generate'"));
assert.ok(appSource.includes("classList.toggle('preview-visible', previewVisible)"));
assert.ok(!appSource.includes("intro: '基本情報'"));

for (const [sourceName, source] of [
  ['app-v2', appSource],
  ['legacy app', legacyAppSource],
  ['representative generator', representativeGenerator]
]) {
  assert.ok(!source.includes('【SAVE】'), `${sourceName}: SAVEブロックが残っている`);
  assert.ok(!source.includes('Googleドライブ'), `${sourceName}: Googleドライブ指示が残っている`);
  assert.ok(!source.includes('IDC_Idol_Standing_Artifacts'), `${sourceName}: Driveフォルダ名が残っている`);
}

assert.match(indexSource, /<code>v0\.3\.2-art-direction<\/code>/);
assert.match(indexSource, /Character Master v0\.1\.0 \/ Scene Master v0\.1\.0 \/ Style v0\.3\.2/);
assert.ok(indexSource.includes('id="art-direction-qa"'));
assert.ok(indexSource.includes('チェック完了は画像の採用・公開を意味しません'));
assert.ok(indexSource.includes('<span id="current-page-step">1 / 4</span>'));
assert.ok(indexSource.includes('<aside class="preview-panel" aria-label="出力プレビュー" hidden>'));
assert.ok(!indexSource.includes('id="panel-intro"'));
assert.ok(!indexSource.includes('>基本情報<'));
assert.ok(stylesSource.includes('.content-grid.preview-visible'));
assert.ok(stylesSource.includes('.preview-panel[hidden] { display: none; }'));

for (const numericRule of [
  '5.7〜6.2H', '約16〜18%', '0.78〜0.86H', '1.20〜1.35倍', '1.30〜1.70倍',
  '0.62〜0.74倍', '2.7〜3.1H', '2.8〜3.3H', '約48〜54%', '1.30〜1.55H',
  '0.30〜0.40H', '1.55〜1.90H', '0.55〜0.80H', '0.2〜0.5H', '0.2〜0.4H'
]) {
  assert.ok(specification.includes(numericRule), `仕様の数値不足: ${numericRule}`);
}
assert.ok(specification.includes('candidate / representative image QA'));
assert.ok(specification.includes('publication blocked'));
assert.ok(specification.includes('合計27項目'));
assert.ok(specification.includes('Googleドライブ指示なし'));
assert.ok(specification.includes('c7faa4b40814c88462e46986792bc278aa7ed91b814dff5e29f3f274a096e154'));
assert.ok(specification.includes('98db360148361aa42e9f07683876cd08a43202e2287b7459c8537f2d3fda7a7f'));

assert.equal(REPRESENTATIVE_CASES.find(({ id }) => id === 'case-01').values.expression, 'gentle_smile');
assert.equal(REPRESENTATIVE_CASES.find(({ id }) => id === 'case-03').values.pose, 'weight_on_one_leg');

for (const representativeCase of REPRESENTATIVE_CASES) {
  const { id: caseId } = representativeCase;
  const prompt = await readFile(new URL(`docs/testing/art-direction-v0.3.2/${caseId}_prompt.txt`, root), 'utf8');
  assert.ok(prompt.includes(`【STYLE LOCK：${STYLE_LOCK_VERSION}】`), `${caseId}: STYLE LOCK不足`);
  assert.ok(prompt.includes(`【SELECTED ART DIRECTION：${STYLE_LOCK_VERSION}】`), `${caseId}: SELECTED ART DIRECTION不足`);
  assert.equal(prompt, `${compilePrompt(representativeCase)}\n`, `${caseId}: generator出力とfixtureが不一致`);
  assert.equal((prompt.match(/身体比率・衣装錯視：/g) || []).length, 1, `${caseId}: 身体比率指示の重複`);
  assert.equal((prompt.match(/彩色・照明：/g) || []).length, 1, `${caseId}: 彩色指示の重複`);
  assert.ok(!prompt.includes('【SAVE】'), `${caseId}: SAVEブロックが残っている`);
  assert.ok(!prompt.includes('Googleドライブ'), `${caseId}: Googleドライブ指示が残っている`);
  assert.ok(!prompt.includes('IDC_Idol_Standing_Artifacts'), `${caseId}: Driveフォルダ名が残っている`);
}

console.log('Art Direction v0.3.2 preflight: 4 pages, 22 required inputs, 61 mapped options, 27 QA checks, body/color rules, deterministic prompts, and no Drive instructions passed.');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hashLf(value) {
  return createHash('sha256').update(value.replace(/\r\n/g, '\n')).digest('hex');
}
