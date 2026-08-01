# IDC Idol Standing Prompt Form

アイドルゲーム用の**人物1人・全身立ち絵**に特化し、ChatGPTへそのまま貼り付けられる画像生成依頼文を作る独立Webツールです。

## 目的

1. キャラクター情報とシーン情報を入力する。
2. 固定画風・品質・禁止条件を含む最終プロンプトを1つ生成する。
3. ChatGPTで画像を生成し、実使用プロンプトと画像をGoogleドライブの同じ日時フォルダへ保存する。

## 独立性

- `d9s472jjcr-spec/idc-prompt-form`への実行時依存はありません。
- Master、コード、localStorage、公開先、保存領域を共有しません。
- localStorageキーは `idspf:v0.1:form-state` です。
- 既存ツールのUI操作感は参考にしていますが、本リポジトリ内で独立実装しています。

## 起動

ブラウザの`file://`ではJSON読込が制限されるため、HTTPサーバー経由で開きます。

```bash
python3 -m http.server 4173
```

その後、ブラウザで `http://localhost:4173/` を開きます。

## MVP機能

- Character Master / Scene Master駆動フォーム
- 単一選択のみ
- 必須入力チェックと進捗表示
- ブラウザ内入力保存
- ChatGPT投入用プロンプト生成
- コピー
- 日時秒ファイル名の`prompt.txt`ダウンロード
- Googleドライブ保存用`SAVE`ブロックの自動付与
- 下着カテゴリの成人・非性的な安全制御

## 保存運用

Googleドライブの親フォルダ：`IDC_Idol_Standing_Artifacts`

```text
IDC_Idol_Standing_Artifacts/
└── YYYYMMDD_HHMMSS/
    ├── YYYYMMDD_HHMMSS_prompt.txt
    └── YYYYMMDD_HHMMSS_image.png
```

フォームはプロンプト生成時に日時秒を一度だけ確定し、Googleドライブのフォルダ名、画像名、プロンプト名、フォームからダウンロードするファイル名へ同じ値を使用します。最終プロンプトはChatGPTへ、フォルダ作成と両ファイルの保存を依頼します。Googleドライブ連携を利用できない場合は、保存済みと表現しないよう指示します。

## 公開

GitHub Pages用ワークフローを`.github/workflows/pages.yml`へ配置しています。

公開には、リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択する必要があります。

公開予定URL：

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

## 現在地

独立実装、Master反映、ブラウザ通し試験、プロンプト競合修正まで完了しました。次はGitHub Pages公開、代表プロンプトによる画像生成QA、Googleドライブ保存フローの実地確認です。
