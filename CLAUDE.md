# Moni（モニ）プロジェクト概要

このファイルはAIアシスタント（Manus・Claude等）がプロジェクトを理解するための説明書です。

---

## アプリ概要

**アプリ名：** Moni（モニ）
**コンセプト：** 「お金を把握してくれる友達」
**対象ユーザー：** 10〜20代の女性（娘さん向け）
**プラットフォーム：** iOS（iPhone専用）
**将来の展開：** App Store公開・マネタイズ予定

### 主な機能
- 音声または手入力で支出を記録（「コンビニ 500円」と話すだけ）
- 金額・カテゴリの自動解析
- AIキャラクター「Moni」による優しいコメント（ルールベース・オフライン動作）
- 月次レポート・グラフ表示
- 支出履歴の一覧・編集・削除

### 設計方針
- 収入は記録しない（支出のみ）
- カテゴリは自動推定（ユーザーが指定しなくてもOK）
- データはすべて端末内に保存（AsyncStorage）
- インターネット接続不要で動作

---

## 技術スタック

| 項目 | 内容 |
|------|------|
| フレームワーク | React Native（Expo SDK 54） |
| 言語 | TypeScript |
| ナビゲーション | @react-navigation/bottom-tabs, @react-navigation/native |
| データ保存 | @react-native-async-storage/async-storage |
| 音声 | expo-speech（読み上げ）、expo-av（録音） |
| UI | expo-linear-gradient, expo-haptics, @expo/vector-icons |

### 重要な依存関係の注意点
- `react-native-screens` は **4.16.x** を使用すること（3.x系はExpo SDK 54と非互換でエラーになる）
- `newArchEnabled: false` を `app.json` に設定済み（New Architecture無効化）

---

## ファイル構成

```
moni/
├── App.tsx                    # メインナビゲーション（BottomTabNavigator）
├── index.ts                   # エントリーポイント
├── app.json                   # Expo設定（newArchEnabled: false 設定済み）
├── eas.json                   # EAS Build設定（App Store公開用）
├── package.json               # 依存パッケージ
├── APP_STORE_INFO.md          # App Store登録用の説明文・キーワード
├── assets/
│   ├── icon.png               # アプリアイコン（可愛いロボットキャラクター）
│   ├── splash-icon.png        # スプラッシュ画面
│   └── adaptive-icon.png      # Android用アイコン
└── src/
    ├── screens/
    │   ├── HomeScreen.tsx     # ホーム（合計表示・音声入力・Moniコメント）
    │   ├── HistoryScreen.tsx  # 履歴（一覧・編集・削除）
    │   └── ReportScreen.tsx   # レポート（月別グラフ・カテゴリ集計）
    ├── utils/
    │   ├── storage.ts         # AsyncStorageによるデータ保存・取得
    │   ├── parseExpense.ts    # 音声テキストから金額・カテゴリを解析
    │   └── aiComment.ts       # Moniのコメント生成（ルールベース・オフライン）
    ├── types/
    │   └── index.ts           # TypeScript型定義（Expense, CategoryKey等）
    └── constants/
        └── categories.ts      # カテゴリ定数とキーワードマッピング
```

---

## 開発環境・起動方法

### 必要な環境
- Windows PC（Macなし）
- Node.js v22以上
- iPhone（最新iOS）+ Expo Goアプリ

### 起動コマンド
```bash
# 依存パッケージのインストール（初回のみ）
npm install --legacy-peer-deps

# 開発サーバー起動（Wi-Fiファイアウォール回避のためtunnelを使用）
npx expo start --tunnel
```

起動後、iPhoneのカメラでQRコードを読み取り、Expo Goで開く。

---

## App Store公開の進捗状況

| ステップ | 状態 |
|----------|------|
| アプリ開発・動作確認 | ✅ 完了 |
| EAS Build設定（eas.json） | ✅ 完了 |
| App Store用説明文作成 | ✅ 完了（APP_STORE_INFO.md） |
| Apple Developer Program登録 | ⏳ 予約完了・メール待ち |
| App Store Connectでアプリ登録 | 未着手 |
| EAS Buildでビルド | 未着手 |
| App Store審査・公開 | 未着手 |

---

## 今後の予定（マネタイズ含む）

1. **App Store無料公開**（まず無料でユーザーを集める）
2. **フィードバック収集**（使いやすさ・欲しい機能）
3. **プレミアム機能追加**（予算設定・カテゴリカスタマイズ・データエクスポート等）
4. **買い切り課金またはサブスク導入**（月額200〜300円を想定）

---

## 開発者情報

- 開発環境：Manus AI（AIアシスタント）を使って開発
- 開発開始：2026年5月
