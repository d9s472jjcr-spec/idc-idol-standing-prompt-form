import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { ART_DIRECTION_QA_GROUPS } from '../src/art-direction-v0.3.2.js';
import { REPRESENTATIVE_CASES } from '../scripts/generate-v0.3.2-representative-prompts.mjs';

const root = new URL('../', import.meta.url);
const representativeQa = await readFile(new URL('docs/testing/art-direction-v0.3.2/representative_qa.md', root), 'utf8');
const qaIds = ART_DIRECTION_QA_GROUPS.flatMap((group) => (
  group.items.map(([itemId]) => `${group.group_id}:${itemId}`)
));
const expectedImageHashes = new Map([
  ['case-01', '69c888414b20c5ee95ae51acedbeccd97a83fc032d9fdfa37cd4737ef74cc7fa'],
  ['case-02', '1275964b76b8cfb0ae17906ec7908387fecacc5cb46e4cc29dcda0d6d2a337e7'],
  ['case-03', 'c41fd8862a79824f1541878ef5281103991e9a004b4c5c49350d431399bd4433']
]);

for (const { id: caseId } of REPRESENTATIVE_CASES) {
  const image = await readFile(new URL(`docs/testing/art-direction-v0.3.2/${caseId}_image.png`, root));
  assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${caseId}: PNG署名不正`);
  assert.ok(image.byteLength > 500_000, `${caseId}: 代表画像が小さすぎる`);
  assert.equal(createHash('sha256').update(image).digest('hex'), expectedImageHashes.get(caseId), `${caseId}: 記録済み画像SHAと不一致`);
  assert.match(representativeQa, new RegExp(`^\\| ${escapeRegExp(caseId)} \\| [^\\n]+ \\| [^\\n]+ \\| Yes \\| FAIL \\|$`, 'm'), `${caseId}: exact-Prompt失敗記録不足`);
  assert.match(representativeQa, new RegExp(`^\\| ${escapeRegExp(caseId)} \\| [^\\n]+ \\| 3 \\| FAIL \\|$`, 'm'), `${caseId}: 3試行FAIL記録不足`);
}

const matrix = new Map();
for (const qaId of qaIds) {
  const row = representativeQa.match(new RegExp(`^\\| ${escapeRegExp(qaId)} \\| (PASS|FAIL) \\| (PASS|FAIL) \\| (PASS|FAIL) \\|$`, 'm'));
  assert.ok(row, `QA確定行不足: ${qaId}`);
  matrix.set(qaId, row.slice(1));
}

for (let caseIndex = 0; caseIndex < REPRESENTATIVE_CASES.length; caseIndex += 1) {
  assert.ok([...matrix.values()].some((values) => values[caseIndex] === 'FAIL'), `${REPRESENTATIVE_CASES[caseIndex].id}: FAIL根拠不足`);
}

assert.equal(qaIds.length, 27);
assert.ok(representativeQa.includes('representative QA failed / publication blocked'));
assert.ok(representativeQa.includes('FAIL (0 / 3 cases); publication blocked after 3 exact-Prompt attempts per case.'));
assert.ok(representativeQa.includes('Pose correction: 0H'));
assert.ok(representativeQa.includes('Google Drive operation: none'));
assert.ok(!representativeQa.includes('| Pending |'));
assert.ok(!representativeQa.includes('PASS (3 / 3 cases)'));

console.log('Art Direction v0.3.2 evidence integrity: three exact-Prompt diagnostic PNGs, frozen hashes, 27 resolved QA rows, and publication-blocked state passed.');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
