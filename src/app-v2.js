const STORAGE_KEY = 'idspf:v0.2:form-state';
const STYLE_LOCK_VERSION = 'idol-standing-style-v0.2-central-target';

const STYLE_LOCK = [
  '現代日本の高品質2Dアイドルゲーム公式立ち絵。高品質ソーシャルゲームのキャラクタープロフィール画面に載る、明るく華やかで可愛さの強い仕上がりにする。',
  '完全な2Dアニメイラストとして描き、写真・半写実・3Dレンダーには寄せない。',
  '線画は細く滑らかな色付き線画。純黒を極力使わず、髪・肌影・衣装の色に近い濃色を使う。人物外周は内部線よりわずかに太く、目と上まつ毛を顔内で最も高いコントラスト、鼻周辺を最も低いコントラストにする。',
  '顔は現代アニメらしい洗練された記号化表現。選択された顔型と印象を保ちながら、輪郭は滑らか、頬は柔らかく、顎は小さく尖りすぎない。鼻は点・短線・淡い影で最小限、口は小さく明確なアニメ表現にする。',
  '瞳は選択された形・大きさ・目尻・色を厳守する。虹彩外周を濃く、上部を暗く下部を明るくした縦グラデーション、明瞭な小さめの瞳孔、大きな主ハイライト1つ、複数の小ハイライト、虹彩下部の淡い反射光を持つ、多層で宝石のように透明感のある瞳にする。左右の瞳で光源とハイライト位置を一致させる。',
  '上まぶたと束状の上まつ毛をやや強くし、下まぶたと下まつ毛は短い部分線で控えめにする。アイラインとまつ毛は純黒ではなく濃い赤茶・紫・髪色に近い色を使う。',
  '肌は選択された肌色を保つ高明度で滑らかなアニメ肌。セル影を基礎とし、影色には灰色ではなくピンク・紫・赤茶を使う。顔中央は明るく、頬に淡い血色と柔らかなハイライトを入れる。毛穴・皺・写実的な皮膚凹凸・濡れた唇の艶は描かない。',
  '髪は選択された髪色・髪型・前髪・長さ・髪質を厳守する。無数の細線ではなく大束・中束・細束に整理し、細い毛先と髪色に調和する帯状ハイライトを入れる。',
  '彩色はセル塗り主体。必要箇所だけ柔らかなグラデーションと環境光を重ね、高明度・やや高彩度・柔らかな発色を保つ。濁った色、重い厚塗り、写実的な陰影にしない。',
  '人物は7頭身前後の現代アニメ体型を基準に、選択された身長・体型・バスト・ヒップを自然な全身シルエットとして反映する。顔だけでなく髪・衣装・手・脚・靴まで同じ描画密度で仕上げる。',
  '立ち絵としてキャラクターの形と衣装が明確に読めることを最優先し、選択された背景と照明の中でも顔と衣装の固有色を失わせない。'
].join('\n');

const QUALITY_CONSTRAINTS = [
  '人物は1人だけ描く。',
  '頭頂から靴底まで画面内に収める全身立ち絵。',
  '選択された顔、目、肌、髪、体格、衣装、表情、ポーズ、背景、照明を最優先し、画風側の一般化で上書きしない。',
  '顔、髪、衣装、手、脚、靴を全身で均一な解像度と完成度にする。',
  '手指、腕、脚、足、靴を自然につなぎ、余分な指や手足を作らない。',
  '衣装は身体へ自然に接続し、装飾や靴を浮かせたり融合させたりしない。',
  '体型、バスト、ヒップは選択値に従って自然に反映し、意図しない誇張や縮小を行わない。'
].join('\n');

const NEGATIVE_CONSTRAINTS = [
  '写真、実写、半写実、3Dレンダー、ゲーム内3Dモデル、人形風、プラスチック肌にしない。',
  '写実的な鼻筋・鼻孔・唇・毛穴・皮膚ノイズを描かない。',
  '太く均一な黒線、油絵風の厚塗り、水彩、スケッチ、低彩度で濁った配色にしない。',
  '2〜5頭身のデフォルメ、頭身崩れ、顔だけ幼児化した不均衡な体型にしない。',
  '過剰なレンズフレア、強いブルーム、顔を隠す光粒子、人物情報を潰す暗い影を使わない。',
  '文字、ロゴ、透かし、署名、ランダムな疑似文字を入れない。',
  '追加人物、顔や身体の切り取り、余分または欠けた手足、融合した指、変形した足や靴を避ける。',
  'ぼやけた顔、濁った瞳、左右で異なる瞳の光源、溶けた髪、身体と融合した衣服を避ける。'
].join('\n');

