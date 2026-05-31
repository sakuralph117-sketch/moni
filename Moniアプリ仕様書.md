# Moni アプリ 仕様書

> 新しいチャットにこのファイルを貼り付けて「このアプリの続きを作りたい」と伝えてください。

---

## アプリ概要

| 項目 | 内容 |
|---|---|
| アプリ名 | Moni - 声で記録するお金管理 |
| バンドルID | jp.moni.app |
| 対象 | iPhone専用（iPad非対応） |
| 現在のバージョン | 1.0.0 |
| 現在のビルドナンバー | 7 |
| App Store ID | 6773772164 |
| 審査状況 | ビルド5が審査通過・リリース済み。ビルド7を開発中（未提出） |

---

## 技術スタック

| 項目 | 内容 |
|---|---|
| フレームワーク | Expo SDK 54 / React Native 0.81 |
| 言語 | TypeScript |
| データ保存 | AsyncStorage（端末内のみ・クラウド未対応） |
| ビルドツール | EAS Build |
| GitHubリポジトリ | sakuralph117-sketch/moni |
| Expoアカウント | minemine2525 |
| Appleチーム | TAKAKO TAKEUCHI (Individual) 26UF2N5PRU |

---

## プロジェクトのフォルダパス（Windows）

```
C:\Users\sakur\OneDrive\デスクトップ\moni_app\moni
```

---

## 主要ライブラリ

| ライブラリ | 用途 |
|---|---|
| `@react-navigation/bottom-tabs` | タブナビゲーション |
| `@expo/vector-icons` (Ionicons) | タブバー・UIアイコン |
| `react-native-svg` | MoniロボットのSVG描画 |
| `expo-speech-recognition` | アプリ内音声認識（iOS SFSpeechRecognizer） |
| `expo-haptics` | 記録時の触覚フィードバック |
| `@react-native-async-storage/async-storage` | 支出データ・予算データの永続化 |

---

## ファイル構成

```
moni/
├── App.tsx                          # タブナビゲーション（4タブ）
├── app.json                         # Expo設定・プラグイン設定
├── src/
│   ├── screens/
│   │   ├── HomeScreen.tsx           # ホーム画面
│   │   ├── RecordScreen.tsx         # 音声入力画面（新規）
│   │   ├── HistoryScreen.tsx        # 記録一覧画面
│   │   └── ReportScreen.tsx         # レポート画面
│   ├── components/
│   │   ├── MoniRobot.tsx            # SVG 3Dロボットコンポーネント
│   │   └── CategoryIcon.tsx         # Ioniconsカテゴリアイコンコンポーネント
│   ├── constants/
│   │   └── categories.ts            # カテゴリ定義（label/ionicon/color/bgColor）
│   ├── utils/
│   │   ├── storage.ts               # AsyncStorage操作（支出・予算）
│   │   ├── parseExpense.ts          # 音声テキストの解析（金額・カテゴリ抽出）
│   │   └── aiComment.ts             # Moniロボットのコメント生成
│   └── types/
│       └── index.ts                 # 型定義（Expense, CategoryKey等）
└── screenshots/                     # App Store提出用スクリーンショット
```

---

## 現在実装済みの機能

### タブバー（App.tsx）
- **4タブ構成**：ホーム / 記録する / 記録一覧 / レポート
- Ionicons 線アイコンを使用（絵文字ではない）
- 「記録する」タブは中央に目立つ丸ボタン（ピンク枠 → アクティブ時はピンク塗り）

---

### ホーム画面（HomeScreen.tsx）

**ヘッダーエリア（ピンク背景）**
- `Moni` イタリック体ロゴ
- **月切り替えUI**（`‹ 2026年6月 ›`）：過去月の閲覧が可能。当月より未来には進めない
- 選択月の合計金額（大きく表示）
- **予算進捗バー**：月ごとに予算を設定すると進捗バーが表示される
  - 80%超過時：Moniロボットのコメントが変化
  - 予算オーバー時：バーが黄色に変化し、オーバー金額を表示
  - 「予算を設定する」ボタン → 金額入力モーダル → 保存・変更・削除が可能
