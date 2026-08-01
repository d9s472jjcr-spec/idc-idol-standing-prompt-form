const STORAGE_KEY = 'idspf:v0.1:form-state';

const STYLE_LOCK = [
  '現代日本の高品質2Dアイドルゲーム公式立ち絵。',
  '完全な2Dアニメイラストとして描く。',
  '細く滑らかな色付き線画を使い、純黒の太い輪郭線を極力避ける。',
  'セル塗りを基礎に、必要な箇所だけ柔らかなグラデーションと控えめな環境光を重ねる。',
  '顔は写実ではなく洗練されたアニメ記号化表現とし、瞳は多層的で透明感を持たせる。目の大きさは選択値を優先する。',
  '肌は滑らかなアニメ肌とし、選択された肌色を保つ。毛穴、写実的な皮膚凹凸、プラスチック状の強い艶を描かない。',
  '人物の顔、髪、衣装、手、脚、靴を全身で均一な品質に仕上げる。'
].join('\n');

const QUALITY_CONSTRAINTS = [
  '人物は1人だけ描く。',
  '頭頂から靴底まで画面内に収める全身立ち絵。',
  'キャラクターを主役として明瞭に描き、顔、髪、衣装、手足、靴を欠損させない。',
  '手指、腕、脚、足、靴を自然につなぎ、余分な指や手足を作らない。',
  '衣装は身体へ自然に接続し、装飾や靴を浮かせたり融合させたりしない。',
  '選択された顔、髪、体格、衣装、表情、ポーズ、背景、照明を優先する。',
  '体型、バスト、ヒップは選択値に従う自然な全身シルエットとして表現し、過度に性的に強調しない。'
].join('\n');

const NEGATIVE_CONSTRAINTS = [
  '写真、実写、半写実、3Dレンダー、人形風、厚い黒線、油絵風の厚塗りにしない。',
  '文字、ロゴ、透かし、署名、ランダムな疑似文字を入れない。',
  '追加人物、顔や身体の切り取り、余分または欠けた手足、融合した指、変形した足や靴を避ける。',
  'ぼやけた顔、濁った瞳、溶けた髪、身体と融合した衣服を避ける。'
].join('\n');

let characterMaster;
let sceneMaster;
let state = loadState();
let generatedPrompt = '';
let generatedTimestamp = '';

const DRIVE_PARENT_FOLDER = 'IDC_Idol_Standing_Artifacts';

function buildSaveInstructions(timestamp) {
  return [
    `画像生成後、Googleドライブの「${DRIVE_PARENT_FOLDER}」直下に「${timestamp}」フォルダを作成する。`,
    `この依頼文全文を「${timestamp}_prompt.txt」、生成画像を「${timestamp}_image.png」として同じフォルダへ保存する。`,
    'Googleドライブ連携を利用できない場合は、保存したと表現しない。'
  ].join('\n');
}

const tabLabels = {
  intro: '基本情報',
  face_eye_skin: '顔・目・肌',
  hair: '髪',
  body: '体格',
  outfit: '衣装',
  scene: 'シーン',
  generate: '生成'
};

const tabOrder = ['intro', 'face_eye_skin', 'hair', 'body', 'outfit', 'scene', 'generate'];

init().catch((error) => {
  console.error(error);
  setStatus('Masterの読み込みに失敗しました。HTTPサーバー経由で開いてください。', 'error');
});

async function init() {
  [characterMaster, sceneMaster] = await Promise.all([
    fetch('./data/master/character-master.json').then(assertOk).then((r) => r.json()),
    fetch('./data/master/scene-master.json').then(assertOk).then((r) => r.json())
  ]);

  renderTabs();
  renderCharacterPanels();
  renderScenePanel();
  bindActions();
  applyUnderwearRules({ announce: false });
  syncUI();
  switchTab('intro');
}

function assertOk(response) {
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response;
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderTabs() {
  const nav = document.querySelector('#tab-nav');
  nav.innerHTML = tabOrder.map((id) => (
    `<button type="button" class="tab-button" data-tab="${id}">${tabLabels[id]}</button>`
  )).join('');

  nav.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tab]');
    if (button) switchTab(button.dataset.tab);
  });
}

function renderCharacterPanels() {
  const host = document.querySelector('#dynamic-panels');
  const sections = [...characterMaster.sections].sort((a, b) => a.order - b.order);
  host.innerHTML = sections.map((section) => renderSectionPanel(section)).join('');
}

function renderScenePanel() {
  const host = document.querySelector('#dynamic-panels');
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.dataset.panel = 'scene';
  panel.id = 'panel-scene';
  panel.innerHTML = `
    <div id="underwear-safety-banner" class="safety-banner">
      下着カテゴリでは安全な衣装資料として生成するため、20歳以上の成人女性、基本立ち、白背景、スタジオ照明に固定し、表情をニュートラルまたは微笑みに制限します。
    </div>
    <div class="section-header">
      <p class="eyebrow">SCENE</p>
      <h2>シーン</h2>
      <p class="subtitle">構図は「人物1人・全身立ち絵」で固定されています。</p>
    </div>
    ${[...sceneMaster.items].sort((a, b) => a.order - b.order).map((item) => renderItem(item, 'scene')).join('')}
  `;
  host.appendChild(panel);
}

