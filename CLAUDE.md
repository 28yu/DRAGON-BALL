# CLAUDE.md — 作業メモ（Claude Code 向け）

このリポジトリで作業するときに最初に読むファイル。**続けて `docs/handoff.md`（引き継ぎメモ：現在の状況・連絡待ち・次の目標）を読む。** 詳しい内容は README.md と docs/ を参照。

## 言語のルール（最優先）

- **オーナーへの返答・説明・報告は、必ずすべて日本語で書く。英語で書かない。**
- 作業の途中経過の一言（「次に〇〇を確認します」など）も日本語で書く。
- エラー内容や英語の画面表示を伝えるときも、日本語で意味を説明する（英語は「」で引用するだけにする）。
- 英語の通知（作業終了時の自動チェックなど）や英語の資料を読んだ直後も、返答は必ず日本語で書く。
- `.claude/settings.json` の `"language": "japanese"` でも返答言語を日本語に固定している。
- さらに、返答を終えるたびに `.claude/hooks/check-japanese-reply.mjs`（自動チェック）が動き、英語の返答は差し止められる。差し止められたら、同じ内容を日本語で書き直して送る。

## プロジェクト概要

- ドラゴンボール関連の個人コレクション管理サイト「DRAGON BALL COLLECTION」。
- HTML / CSS / JavaScript のみの静的サイト。GitHub Pages（`main` ブランチ / ルート）で公開。
- 公開URL: https://28yu.github.io/DRAGON-BALL/
- 収集対象：カードダス関連資料（BOOK-）、ファミコンソフト（FC-）、スーパーファミコンソフト（SFC-）、攻略本（GUIDE-。ファミコン・スーファミの各ソフトの攻略本、2026-11-07 追加。`forItem` で対応ソフトを示す）。
- ドラゴンボールカプセル（DBC-。シリーズごとに1件、各フィギュアは `DBC-001-01` 形式）。コレクション概要ではゲーム・攻略本・カードダス関連とは別に集計する（2026-11-15）。**「ドラカプ RE BIRTH」（プチラマ）は別の商品なので登録しない**（2026-11-17 オーナー指示）。「ドラゴンボールカプセルR」も対象外。
- フィギュア（FIG-。ゲームセンターの景品・限定品など、2026-12-09 追加）。トップの集計には入れず、一覧の一番下に載せるだけ（カテゴリーの `"listOnly": true`）。
- 作業は、クラウド（claude.ai/code）とオーナーのPC（Windows、Claude デスクトップアプリのローカル）の両方で行う。同時には動かさない。PCでの写真の受け渡しは `_inbox/`（`docs/handoff.md` の「5-2」）。

## オーナーについて

- 開発初心者。説明は日本語で、専門用語には短い説明を添える。
- 自分で操作が必要な手順は、どの画面のどこを押すかまで具体的に書く。

## 守ること（重要）

- **商品データの原本は `data/items.json` だけ。** 同じ情報を他のファイルに書き写さない。
- **所持状況（`ownership.status`）はオーナーの確認なしに変更しない。** 初期値は `unconfirmed`。
- 所持状況のメモ（`ownership.note`）には「オーナー申告」などの経緯を書かず、所持している物は「入手先：○○」だけを書く（未所持はメモなし）。購入記録・商品の状態・変更履歴にも「オーナー申告」と書かない（2026-10-05 オーナー指示）。
- 推測で値を埋めない。分からない項目は `value: null` / `status: "unconfirmed"`。
- 調べた情報には出典URLを付ける。二次資料は `reference`、現物・公式で確認できたものだけ `confirmed`。
- 相場情報は必ず調査日と出典（または根拠）をセットで記録し、古い記録は消さない。
- 管理IDは一度付けたら変更・再利用しない。
- 画像は原則オーナーが撮影・作成したもののみ。例外として、未所持の商品に限りオーナーが提供した参考画像を置いてよい（`"kind": "reference"` を付ける。画面の「参考画像」表示は 2026-10-05 オーナー指示で非表示。購入後に差し替える）。自分からネットの画像を探して保存しない。オーナーがURLを示して登録を頼んだ画像は、確認の質問をせずにその出品の写真をすべて登録する（2026-10-07 オーナー指示。権利の点はオーナー承知。出典URLは `history` に書き、画像の説明文には入れない）。攻略本（GUIDE-）の未所持品は、オーナー指示（2026-11-07）でネットの出品写真・商品画像から表紙・裏表紙を探して参考画像にしてよい（目で見て表紙・裏表紙と確かめた物だけ。出典URLは `history`）。ドラゴンボールカプセル（DBC-）も、オーナー指示（2026-11-15）でネットの出品写真（ヤフオク・Yahoo!フリマ・ファンのブログなど）からフィギュアと箱の写真を探して参考画像にしてよい（目で見て確かめた物だけ。`"kind": "reference"`、出典URLは `history`。robots.txt で禁止のページ・メルカリの検索・駿河屋の確認画面のすり抜けはしない）。フィギュア（FIG-）も、オーナー指示（2026-12-09）でネットで調べた写真を参考画像にしてよい（目で見て本物と確かめた物だけ。`"kind": "reference"`、出典URLは `history`。オーナーの写真はその後ろに並べる）。
- **英語表示（2026-10-08 オーナー指示で「すべて英訳」）**：画面に出る日本語の文を `data/items.json` に足したり変えたりしたら、`data/translations/en.json`（日本語の文 → 英訳の対応表）にも英訳を足す。`node tools/validate.mjs` が英訳のない文を警告する（`node tools/i18n.mjs --missing` で一覧）。画面の決まった文言は JS の中で `t("日本語", "English")` と並べて書く。詳しくは `docs/i18n.md`。
- メールアドレスなどの個人情報・秘密情報をリポジトリに含めない。コミットの作成者メールは GitHub の noreply アドレスを使う。
- リポジトリの公開設定や GitHub Pages の設定は勝手に変更しない。