- 残り日数（当月表示時のみ）
- SVG 3Dロボット（MoniRobot）＋ 吹き出しコメント

**コンテンツエリア**
- 「＋ 使ったお金を記録」ボタン（**当月表示時のみ表示**）
- 最近の支出リスト（選択月の直近5件）：カテゴリアイコン・名前・日付・金額

**テキスト入力モーダル**
- 「コンビニ 500円」形式でテキスト入力
- 記録後にMoniロボットのコメントが更新される

---

### 音声入力画面（RecordScreen.tsx）

アプリ独自のマイクボタンによる音声入力画面。iOS標準キーボードのマイクとは別物。

- **大きなマイクボタン**をタップ → 録音開始
- 録音中はピンクのパルスアニメーションが表示
- iOS `SFSpeechRecognizer`（日本語 `ja-JP`）でリアルタイム音声認識
- 認識結果が「認識した内容」ボックスにリアルタイム表示
- 鉛筆アイコンをタップして認識テキストを手動修正可能
- カテゴリを自動判定（`parseExpenseText` による）
- カテゴリグリッドで手動変更可能
- 「入力を確定する」ボタンで記録を保存
- 権限未許可時は設定アプリへの誘導アラートを表示

**必要な権限**
- マイク（`NSMicrophoneUsageDescription`）
- 音声認識（`NSSpeechRecognitionUsageDescription`）

---

### 記録一覧画面（HistoryScreen.tsx）

- **月切り替えUI**（`‹ 2026年6月 ›`）：選択月のみ表示
- カード型リスト：Ioniconsカテゴリアイコン・名前・日付・金額
- 各アイテムに **編集ボタン（鉛筆）** と **削除ボタン（ゴミ箱）** を表示
  - 編集：下からモーダルが開き、テキストとカテゴリを変更して保存
  - 削除：確認アラート表示後に削除
- データがない月は空状態メッセージを表示

---

### レポート画面（ReportScreen.tsx）

- **月切り替えUI**（`‹ 2026年6月 ›`）：選択月を基準に集計
- 月合計カード：金額 ＋ 先月比（↑↓トレンドアイコン付き）
- **月別支出グラフ**（棒グラフ）：選択月を基準に過去6ヶ月分を表示
- **カテゴリ別支出**：Ioniconsアイコン・金額・割合・カラー進捗バー
- データがない月は空状態メッセージを表示

---

## カテゴリ定義（categories.ts）

| キー | 表示名 | アクセントカラー |
|---|---|---|
| `food` | 食費 | #FF6B6B（赤） |
| `transport` | 交通費 | #4ECDC4（青緑） |
| `convenience` | コンビニ | #45B7D1（水色） |
| `beauty` | 美容 | #FF6CAB（ピンク） |
| `entertainment` | 娯楽 | #BB8FCE（紫） |
| `shopping` | ショッピング | #F0A500（オレンジ） |
| `other` | その他 | #95A5A6（グレー） |

---

## データ構造（AsyncStorage）

### 支出データ
- **キー**: `moni_expenses`
- **型**: `Expense[]`（JSON配列）

```ts
type Expense = {
  id: string;          // Date.now().toString()
  amount: number;      // 金額（円）
  label: string;       // 支出名（例：「コンビニ」）
  category: string;    // カテゴリキー
  date: string;        // ISO 8601形式
  createdAt: string;   // ISO 8601形式
};
```

### 予算データ
- **キー**: `moni_budget_{YYYY}_{MM}`（月ごとに個別保存）
- **型**: `string`（数値を文字列で保存）
- 例：`moni_budget_2026_6` → `"30000"`

---

## storage.ts の関数一覧

| 関数 | 説明 |
|---|---|
| `loadExpenses()` | 全支出データを取得 |
| `saveExpenses(expenses)` | 全支出データを上書き保存 |
| `addExpense(expense)` | 支出を追加して全データを返す |
| `deleteExpense(id)` | IDで支出を削除して全データを返す |
| `updateExpense(expense)` | IDで支出を更新して全データを返す |
| `getMonthlyTotal(expenses, year, month)` | 指定月の合計金額を返す |
| `getMonthlyExpenses(expenses, year, month)` | 指定月の支出一覧を返す |
| `loadBudget(year, month)` | 指定月の予算を取得（未設定時は `null`） |
| `saveBudget(year, month, amount)` | 指定月の予算を保存 |
| `deleteBudget(year, month)` | 指定月の予算を削除 |