function renderSectionPanel(section) {
  return `
    <section id="panel-${section.section_id}" class="panel" data-panel="${section.section_id}">
      <div class="section-header">
        <p class="eyebrow">CHARACTER</p>
        <h2>${escapeHtml(section.label)}</h2>
      </div>
      ${[...section.items].sort((a, b) => a.order - b.order).map((item) => renderItem(item, 'character')).join('')}
    </section>
  `;
}

function renderItem(item, domain) {
  return `
    <article class="section-card" data-item-card="${item.item_id}">
      <div class="field-label">
        <span>${escapeHtml(item.label)}</span>
        ${item.required ? '<span class="required">必須</span>' : ''}
      </div>
      <div class="option-grid">
        ${item.options.map((option) => `
          <button
            type="button"
            class="option-button"
            data-domain="${domain}"
            data-item-id="${item.item_id}"
            data-option-id="${option.option_id}"
          >${escapeHtml(option.label)}</button>
        `).join('')}
      </div>
      ${item.definition ? `<p class="field-hint">${escapeHtml(item.definition)}</p>` : ''}
    </article>
  `;
}

function bindActions() {
  document.addEventListener('click', (event) => {
    const optionButton = event.target.closest('.option-button');
    if (!optionButton || optionButton.disabled) return;
    selectOption(optionButton.dataset.itemId, optionButton.dataset.optionId);
  });

  document.querySelector('#generate-button').addEventListener('click', generatePrompt);
  document.querySelector('#copy-button').addEventListener('click', copyPrompt);
  document.querySelector('#download-button').addEventListener('click', downloadPrompt);
  document.querySelector('#reset-button').addEventListener('click', resetForm);
}

function selectOption(itemId, optionId) {
  state[itemId] = optionId;
  applyUnderwearRules({ announce: true });
  saveState();
  generatedPrompt = '';
  generatedTimestamp = '';
  document.querySelector('#prompt-output').value = '';
  document.querySelector('#copy-button').disabled = true;
  document.querySelector('#download-button').disabled = true;
  syncUI();
}

function applyUnderwearRules({ announce }) {
  const underwear = state.outfit_category === 'underwear';
  const banner = document.querySelector('#underwear-safety-banner');
  if (banner) banner.classList.toggle('visible', underwear);

  if (!underwear) return;

  let changed = false;
  if (state.face_impression === 'youthful') {
    delete state.face_impression;
    changed = true;
  }
  if (!['neutral', 'gentle_smile'].includes(state.expression)) {
    state.expression = 'neutral';
    changed = true;
  }
  const forced = {
    pose: 'basic_standing',
    background: 'white',
    lighting: 'bright_studio'
  };
  Object.entries(forced).forEach(([itemId, optionId]) => {
    if (state[itemId] !== optionId) {
      state[itemId] = optionId;
      changed = true;
    }
  });

  if (changed) saveState();
  if (announce && changed) {
    setStatus('下着カテゴリの安全ルールを適用しました。', 'success');
  }
}

function syncUI() {
  const underwear = state.outfit_category === 'underwear';

  document.querySelectorAll('.option-button').forEach((button) => {
    const { itemId, optionId } = button.dataset;
    button.classList.toggle('selected', state[itemId] === optionId);
    button.disabled = isOptionDisabled(itemId, optionId, underwear);
  });

  const banner = document.querySelector('#underwear-safety-banner');
  if (banner) banner.classList.toggle('visible', underwear);
  updateProgress();
}

function isOptionDisabled(itemId, optionId, underwear) {
  if (!underwear) return false;
  if (itemId === 'face_impression' && optionId === 'youthful') return true;
  if (itemId === 'expression' && !['neutral', 'gentle_smile'].includes(optionId)) return true;
  if (itemId === 'pose' && optionId !== 'basic_standing') return true;
  if (itemId === 'background' && optionId !== 'white') return true;
  if (itemId === 'lighting' && optionId !== 'bright_studio') return true;
  return false;
}

function allItems() {
  const characterItems = characterMaster.sections.flatMap((section) => section.items);
  return [...characterItems, ...sceneMaster.items];
}

function updateProgress() {
  const required = allItems().filter((item) => item.required);
  const completed = required.filter((item) => Boolean(state[item.item_id])).length;
  const percent = required.length ? Math.round((completed / required.length) * 100) : 0;
  document.querySelector('#progress-text').textContent = `${completed} / ${required.length}`;
  document.querySelector('#progress-bar').style.width = `${percent}%`;
}