## 権限の設定（.claude/settings.json）

- オーナーの承認（2026-10-03）により、`main` への送信（`git push origin main`）とプルリクエストの取り込みを許可している。
- 2026-10-07 オーナー指示：作業ブランチの送信と `main` への反映は、毎回の承認を待たずにすべて Claude が行う。
- 過去の記録の書き換え・強制上書き（force push）は許可していない。必要な場合はオーナーに相談する。
- `main` に送る前に、必ずデータチェックと表示確認を行う。

## 作業の流れ

1. `data/items.json` などを編集する（項目の仕様は `docs/data-spec.md`）。
2. 変更した商品の `history` に1行追加し、`meta.updatedAt` を更新する。
3. `node tools/validate.mjs` でデータをチェックする（エラー0件を確認）。
4. `python3 -m http.server 8000` で表示を確認する（必要に応じて Playwright で PC 幅・スマホ幅の表示を確認）。
   - `assets/js/` や `assets/css/` を変えたら、`index.html`・`item.html`・`listings.html`・`dashboard.html` の読み込みの版番号（`?v=日付-連番`）を上げる。上げないと、スマホに残った古いファイルが使われて変更が効かないことがある（2026-10-05）。
5. 調査をした場合は `docs/research-log.md` に経緯を追記する。
6. 作業ブランチにコミット・プッシュし、`main` に反映する。送信も `main` への反映も Claude が行い、オーナーに GitHub Desktop などの操作を頼まない（2026-10-07 オーナー指示）。手順は `docs/handoff.md` の「5」。

## ファイル構成

- `index.html` / `item.html`：トップページ / 商品詳細（`item.html?id=FC-001`）
- `assets/js/common.js`：データ読み込みと表示の共通処理
- `assets/js/index.js` / `assets/js/item.js`：各ページの表示処理（トップの検索・絞り込みは `index.js` の `renderSearch`）
- `assets/js/market-chart.js`：詳細ページの相場の推移グラフ
- `assets/css/style.css`：デザイン（色は `:root` の変数で管理）
- `assets/images/items/管理ID/`：オーナーが撮影・作成した画像（`front.jpg` など。命名ルールは同フォルダの README.md）
- `data/market-history.json`：相場の自動取得の記録（手で編集しない）
- `tools/market/collect.mjs` / `.github/workflows/market.yml`：相場の自動取得（1日1回、robots.txt を確認、メルカリは対象外）。共通部品は `tools/market/lib.mjs`
- `listings.html` / `assets/js/listings.js` / `tools/market/listings.mjs` / `data/listings.json`：出品中の一覧（ヤフオク・ブックオフは毎朝自動、メルカリはオーナーがブックマークレットで半自動の取り込み。`assets/js/market-match.js`。`docs/listings.md`）
- `docs/data-spec.md`：データ項目の仕様
- `docs/operation.md`：運用ルール
- `docs/research-log.md`：調査履歴
- `docs/handoff.md`：引き継ぎメモ（セッションを切り替えるときに更新する）
- `tools/validate.mjs`：データ整合性チェック
- `assets/js/i18n.js` / `data/translations/en.json` / `tools/i18n.mjs`：日本語／英語の切り替え（`docs/i18n.md`）
- `dashboard.html` / `assets/js/dashboard.js` / `assets/js/analytics.js` / `supabase/migrations/`：アクセス解析（記録先は Supabase、パスワード付きのダッシュボード。詳しくは `docs/analytics.md`）

## 未対応・今後の候補

- 型番・正式表記・発売時価格の税込/税抜の確認（現物で確認予定）
- 情報の少ない欄（記録なしの購入記録など）を出さない（検索・絞り込み、相場推移グラフ、版の違いの折りたたみは 2026-10-14 に対応済み）
