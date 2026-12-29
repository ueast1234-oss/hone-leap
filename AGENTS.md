# HONE プロジェクト運用ルール（毎回更新時の自動連携）

このリポジトリ（HONE）で **UI修正・機能追加・バグ修正などのコード変更を行うたびに、ユーザーから毎回指示されなくても、必ず最後に以下の 1〜3 をセットで実行すること。**

---

## Googleドライブ同期先（Google Drive プラグイン `gdrive` CLI 連携）

- `HONE` ルートフォルダ ID: `10JFWxTLSp-4HZQFY5nxfGT-lhm7toNLg`
  - `01_latest_code/` (`1jRId1rOcG8xAAxoO3XgcWyRq2SMenAHv`) : アプリ本体の最新コード一式を常に上書き保存するフォルダ
  - `02_data/`        (`19a9hpSsZ47RrnQj4SWxm4jvQbuQn8_fG`) : GAS が自動出力する最新 CSV（`examples.csv` / `derivatives.csv` / `notes.csv`）があるフォルダ
  - `03_docs/`        (`1u6Zks7pcDs5kk5Z_3EBmPqs9p6Xz65GJ`) : 仕様書・メモ用

---

## 毎回更新時に必ずセットで実行する 3 ステップ

### 1. Googleドライブの CSV 差分チェック＆自動反映
- `HONE/02_data/` にある `examples.csv` / `derivatives.csv` / `notes.csv` を `gdrive readonly` で一時取得し、プロジェクト内 `./data/` の同名ファイルと SHA-256 ハッシュ比較する。
- **差分があるファイルだけ** `./data/` へ上書きコピーする（差分がないファイルはスキップ）。
- `words.csv`・`systan.csv`・`books.json` など他のデータファイルは絶対に消さない・上書きしない。
- 実行コマンド: `bash scripts/sync-drive.sh pull-csv`

### 2. バージョン・キャッシュ・更新履歴の更新
- `app.js` の `RELEASE_NOTES` 先頭に今回の変更内容を追記する（手順 1 で CSV に更新があった場合は、学習データの更新があった旨もあわせて記載する）。
- `app.js` の `APP_VERSION` と `index.html` の `#settingsAppVersionLabel` を 1 つ上げる。
- `sw.js` の `CACHE_NAME` の番号を 1 つ上げる（例: `hone-cache-v82` → `hone-cache-v83`）。
- ※ `sw.js` のキャッシュ対象に `admin.html` / `admin.js` / `admin.css` を含めないこと。

### 3. 最新コード一式を Googleドライブ（`HONE/01_latest_code/`）へ自動上書き同期
- 更新後のアプリ本体ファイル一式（`index.html`, `style.css`, `app.js`, `sw.js`, `manifest.json`, `firebase-config.js`, `admin.html`, `admin.css`, `admin.js` など更新された本体ファイル）を `HONE/01_latest_code/` へ同名で上書き保存（既存ファイルは `gdrive mutate update`、新規は `gdrive mutate upload`）し、常に最新状態に保つ。
- `.git`、`node_modules`、一時ファイル（`app .js` や `.DS_Store` 等）はコピーしない。
- 実行コマンド: `bash scripts/sync-drive.sh push-code`

---

## 補足ルール
- macOS 環境で `/usr/bin/git` が Xcode ライセンス確認で停止する場合は `/Library/Developer/CommandLineTools/usr/bin/git` を使用する。
- パスは GitHub Pages サブパス互換のため常に相対パス `./...` を維持する。
- 毎回完了時に「差分反映した CSV の有無とファイル名」「新しいバージョン番号と `CACHE_NAME`」「`01_latest_code/` へ同期したファイル一覧」を簡潔に報告する。
