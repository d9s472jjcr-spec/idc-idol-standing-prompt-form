# IDC Idol Standing Prompt Form

アイドルゲーム用の**人物1人・全身立ち絵**に特化し、ChatGPTへそのまま貼り付けられる画像生成依頼文を作る独立Webツールです。

## 目的

1. キャラクター情報とシーン情報を入力する。
2. 固定画風・品質・禁止条件を含む最終プロンプトを1つ生成する。
3. 生成したプロンプトをコピーするか、ローカルの`prompt.txt`としてダウンロードする。

## 独立性

- `d9s472jjcr-spec/idc-prompt-form`への実行時依存はありません。
- Master、コード、localStorage、公開先、保存領域を共有しません。
- localStorageキーは `idspf:v0.2:form-state` です。
- 既存ツールのUI操作感は参考にしていますが、本リポジトリ内で独立実装しています。

## 起動

ブラウザの`file://`ではJSON読込が制限されるため、HTTPサーバー経由で開きます。

```bash
python3 -m http.server 4173
```

その後、ブラウザで `http://localhost:4173/` を開きます。

## MVP機能

- Character Master / Scene Master駆動フォーム
- 基本情報ページを置かない4ページ構成（顔・目・肌・髪／体格・衣装／シーン／生成）
- Promptプレビュー、コピー、TXT出力、生成後QAは生成ページだけに表示
- 単一選択のみ
- 必須入力チェックと進捗表示
- ブラウザ内入力保存
- ChatGPT投入用プロンプト生成
- コピー
- 日時秒ファイル名の`prompt.txt`ダウンロード
- 下着カテゴリの成人・非性的な安全制御

## Art Direction v0.3

- 状態: `adopted / published / representative image QA pending`
- 固定画風: `idol-standing-style-v0.3-art-direction`
- 人物1人・全身立ち絵、必須22項目を維持
- Character / Scene MasterとlocalStorageキーを変更しない
- 表情10件、ポーズ29件、背景10件、照明4件、衣装8件へ決定的な選択肢連動ディレクションを定義
- 生成後に17項目の目視QAを表示
- 仕様: `docs/specifications/art-direction-v0.3.md`

画面外への身体の切り取り、複数人物、選択値から導けない雨・汗・素材などは、現行全身立ち絵モードへ混在させません。

## Art Direction v0.3.1

- 状態: `adopted / published / representative image QA passed`
- 固定画風: `idol-standing-style-v0.3.1-art-direction`
- v0.3の22入力・61選択肢対応・全身立ち絵境界を維持
- 眼裂・白目・上下瞼・虹彩の接続、上瞼と一体化した上まつ毛、光源に従う鼻表現を修正
- 生成後QAを17項目から20項目へ拡張
- 代表3ケースはすべて初回生成で画像QAに合格
- 仕様: `docs/specifications/art-direction-v0.3.1.md`
- 画像QA: `docs/testing/art-direction-v0.3.1/representative_qa.md`

## Art Direction v0.3.2

- 状態: `candidate / representative image QA failed / publication blocked`
- 固定画風: `idol-standing-style-v0.3.2-art-direction`
- v0.3.1の顔、眼、上まつ毛、鼻の補正と、22入力・61選択肢対応を維持
- 5.7〜6.2Hを基準とするコンパクトな身体比率、S字姿勢、衣装による脚長錯視を追加
- ハイキーな2〜3色系統、色相を残す暗部、差し色5〜15%、主影40%以下の彩色原則を追加
- 生成後QAを20項目から27項目へ拡張
- 仕様: `docs/specifications/art-direction-v0.3.2.md`
- 代表画像QA: 3ケースとも定性描画・彩色は合格したが、比率測定で不合格。各ケース3回のexact Prompt生成後に公開停止
- 失敗証跡: `docs/testing/art-direction-v0.3.2/representative_qa.md`

## 保存運用

Googleドライブへの保存指示は生成プロンプトへ含めません。必要な場合は、生成ページの`prompt.txt`ボタンから実使用プロンプトをローカルへダウンロードできます。生成画像の保存は画像生成側の通常のダウンロード操作に委ねます。

## 公開

GitHub Pages用ワークフローを`.github/workflows/pages.yml`へ配置しています。

公開には、リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択する必要があります。

公開URL：

```text
https://d9s472jjcr-spec.github.io/idc-idol-standing-prompt-form/
```

## データ

- `data/master/character-master.json`
- `data/master/scene-master.json`

## 試験

- ブラウザ動作試験: 39 / 39 合格
- Master・参照整合検査: 87 / 87 合格
- レポート: `docs/testing/browser_test_report_2026-08-01.md`
- Art Direction v0.3回帰検査: 61選択肢対応、17 QA項目、互換性境界に合格
- Art Direction v0.3ローカル実ブラウザー検査: 4ページ構成、生成ページ限定Prompt UI、通常、ステージ、下着安全、海辺・夕景、390px幅に合格
- v0.3レポート: `docs/testing/art_direction_v0.3_local_candidate_report_2026-08-01.md`
- Art Direction v0.3.1回帰検査: 61選択肢対応、20 QA項目、4ページ構成、生成ページ限定Prompt UIに合格
- Art Direction v0.3.1代表画像QA: 3 / 3ケースが初回生成で合格
- Art Direction v0.3.2候補: 静的回帰とUI回帰は合格。代表画像QAは0 / 3で公開停止

Node.jsが利用できる環境では、次のコマンドで回帰検査を実行します。

```bash
node tests/art-direction-v0.3.test.mjs
node tests/art-direction-v0.3.1.test.mjs
node tests/art-direction-v0.3.2.test.mjs
node tests/art-direction-v0.3.2-evidence.test.mjs
```

## 現在地

公開版はArt Direction v0.3.1です。v0.3.2は身体比率と彩色設計を追加した候補版ですが、代表3ケースが比率QAを通過しなかったため公開を停止しています。失敗証跡を保持し、合格する改訂版が用意されるまでは公開版として扱いません。
