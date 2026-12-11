# Childlike Typing Lab

**Keep Touching Childlike.** 宇宙船を飛ばす一打も、花を咲かせる一打も、ここでは探検の始まりです。

**[実験室で遊ぶ ↗](https://kentaro-oishi-c3creators.github.io/childlike-typing-lab/)**　·　[遊び方](https://kentaro-oishi-c3creators.github.io/childlike-typing-lab/#help)　·　[更新履歴](CHANGELOG.md)

![公開版と同じビルドのポータル](docs/screenshots/portal-desktop.png)

## 最初の実験を選ぶ

| ワールド | 指先で起こること |
| --- | --- |
| [宇宙探究](https://kentaro-oishi-c3creators.github.io/childlike-typing-lab/#cosmos) | 地球から出航。1問ごとに観測窓が開き、一航海を終えるとカードを図鑑へ。月・太陽系・深宇宙まで4航路、計32枚。 |
| [ことばの庭](https://kentaro-oishi-c3creators.github.io/childlike-typing-lab/#garden) | 32の言葉から芽が伸び、正確率やコンボで花の形と色が変化。春・月夜・秋の庭に8種の植物を残せます。 |
| [60秒ダッシュ](https://kentaro-oishi-c3creators.github.io/childlike-typing-lab/#dash) | 245の英語・記号入り語句から、難易度に合う問題を出題。30 / 60 / 120秒でローカル記録に挑み、打ち直したキーを練習できます。自己ベストの入力ペースをゴースト表示できます。 |

宇宙と庭は練習5問・標準6問・上級8問。発見を読む間、時計は止まります。どの世界も同じラウンドでは同じ問題を繰り返しません。90%以上の正確率で完走すると、次の難易度に進むボタンが現れます。

[宇宙の観測カード](docs/screenshots/cosmos-discovery.png) · [庭の開花](docs/screenshots/garden-discovery.png) · [スマートフォン表示](docs/screenshots/portal-mobile.png)

## もうひとつの実験室

- **ふしぎ郵便局**で、夜空・色・音の封筒をシャッフル。合言葉を打って、日常で試せる9通の観察カードを集めます。
- **からくり蛾の夜**では、次の信号を予告するオリジナルの蛾と遭遇。左右の羽と中心核の3段階を、時間自由の練習または45秒の挑戦でほどきます。
- **リズム灯台**は60〜150 BPMの4テンポ。視覚の拍と任意のメトロノームに合わせて打ち、通常の正確率と拍からの平均ずれを別々に表示します。
- **ことばの工房**では自分のかな・ローマ字・英語をプレビューし、庭またはタイムアタックでプレイ。端末に1パックを保存でき、JSONで交換できます。[工房のデータ形式](docs/rules.md)
- **日替わり・週替わり実験**はローカル日付から同じ出題順を再現。記録ページから直近7日と4週を再訪できます。

## 操作と設定

絵を選び、難易度を決めてスタート。PCは半角英数、スマートフォンは入力欄をタップして英字キーボードを使用します。Tabで移動、Enterで選択、Escで中断操作。タブや入力フォーカスを離れると自動停止し、ボタンで再開します。

かな入力は shi/si、chi/ti、tsu/tu、sha/sya、ja/zya、小書きかな・促音などに対応。入力した綴りに合わせて残りのガイドが変わります。正確率、CPM、5打換算WPM、安定度、スコアの定義はアプリの「遊び方」にも掲載しています。[綴りの境界条件と計時仕様](docs/rules.md)

設定では合成効果音と発見メロディーの音量、ミュート、減動、高コントラスト、アクセントカラー、カウントイン、次キーガイドを変更できます。OSの減動指定も反映します。

## データとオフライン

アカウントは不要です。プレイ・出題の外部API、解析、広告、外部CDNは使いません。ニックネームは任意。記録・図鑑・設定はブラウザに保存します。ゲストプレイ中の成績は永続保存しません。タイピングゲーム内の通信は静的ファイルの取得・更新のみです。

通常のセーブは完了した最新250回と最新480輪を保持し、自己ベストと実績は別に保持します。設定で全体をJSONに書き出し／読み込みできます（最大1 MiB）。庭だけの整理と全体初期化はどちらも確認付き。v0.1の `childlike-cosmos/garden/dash` ベストは旧記録欄に引き継ぎます。

初回オンライン訪問でサービスワーカーが全アセットを取得すると、以降はオフラインで起動・プレイできます。対応ブラウザの「アプリをインストール」や「ホーム画面に追加」から設置できます。更新版のキャッシュが揃うと「新版に更新」が表示されます。インストールUIはブラウザに依存します。

## 開発とテスト

静的HTML/CSSとES Modulesで構成し、実行時のnpm依存はありません。Node.js 22、ブラウザ検証にはPythonとPlaywrightを使用します。

```sh
npm test
npm run build
python -m http.server 8000
```

開発時は `http://localhost:8000/`、生成物は `http://localhost:8000/dist/`。ビルドは配信対象をdistへコピーし、その内容からキャッシュ版を計算してルートの `sw.js` も生成します。Pagesの既存設定は `main` のルート配信です。配信ファイルを変えたらビルドし、生成したサービスワーカーもコミットします。

```sh
python -m pip install playwright
python -m playwright install chromium
# 上記HTTPサーバーの起動中に、別ターミナルで実行
LAB_URL=http://localhost:8000/dist/ python tests/browser.py
```

PowerShellでは先に `$env:LAB_URL='http://localhost:8000/dist/'` を設定します。`LAB_BROWSER` でChromium実行ファイル、`LAB_SHOTS` でスクリーンショット出力先を指定できます。E2Eは独立したブラウザプロフィールで実行します。

| 場所 | 役割 |
| --- | --- |
| `src/core/` | ローマ字グラフ、入力、時計・採点、セーブ、出題パック検証、音 |
| `src/content.js`, `art/` | オリジナル出題とベクターイラスト |
| `src/game.js`, `src/labs.js`, `src/studio.js` | 3世界と追加実験の進行 |
| `src/app.js`, `src/ui.js` | ハッシュルート、設定・統計・図鑑、共通表示 |
| `tools/`, `tests/` | 静的ビルド、サービスワーカー生成、単体・ブラウザテスト |

## 今後の候補

英語への全画面切り替えは未実装です。ゴーストはダッシュの自己ベストが対象です。公開ランキング、マルチプレイ、AI自動出題は実装していません。[実装ブリーフ](CODEX_BRIEF.md)

制作 C3CREATORS。タイピングを通じて文章に出会う発想は、はらくくるちゃんさんの「稼ぐ力10ヶ条タイピング」から着想を得ました。ゲーム・出題・イラスト・合成音は独自制作です。[科学カードの出典](docs/rules.md)
