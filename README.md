# Qdrant ベクトル検索システム

NestJS + React + Qdrant を使用したセマンティック検索システムです。意味を理解してドキュメントを検索できます。

## 🎯 機能

- **セマンティック検索**: キーワードだけでなく、意味を理解して関連ドキュメントを検索
- **ドキュメント管理**: FAQ、マニュアル、問い合わせなどを登録・管理
- **類似度スコア**: 検索結果の関連度を視覚的に表示
- **モダン UI**: ダークテーマで使いやすいインターフェース

## 🏗️ アーキテクチャ

```
┌─────────────┐        ┌─────────────┐        ┌─────────────┐
│   React     │──HTTP─→│   NestJS    │─────→│   Qdrant    │
│  Frontend   │        │   Backend   │        │  Vector DB  │
│ (Port 5173) │        │ (Port 3000) │        │ (Port 6333) │
└─────────────┘        └─────────────┘        └─────────────┘
                              │
                              ↓
                        ┌─────────────┐
                        │  OpenAI API │
                        │  Embeddings │
                        └─────────────┘
```

## 📋 前提条件

- Node.js 18 以上
- Docker & Docker Compose
- OpenAI API キー ([取得方法](https://platform.openai.com/api-keys))

## 🚀 セットアップ

### 1. リポジトリのクローン

```bash
cd /home/homan/antigravity/qdrant
```

### 2. バックエンド設定

```bash
cd backend
npm install

# .envファイルを作成
cp .env.example .env
```

`.env`ファイルを編集して OpenAI API キーを設定：

```env
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### 3. フロントエンド設定

```bash
cd ../frontend
npm install
```

### 4. Qdrant 起動

```bash
cd ..
docker-compose up -d
```

確認：

```bash
curl http://localhost:6333/healthz
# "healthz check passed" と表示されればOK
```

## 🎮 起動方法

### バックエンド起動

```bash
cd backend
npm run start:dev
```

起動メッセージ:

```
🚀 Application is running on: http://localhost:3000
[QdrantService] Collection "faq_documents" created
```

### フロントエンド起動

```bash
cd frontend
npm run dev
```

ブラウザで http://localhost:5173 にアクセス

## 📝 使い方

### 1. ドキュメントの登録

1. 「ドキュメントを追加」ボタンをクリック
2. タイトル、カテゴリ、内容を入力
3. 「登録する」をクリック

例：

- **タイトル**: パスワードのリセット方法
- **カテゴリ**: アカウント管理
- **内容**: パスワードを忘れた場合は、ログイン画面で「パスワードをお忘れですか？」をクリックし...

### 2. 検索

1. 検索バーに質問やキーワードを入力
   - 例: "パスワードを忘れた"
   - 例: "アカウントにログインできない"
2. Enter キーまたは「検索」ボタンをクリック
3. 類似度スコアと共に関連ドキュメントが表示されます

## 📁 プロジェクト構造

```
qdrant/
├── backend/              # NestJSバックエンド
│   ├── src/
│   │   ├── qdrant/      # Qdrantサービス
│   │   ├── embedding/   # OpenAI埋め込みサービス
│   │   ├── search/      # 検索API
│   │   └── documents/   # ドキュメント管理API
│   └── .env             # 環境変数
├── frontend/             # Reactフロントエンド
│   ├── src/
│   │   ├── components/  # UIコンポーネント
│   │   ├── hooks/       # カスタムフック
│   │   └── services/    # APIクライアント
│   └── vite.config.ts
└── docker-compose.yml   # Qdrant設定
```

## 🔧 API エンドポイント

### ドキュメント管理

- `POST /documents` - ドキュメント登録
- `GET /documents` - ドキュメント一覧
- `DELETE /documents/:id` - ドキュメント削除

### 検索

- `GET /search?q=クエリ&limit=10` - セマンティック検索

## 🛠️ 技術スタック

| 層             | 技術                          |
| -------------- | ----------------------------- |
| フロントエンド | React 19 + Vite + TypeScript  |
| バックエンド   | NestJS 10 + TypeScript        |
| ベクトル DB    | Qdrant (Docker)               |
| 埋め込み       | OpenAI text-embedding-3-small |
| スタイリング   | CSS (Modern Dark Theme)       |

## 🐛 トラブルシューティング

### Qdrant に接続できない

```bash
# Qdrantコンテナの状態確認
docker ps | grep qdrant

# 再起動
docker-compose restart
```

### OpenAI API エラー

- `.env`ファイルに正しい API キーが設定されているか確認
- API キーにクレジットが残っているか確認
- バックエンドを再起動: `npm run start:dev`

### ポートが使用中

```bash
# 使用中のポートを確認
lsof -i :3000  # バックエンド
lsof -i :5173  # フロントエンド
lsof -i :6333  # Qdrant
```

## 📊 コスト

OpenAI text-embedding-3-small: 約 $0.02 / 100 万トークン

例: 1000 ドキュメント（各 500 文字）の埋め込み = 約 $0.01

## 📄 ライセンス

MIT

## 🙏 謝辞

- [Qdrant](https://qdrant.tech/) - ベクトルデータベース
- [OpenAI](https://openai.com/) - 埋め込みモデル
- [NestJS](https://nestjs.com/) - バックエンドフレームワーク
- [React](https://react.dev/) - フロントエンドライブラリ