const DRIVE_PARENT_FOLDER = 'IDC_Idol_Standing_Artifacts';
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

let characterMaster;
let sceneMaster;
let state = loadState();
let generatedPrompt = '';
let generatedTimestamp = '';
let activeTab = 'intro';

init().catch((error) => {
  console.error(error);
  setStatus('Masterの読み込みに失敗しました。ページを再読み込みしてください。', 'error');
});

async function init() {
  [characterMaster, sceneMaster] = await Promise.all([
    fetch('./data/master/character-master.json').then(assertOk).then((response) => response.json()),
    fetch('./data/master/scene-master.json').then(assertOk).then((response) => response.json())
  ]);

  renderTabs();
  renderCharacterPanels();
  renderScenePanel();
  bindActions();
  applyUnderwearRules({ announce: false });
  syncUI();
  switchTab('intro', false);
  setStatus(`画風 ${STYLE_LOCK_VERSION} を固定適用します。入力内容はブラウザ内へ自動保存されます。`);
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
    `<button type="button" class="tab-button" data-tab="${id}" role="tab">${tabLabels[id]}</button>`
  )).join('');

  nav.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tab]');
    if (button) switchTab(button.dataset.tab);
  });
}

function renderCharacterPanels() {
  const host = document.querySelector('#dynamic-panels');
  const sections = [...characterMaster.sections].sort((left, right) => left.order - right.order);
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
      下着カテゴリでは、20歳以上の成人女性による非性的な衣装資料として生成します。基本立ち・白背景・スタジオ照明へ固定し、表情はニュートラルまたは微笑みに制限します。
    </div>
    <div class="section-context">
      <strong>シーン</strong>
      <span>構図は人物1人・全身立ち絵で固定</span>
    </div>
    <div class="field-list">
      ${[...sceneMaster.items].sort((left, right) => left.order - right.order).map((item) => renderItem(item, 'scene')).join('')}
    </div>
  `;
  host.appendChild(panel);
}

function renderSectionPanel(section) {
  return `
    <section id="panel-${section.section_id}" class="panel" data-panel="${section.section_id}">
      <div class="section-context">
        <strong>${escapeHtml(section.label)}</strong>
        <span>Character Master</span>
      </div>
      <div class="field-list">
        ${[...section.items].sort((left, right) => left.order - right.order).map((item) => renderItem(item, 'character')).join('')}
      </div>
    </section>
  `;
}

function renderItem(item, domain) {
  const options = item.options || [];
  return `
    <article class="field-card" data-item-card="${item.item_id}">
      <div class="field-heading">
        <span class="field-label">${escapeHtml(item.label)}</span>
        ${item.required ? '<span class="required">必須</span>' : ''}
        <code class="field-id">${escapeHtml(item.item_id)}</code>
      </div>
      <details class="choice-picker" data-picker-item="${item.item_id}">
        <summary class="picker-summary">
          <span class="choice-copy">
            <strong class="choice-name" data-picker-label>選択してください</strong>
            <small class="option-summary" data-picker-summary>${options.length}件から選択</small>
          </span>
        </summary>
        <div class="choice-list">
          ${options.map((option) => `
            <label class="choice-option">
              <input
                class="choice-input"
                type="radio"
                name="${item.item_id}"
                value="${option.option_id}"
                data-domain="${domain}"
                data-item-id="${item.item_id}"
                data-option-id="${option.option_id}"
              />
              <span class="choice-copy">
                <strong class="choice-name">${escapeHtml(option.label)}</strong>
                <small class="option-summary">${escapeHtml(option.output_ja || option.label)}</small>
              </span>
            </label>
          `).join('')}
        </div>
      </details>
      ${item.definition ? `<p class="field-note">${escapeHtml(item.definition)}</p>` : ''}
    </article>
  `;
}

function bindActions() {
  document.addEventListener('change', (event) => {
    const input = event.target.closest('.choice-input');
    if (!input || input.disabled) return;
    selectOption(input.dataset.itemId, input.dataset.optionId, input);
  });

  document.querySelector('#generate-button').addEventListener('click', generatePrompt);
  document.querySelector('#dock-generate-button').addEventListener('click', generatePrompt);
  document.querySelector('#copy-button').addEventListener('click', copyPrompt);
  document.querySelector('#download-button').addEventListener('click', downloadPrompt);
  document.querySelector('#reset-button').addEventListener('click', resetForm);
  document.querySelector('#previous-button').addEventListener('click', () => movePage(-1));
  document.querySelector('#next-button').addEventListener('click', () => movePage(1));
}

function selectOption(itemId, optionId, input) {
  state[itemId] = optionId;
  input?.closest('details')?.removeAttribute('open');
  applyUnderwearRules({ announce: true });
  saveState();
  invalidateGeneratedPrompt();
  syncUI();
}

function invalidateGeneratedPrompt() {
  generatedPrompt = '';
  generatedTimestamp = '';
  document.querySelector('#prompt-output').value = '';
  document.querySelector('#copy-button').disabled = true;
  document.querySelector('#download-button').disabled = true;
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
  if (announce && changed) setStatus('下着カテゴリの安全ルールを適用しました。', 'success');
}

function syncUI() {
  const underwear = state.outfit_category === 'underwear';

  document.querySelectorAll('.choice-input').forEach((input) => {
    const { itemId, optionId } = input.dataset;
    input.checked = state[itemId] === optionId;
    input.disabled = isOptionDisabled(itemId, optionId, underwear);
  });

  const itemIndex = buildItemIndex();
  document.querySelectorAll('[data-picker-item]').forEach((picker) => {
    const itemId = picker.dataset.pickerItem;
    const item = itemIndex.get(itemId);
    const option = item?.options.find((entry) => entry.option_id === state[itemId]);
    const label = picker.querySelector('[data-picker-label]');
    const summary = picker.querySelector('[data-picker-summary]');
    if (label) label.textContent = option?.label || '選択してください';
    if (summary) summary.textContent = option?.output_ja || `${item?.options.length || 0}件から選択`;
  });

  const banner = document.querySelector('#underwear-safety-banner');
  if (banner) banner.classList.toggle('visible', underwear);
  updateProgress();
  updateSelectionSummary();
  updatePageControls();
  updateValidationSummary();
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

function buildItemIndex() {
  return new Map(allItems().map((item) => [item.item_id, item]));
}

function getSelectedOption(itemId) {
  const item = buildItemIndex().get(itemId);
  return item?.options.find((entry) => entry.option_id === state[itemId]) || null;
}

function updateProgress() {
  const required = allItems().filter((item) => item.required);
  const completed = required.filter((item) => Boolean(state[item.item_id])).length;
  const percent = required.length ? Math.round((completed / required.length) * 100) : 0;
  document.querySelector('#progress-text').textContent = `${completed} / ${required.length}`;
  document.querySelector('#progress-bar').style.width = `${percent}%`;
}

function validate() {
  return allItems().filter((item) => item.required && !state[item.item_id]);
}

function updateValidationSummary() {
  const node = document.querySelector('#validation-summary');
  const missing = validate();
  if (generatedPrompt) {
    node.className = 'status-banner success';
    node.textContent = `プロンプト生成済み／画風 ${STYLE_LOCK_VERSION}`;
  } else if (missing.length === 0) {
    node.className = 'status-banner success';
    node.textContent = `生成可能：未入力 0件／画風 ${STYLE_LOCK_VERSION}`;
  } else {
    node.className = 'status-banner warning';
    node.textContent = `未入力 ${missing.length}件／画風 ${STYLE_LOCK_VERSION}`;
  }
}

function updateSelectionSummary() {
  const host = document.querySelector('#selection-summary');
  const groups = characterMaster.sections.map((section) => ({
    label: section.label,
    items: section.items
  }));
  groups.push({ label: 'シーン', items: sceneMaster.items });

  const html = groups.map((group) => {
    const chips = group.items.map((item) => {
      const option = getSelectedOption(item.item_id);
      return option ? `<span class="summary-chip">${escapeHtml(item.label)}：${escapeHtml(option.label)}</span>` : '';
    }).filter(Boolean);
    if (chips.length === 0) return '';
    return `<div class="summary-group"><strong class="summary-group-title">${escapeHtml(group.label)}</strong><div class="summary-chips">${chips.join('')}</div></div>`;
  }).filter(Boolean).join('');

  host.innerHTML = html || '<p class="summary-empty">まだ選択されていません。</p>';
}

function generatePrompt() {
  applyUnderwearRules({ announce: false });
  syncUI();
  const missing = validate();
  if (missing.length) {
    setStatus(`未入力: ${missing.map((item) => item.label).join('、')}`, 'error');
    switchTab(findPanelForItem(missing[0].item_id));
    return;
  }

  generatedTimestamp = formatTimestamp(new Date());
  generatedPrompt = compilePrompt(generatedTimestamp);
  document.querySelector('#prompt-output').value = generatedPrompt;
  document.querySelector('#copy-button').disabled = false;
  document.querySelector('#download-button').disabled = false;
  switchTab('generate', false);
  syncUI();
  setStatus(`最終プロンプトを生成しました。画風 ${STYLE_LOCK_VERSION} を適用済みです。`, 'success');
  window.setTimeout(() => {
    document.querySelector('.preview-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 0);
}

function compilePrompt(timestamp) {
  const selected = (itemId) => {
    const option = getSelectedOption(itemId);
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
  if (!template) throw new Error(`衣装テンプレートが見つかりません: ${outfitCategory.template_profile_id}`);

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
  const safetyBlock = underwear
    ? `\n\n【下着カテゴリ安全条件】\n20歳以上の成人女性として描く。\n一般的で不透明な下着を着用した、非性的な衣装資料・キャラクター資料として描く。\n自然な直立姿勢、ニュートラルまたは自然な微笑み、白背景、明るいスタジオ照明。\n胸部や臀部を強調しない。未成年表現、挑発的な演出、透け、脱衣途中、衣服をずらす表現、フェティッシュまたは性的な演出を含めない。`
    : '';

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
${scene}。${safetyBlock}

【QUALITY CONSTRAINTS】
${QUALITY_CONSTRAINTS}

【NEGATIVE CONSTRAINTS】
${NEGATIVE_CONSTRAINTS}

【SAVE】
${buildSaveInstructions(timestamp)}`;
}