---

## 現在の既知の問題・制限

| 問題 | 状況 |
|---|---|
| データはiPhone端末内のみ保存 | 機種変更するとデータが消える |
| クラウド同期なし | Firebase等の連携は未実装 |
| バックアップ機能なし | CSVエクスポート等は未実装 |
| 音声認識はTestFlight以降でのみ動作 | Expo Goでは `expo-speech-recognition` は動かない |

---

## 今後やりたいこと

### 優先度：高
- **クラウド同期（Firebase）**：機種変更してもデータが消えないようにする
- **CSVエクスポート**：月次データをメール・メモ帳に共有できるようにする

### 優先度：中
- **週次レポート**：週単位での支出集計・グラフ表示
- **通知機能**：「今日まだ記録してないよ」などのリマインダー
- **App Storeスクリーンショットの差し替え**：音声入力画面（RecordScreen）を含む新しいモックアップに更新

---

## 絶対に守るべき開発ルール

### ⚠️ LinearGradient は使わない
`expo-linear-gradient` はプロダクションビルドで表示が消えるバグがある。
グラデーション表現が必要な場合は `backgroundColor` の単色で代替すること。

```tsx
// ❌ 使ってはいけない
import { LinearGradient } from 'expo-linear-gradient';
<LinearGradient colors={['#FF6CAB', '#FF8E53']} />

// ✅ 代わりにこれを使う
<View style={{ backgroundColor: '#FF6CAB' }} />
```

### ⚠️ expo-speech-recognition はネイティブモジュール
- Expo Goでは動作しない。TestFlightでのみ確認可能
- `app.json` にプラグイン設定が必要（設定済み）
- ビルド時は必ず `--clear-cache` を付けること

### ビルド手順（必ずこの順番で）
```
① コードを修正
② app.json の buildNumber を +1 に変更（ビルド前に必ず！）
③ git add / commit / push
④ eas build --platform ios --profile production --clear-cache
⑤ TestFlightでインストールして全画面・全機能を確認
⑥ 問題なければ App Store Connect で審査申請
⑦ eas submit --platform ios --profile production
```

### iPad非対応設定（app.jsonに必ず入れる）
```json
"supportsTablet": false,
"requiresFullScreen": true
```

### Expo Goと本番ビルドは別物
Expo Goで動いても本番ビルドで壊れることがある。
審査前は必ずTestFlightで全画面・全機能を確認すること。

---

## よく使うコマンド（Windows コマンドプロンプト）

```
# プロジェクトフォルダに移動
cd C:\Users\sakur\OneDrive\デスクトップ\moni_app\moni

# GitHubに保存
git add .
git commit -m "変更内容のメモ"
git push

# buildNumberの確認
findstr buildNumber app.json

# ビルド（--clear-cache は必須）
eas build --platform ios --profile production --clear-cache

# 提出
eas submit --platform ios --profile production
```

---

## App Store掲載情報

- **アプリ名**: Moni - 声で記録するお金管理
- **カテゴリ**: ファイナンス
- **対象年齢**: 4+
- **価格**: 無料
- **プライバシーポリシーURL**: https://moniprivacy-heh9qwzv.manus.space

---

## ビルド履歴

| ビルド | 主な変更内容 | 状況 |
|---|---|---|
| Build 1〜4 | 初期開発・機能実装 | 審査却下 |
| Build 5 | iPad非対応設定・最終調整 | **審査通過・リリース済み** |
| Build 6 | デザイン改善（Ioniconsアイコン・3Dロボット・カテゴリアイコン）・期間絞り込み機能（記録一覧・レポート） | GitHubプッシュ済み |
| Build 7 | 提案A（編集機能）・B（ホーム月切り替え）・C（予算設定）・D（アプリ内音声入力）| GitHubプッシュ済み・EASビルド未実施 |

---

*最終更新: 2026年5月31日*
