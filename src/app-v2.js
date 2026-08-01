import {
  ART_DIRECTION_QA_GROUPS,
  NEGATIVE_CONSTRAINTS,
  QUALITY_CONSTRAINTS,
  STYLE_LOCK,
  STYLE_LOCK_VERSION,
  assertArtDirectionCoverage,
  buildSelectedArtDirection
} from './art-direction-v0.3.1.js';

const STORAGE_KEY = 'idspf:v0.2:form-state';

const DRIVE_PARENT_FOLDER = 'IDC_Idol_Standing_Artifacts';
const tabLabels = {
  appearance: '顔・目・肌・髪',
  body_outfit: '体格・衣装',
  scene: 'シーン',
  generate: '生成'
};
const tabOrder = ['appearance', 'body_outfit', 'scene', 'generate'];
const characterPageGroups = [
  {
    panelId: 'appearance',
    sectionIds: ['face_eye_skin', 'hair']
  },
  {
    panelId: 'body_outfit',
    sectionIds: ['body', 'outfit']
  }
];

let characterMaster;
let sceneMaster;
let state = loadState();
let generatedPrompt = '';
let generatedTimestamp = '';
let activeTab = 'appearance';

init().catch((error) => {
  console.error(error);
  setStatus('Masterの読み込みに失敗しました。ページを再読み込みしてください。', 'error');
});

async function init() {
  [characterMaster, sceneMaster] = await Promise.all([
    fetch('./data/master/character-master.json').then(assertOk).then((response) => response.json()),
    fetch('./data/master/scene-master.json').then(assertOk).then((response) => response.json())
  ]);

  assertArtDirectionCoverage(characterMaster, sceneMaster);
  renderTabs();
  renderCharacterPanels();
  renderScenePanel();
  renderArtDirectionQa();
  bindActions();
  applyUnderwearRules({ announce: false });
  syncUI();
  switchTab('appearance', false);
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
  const sectionsById = new Map(characterMaster.sections.map((section) => [section.section_id, section]));
  host.innerHTML = characterPageGroups.map((group) => renderCharacterPage(group, sectionsById)).join('');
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

function renderCharacterPage(group, sectionsById) {
  const sections = group.sectionIds.map((sectionId) => {
    const section = sectionsById.get(sectionId);
    if (!section) throw new Error(`Character Masterセクションが見つかりません: ${sectionId}`);
    return section;
  });

  return `
    <section id="panel-${group.panelId}" class="panel" data-panel="${group.panelId}">
      ${sections.map((section) => `
        <div class="section-context" data-character-section="${section.section_id}">
          <strong>${escapeHtml(section.label)}</strong>
          <span>Character Master</span>
        </div>
        <div class="field-list">
          ${[...section.items].sort((left, right) => left.order - right.order).map((item) => renderItem(item, 'character')).join('')}
        </div>
      `).join('')}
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

function renderArtDirectionQa() {
  const host = document.querySelector('#art-direction-qa-list');
  if (!host) return;
  host.innerHTML = ART_DIRECTION_QA_GROUPS.map((group) => `
    <fieldset class="qa-group">
      <legend>${escapeHtml(group.label)}</legend>
      ${group.items.map(([itemId, label]) => `
        <label class="qa-item">
          <input class="qa-check" type="checkbox" data-qa-item="${escapeHtml(group.group_id)}:${escapeHtml(itemId)}" />
          <span>${escapeHtml(label)}</span>
        </label>
      `).join('')}
    </fieldset>
  `).join('');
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
  setArtDirectionQaVisible(false);
}

function setArtDirectionQaVisible(visible) {
  const panel = document.querySelector('#art-direction-qa');
  if (!panel) return;
  panel.hidden = !visible;
  panel.open = visible;
  panel.querySelectorAll('.qa-check').forEach((input) => {
    input.checked = false;
  });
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
  setArtDirectionQaVisible(true);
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

  const expression = selected('expression');
  const pose = selected('pose');
  const background = selected('background');
  const lighting = selected('lighting');
  const scene = [expression, pose, background, lighting]
    .map((option) => option.output_ja).join('。');
  const selectedArtDirection = buildSelectedArtDirection({
    expression,
    pose,
    background,
    lighting,
    outfitCategory
  });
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

【SELECTED ART DIRECTION：${STYLE_LOCK_VERSION}】
${selectedArtDirection}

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
  if (!itemId) return 'appearance';
  const section = characterMaster.sections.find((entry) => entry.items.some((item) => item.item_id === itemId));
  const page = characterPageGroups.find((group) => group.sectionIds.includes(section?.section_id));
  return page?.panelId || (sceneMaster.items.some((item) => item.item_id === itemId) ? 'scene' : 'appearance');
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
  switchTab('appearance');
}

function movePage(direction) {
  const currentIndex = tabOrder.indexOf(activeTab);
  const nextIndex = Math.min(tabOrder.length - 1, Math.max(0, currentIndex + direction));
  if (nextIndex !== currentIndex) switchTab(tabOrder[nextIndex]);
}

function switchTab(tabId, shouldScroll = true) {
  const resolved = tabOrder.includes(tabId) ? tabId : 'appearance';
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
  const previewVisible = resolved === 'generate';
  const preview = document.querySelector('.preview-panel');
  if (preview) preview.hidden = !previewVisible;
  document.querySelector('.content-grid')?.classList.toggle('preview-visible', previewVisible);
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