function buildSaveInstructions(timestamp) {
  return [
    `画像生成後、Googleドライブの「${DRIVE_PARENT_FOLDER}」直下に「${timestamp}」フォルダを作成する。`,
    `この依頼文全文を「${timestamp}_prompt.txt」、生成画像を「${timestamp}_image.png」として同じフォルダへ保存する。`,
    'Googleドライブ連携を利用できない場合は、保存したと表現しない。'
  ].join('\n');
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
  localStorage.removeItem(STORAGE_KEY);
  invalidateGeneratedPrompt();
  setStatus('入力をリセットしました。', 'success');
  syncUI();
  switchTab('intro');
}

function movePage(direction) {
  const currentIndex = tabOrder.indexOf(activeTab);
  const nextIndex = Math.min(tabOrder.length - 1, Math.max(0, currentIndex + direction));
  if (nextIndex !== currentIndex) switchTab(tabOrder[nextIndex]);
}

function switchTab(tabId, shouldScroll = true) {
  const resolved = tabOrder.includes(tabId) ? tabId : 'intro';
  activeTab = resolved;
  document.querySelectorAll('.panel').forEach((panel) => {
    const active = panel.dataset.panel === resolved;
    panel.classList.toggle('active', active);
    panel.setAttribute('aria-hidden', String(!active));
  });
  document.querySelectorAll('.tab-button').forEach((button) => {
    const active = button.dataset.tab === resolved;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  updatePageControls();
  if (shouldScroll) document.querySelector('.toolbar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function updatePageControls() {
  const index = tabOrder.indexOf(activeTab);
  document.querySelector('#current-page-label').textContent = tabLabels[activeTab];
  document.querySelector('#current-page-step').textContent = `${index + 1} / ${tabOrder.length}`;
  document.querySelector('#previous-button').disabled = index <= 0;
  document.querySelector('#next-button').disabled = index >= tabOrder.length - 1;
  document.querySelector('#next-button').textContent = index === tabOrder.length - 2 ? '生成へ →' : '次へ →';
}

function setStatus(message, type = '') {
  const node = document.querySelector('#status-message');
  if (!node) return;
  node.textContent = message;
  node.className = `status-message ${type}`.trim();
}

function formatTimestamp(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
