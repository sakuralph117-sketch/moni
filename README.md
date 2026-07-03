# 🧵 ビーズアート

ビーズをひとつずつ置いて絵を完成させる、懐かしのビーズ手芸をiPhoneで楽しめるアプリです。

## 特徴

- 16×16 グリッドにカラービーズをタップして配置
- 6種類のパターン（ハート・星・花・ちょうちょ・富士山・ねこ）
- 進捗の自動保存（途中でやめても続きから再開可能）
- ヒント表示機能（薄い色でガイドを表示）
- 完成時のお祝いアニメーション＋ハプティクス
- 難易度表示（かんたん / ふつう / むずかしい）

## 技術スタック

| 項目 | 内容 |
|---|---|
| フレームワーク | Expo SDK 54 / React Native 0.81 |
| 言語 | TypeScript |
| ナビゲーション | React Navigation (Native Stack) |
| データ保存 | AsyncStorage（端末内） |
| ビルドツール | EAS Build |

## セットアップ

```bash
# 依存関係インストール
npm install

# 開発サーバー起動
npx expo start
```

## ビルド & App Store 申請

```bash
# ビルドナンバーを app.json で +1 してから実行
eas build --platform ios --profile production --clear-cache
eas submit --platform ios --profile production
```

## パターンの追加方法

`src/data/patterns.ts` の `PATTERNS` 配列に新しいパターンを追加してください。
16×16 の数値グリッドで、`0` が空マス、`1〜N` が色番号を表します。
