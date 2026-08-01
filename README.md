# IDC Idol Standing Prompt Form

アイドルゲーム用の**人物1人・全身立ち絵**に特化し、ChatGPTへそのまま貼り付けられる画像生成依頼文を作る独立Webツールです。

## 目的

1. キャラクター情報とシーン情報を入力する。
2. 固定画風・品質・禁止条件を含む最終プロンプトを1つ生成する。
3. `YYYYMMDD_HHMMSS_prompt.txt`を保存し、ChatGPTで生成した画像と同じGoogleドライブ日時フォルダへ保管する。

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
- 下着カテゴリの成人・非性的な安全制御

## 保存運用

Googleドライブの親フォルダ：`IDC_Idol_Standing_Artifacts`

```text
IDC_Idol_Standing_Artifacts/
└── YYYYMMDD_HHMMSS/
    ├── YYYYMMDD_HHMMSS_prompt.txt
    └── YYYYMMDD_HHMMSS_image.png
```

フォルダ作成と画像保存はChatGPTのGoogleドライブ連携を使う運用とし、本フォームは`prompt.txt`をダウンロードします。

## データ

- `data/master/character-master.json`
- `data/master/scene-master.json`

## 現在地

Master反映済み、フォームUIとプロンプト生成の独立実装済み。次はブラウザ通し試験とプロンプト品質調整です。