function validate() {
  const missing = allItems()
    .filter((item) => item.required && !state[item.item_id])
    .map((item) => item.label);
  return missing;
}

function generatePrompt() {
  applyUnderwearRules({ announce: false });
  syncUI();

  const missing = validate();
  if (missing.length) {
    setStatus(`未入力: ${missing.join('、')}`, 'error');
    switchTab(findPanelForItem(allItems().find((item) => item.label === missing[0])?.item_id));
    return;
  }

  generatedTimestamp = formatTimestamp(new Date());
  generatedPrompt = compilePrompt(generatedTimestamp);
  document.querySelector('#prompt-output').value = generatedPrompt;
  document.querySelector('#copy-button').disabled = false;
  document.querySelector('#download-button').disabled = false;
  setStatus('最終プロンプトを生成しました。', 'success');
}

function compilePrompt(timestamp) {
  const byId = buildItemIndex();
  const selected = (itemId) => {
    const item = byId.get(itemId);
    const option = item.options.find((entry) => entry.option_id === state[itemId]);
    if (!option) throw new Error(`選択値が見つかりません: ${itemId}`);
    return option;
  };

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

  const scene = ['expression', 'pose', 'background', 'lighting']
    .map((id) => selected(id).output_ja).join('。');
  const fixed = sceneMaster.fixed_values.map((entry) => entry.output_ja).join('。');

  const underwear = state.outfit_category === 'underwear';
  const safetyBlock = underwear ? `\n\n【下着カテゴリ安全条件】\n20歳以上の成人女性として描く。\n一般的で不透明な下着を着用した、非性的な衣装資料・キャラクター資料として描く。\n自然な直立姿勢、ニュートラルまたは自然な微笑み、白背景、明るいスタジオ照明。\n胸部や臀部を強調しない。未成年表現、挑発的な演出、透け、脱衣途中、衣服をずらす表現、フェティッシュまたは性的な演出を含めない。` : '';

  return `次の条件に従って、画像を1枚生成してください。\n\n【REQUEST】\n${fixed}。\n\n【STYLE】\n${STYLE_LOCK}\n\n【CHARACTER：顔・目・肌】\n${face}。\n\n【CHARACTER：髪】\n${hair}。\n\n【CHARACTER：体格】\n${body}。\n\n【OUTFIT】\n${outfit}。\n\n【SCENE】\n${scene}。${safetyBlock}\n\n【QUALITY CONSTRAINTS】\n${QUALITY_CONSTRAINTS}\n\n【NEGATIVE CONSTRAINTS】\n${NEGATIVE_CONSTRAINTS}\n\n【SAVE】\n${buildSaveInstructions(timestamp)}`;
}

function buildItemIndex() {
  return new Map(allItems().map((item) => [item.item_id, item]));
}

function findPanelForItem(itemId) {
  if (!itemId) return 'intro';
  const section = characterMaster.sections.find((entry) => entry.items.some((item) => item.item_id === itemId));
  return section?.section_id || (sceneMaster.items.some((item) => item.item_id === itemId) ? 'scene' : 'intro');
}

async function copyPrompt() {
  if (!generatedPrompt) return;
  try {
    await navigator.clipboard.writeText(generatedPrompt);
    setStatus('クリップボードへコピーしました。', 'success');
  } catch {
    document.querySelector('#prompt-output').select();
    document.execCommand('copy');
    setStatus('プロンプトをコピーしました。', 'success');
  }
}

function downloadPrompt() {
  if (!generatedPrompt) return;
  const timestamp = generatedTimestamp || formatTimestamp(new Date());
  const blob = new Blob([generatedPrompt], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${timestamp}_prompt.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  setStatus(`${timestamp}_prompt.txt をダウンロードしました。`, 'success');
}

function resetForm() {
  if (!window.confirm('すべての入力を削除しますか？')) return;
  state = {};
  generatedPrompt = '';
  generatedTimestamp = '';
  localStorage.removeItem(STORAGE_KEY);
  document.querySelector('#prompt-output').value = '';
  document.querySelector('#copy-button').disabled = true;
  document.querySelector('#download-button').disabled = true;
  setStatus('入力をリセットしました。', 'success');
  syncUI();
  switchTab('intro');
}

function switchTab(tabId) {
  const resolved = tabOrder.includes(tabId) ? tabId : 'intro';
  document.querySelectorAll('.panel').forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === resolved));
  document.querySelectorAll('.tab-button').forEach((button) => button.classList.toggle('active', button.dataset.tab === resolved));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setStatus(message, type = '') {
  const node = document.querySelector('#status-message');
  if (!node) return;
  node.textContent = message;
  node.className = `status-message ${type}`.trim();
}

function formatTimestamp(date) {
  const p = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}_${p(date.getHours())}${p(date.getMinutes())}${p(date.getSeconds())}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
