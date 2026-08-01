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
} from '../src/art-direction-v0.3.1.js';

const root = new URL('../', import.meta.url);
const characterMaster = JSON.parse(await readFile(new URL('data/master/character-master.json', root), 'utf8'));
const sceneMaster = JSON.parse(await readFile(new URL('data/master/scene-master.json', root), 'utf8'));
const appSource = await readFile(new URL('src/app-v2.js', root), 'utf8');
const legacyAppSource = await readFile(new URL('src/app.js', root), 'utf8');
const representativeGenerator = await readFile(new URL('scripts/generate-v0.3.1-representative-prompts.mjs', root), 'utf8');
const indexSource = await readFile(new URL('index.html', root), 'utf8');
const stylesSource = await readFile(new URL('styles.css', root), 'utf8');
const specification = await readFile(new URL('docs/specifications/art-direction-v0.3.1.md', root), 'utf8');
const representativeQa = await readFile(new URL('docs/testing/art-direction-v0.3.1/representative_qa.md', root), 'utf8');

assert.equal(STYLE_LOCK_VERSION, 'idol-standing-style-v0.3.1-art-direction');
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
  '眼裂、白目、上下瞼、虹彩の重なりを一体として設計する',
  '周囲の光色を映す',
  '上瞼と上まつ毛は一体の濃色面として扱い',
  '鼻筋を線で描かず',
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
assert.equal(qaItems.length, 20);
assert.equal(new Set(qaItems).size, qaItems.length);
for (const itemId of ['face_expression:eye-geometry', 'face_expression:upper-lash', 'face_expression:nose-rendering']) {
  assert.ok(qaItems.includes(itemId), `v0.3.1 QA不足: ${itemId}`);
}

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

assert.ok(indexSource.includes('v0.3.1-art-direction'));
assert.ok(indexSource.includes('Style v0.3.1'));
assert.ok(indexSource.includes('id="art-direction-qa"'));
assert.ok(indexSource.includes('チェック完了は画像の採用・公開を意味しません'));
assert.ok(indexSource.includes('<span id="current-page-step">1 / 4</span>'));
assert.ok(indexSource.includes('<aside class="preview-panel" aria-label="出力プレビュー" hidden>'));
assert.ok(!indexSource.includes('id="panel-intro"'));
assert.ok(!indexSource.includes('>基本情報<'));
assert.ok(stylesSource.includes('.content-grid.preview-visible'));
assert.ok(stylesSource.includes('.preview-panel[hidden] { display: none; }'));

assert.ok(specification.includes('adopted / published / representative image QA passed'));
assert.ok(specification.includes('髪、手足、衣装を画面外へ切る構図'));
assert.ok(specification.includes('localStorageキー`idspf:v0.2:form-state`を維持'));

for (const caseId of ['case-01', 'case-02', 'case-03']) {
  const prompt = await readFile(new URL(`docs/testing/art-direction-v0.3.1/${caseId}_prompt.txt`, root), 'utf8');
  const image = await readFile(new URL(`docs/testing/art-direction-v0.3.1/${caseId}_image.png`, root));
  assert.ok(prompt.includes(`【STYLE LOCK：${STYLE_LOCK_VERSION}】`), `${caseId}: STYLE LOCK不足`);
  assert.ok(prompt.includes(`【SELECTED ART DIRECTION：${STYLE_LOCK_VERSION}】`), `${caseId}: SELECTED ART DIRECTION不足`);
  assert.ok(!prompt.includes('【SAVE】'), `${caseId}: SAVEブロックが残っている`);
  assert.ok(!prompt.includes('Googleドライブ'), `${caseId}: Googleドライブ指示が残っている`);
  assert.ok(!prompt.includes('IDC_Idol_Standing_Artifacts'), `${caseId}: Driveフォルダ名が残っている`);
  assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${caseId}: PNG署名不正`);
  assert.ok(image.byteLength > 1_000_000, `${caseId}: 代表画像が小さすぎる`);
  assert.ok(representativeQa.includes(`| ${caseId.slice(-2)} |`), `${caseId}: QA記録不足`);
}
assert.ok(representativeQa.includes('PASS (3 / 3 cases, first generation)'));

console.log('Art Direction v0.3.1 regression: 4 pages, generation-only Prompt UI, 61 mapped options, 20 QA checks, and compatibility boundaries passed.');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
