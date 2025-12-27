# 問答比賽（QA Game）

一個專為問答比賽設計的網頁應用，支援題庫管理、計分板、比賽控制等功能。所有資料儲存在瀏覽器 localStorage，無需後端伺服器。

## 技術棧

- **框架**: Next.js 16 (App Router)
- **語言**: TypeScript
- **樣式**: TailwindCSS
- **狀態管理**: React Context + localStorage
- **資料持久化**: Browser localStorage（帶版本號 schema）

## 快速開始

### 安裝依賴

```bash
npm install
```

### 開發模式

```bash
npm run dev
```

然後在瀏覽器打開 [http://localhost:3000](http://localhost:3000)

### 建置生產版本

```bash
npm run build
npm start
```

## 功能說明

### 1. 比賽控制台 (`/game`)

**計分板**
- 4 隊（A、B、C、D）顯示當前分數
- 每隊有「+10」（答對）、「-10」（答錯）、「補答 +5」按鈕
- 可自訂備註（例如：搶答、犯規、提示）
- 支援 Undo（撤銷上一個動作）
- 支援重置比賽（清空分數與紀錄，但題庫不受影響）

**出題功能**
- 按類別、難度篩選題目
- 可選擇「只顯示上架」和「排除已用」
- 隨機抽題或手動選擇
- 顯示題目時答案先遮住，可按「顯示答案」
- 可標記題目為「已用過」/「未用過」

**計分紀錄**
- 自動記錄每次加/扣分動作
- 顯示時間戳、隊伍、動作類型、分數變化、備註

### 2. 題庫管理 (`/bank`)

**題目列表**
- 搜尋：可搜尋題目、答案、解釋、標籤
- 篩選：按類別、難度、啟用狀態
- 排序：最近更新、最近新增、類別 A-Z、難度低→高

**題目管理**
- 新增題目：點擊「+ 新增題目」按鈕
- 編輯題目：點擊題目卡片的「編輯」按鈕
- 刪除題目：點擊「刪除」按鈕（會要求確認）

**題目欄位**
- `category`: 類別（常識、體育、音樂、時事 (香港 / 雷丁)、影視）
- `difficulty`: 難度（小一、小二、小三、小四、小五、小六）
- `question`: 題目文字（必填）
- `answer`: 答案（必填）
- `explanation`: 解釋（可選）
- `tags`: 標籤陣列（可選，用逗號分隔）
- `enabled`: 是否啟用（可上/落架）

**匯入/匯出**
- 匯出題庫：只匯出題目資料（JSON）
- 匯出全部資料：包括題庫、比賽狀態、設定（JSON）
- 匯入資料：支援題庫或全部資料（JSON）

### 3. 設定 (`/settings`)

**隊伍名稱**
- 可修改 4 隊的名稱（預設：A隊、B隊、C隊、D隊）

**計分規則**
- 答對加分（預設：+10）
- 答錯扣分（預設：-10）
- 補答加分（預設：+5）
- 允許負分開關（預設：允許；關閉後分數最低為 0）

**比賽控制**
- 儲存設定
- 重置比賽（清空分數與紀錄）

**匯入/匯出**
- 匯出題庫（JSON）
- 匯出全部資料（JSON）
- 匯入資料（JSON）

## 資料結構

### 題目（Question）

```typescript
interface Question {
  id: string;                    // UUID
  category: "常識" | "體育" | "音樂" | "時事 (香港 / 雷丁)" | "影視";
  difficulty: "小一" | "小二" | "小三" | "小四" | "小五" | "小六";
  question: string;              // 必填
  answer: string;                 // 必填
  explanation?: string;           // 可選
  tags?: string[];               // 可選
  enabled: boolean;              // 是否啟用
  createdAt: string;             // ISO 時間字串
  updatedAt: string;             // ISO 時間字串
}
```

### 應用資料（AppData）

```typescript
interface AppDataV1 {
  version: 1;                    // Schema 版本號
  updatedAt: string;              // ISO 時間字串
  questions: Question[];          // 題庫
  settings: {
    teams: Team[];                // 隊伍列表
    scoring: {
      add: number;                // 答對加分
      subtract: number;           // 答錯扣分
      bonus: number;              // 補答加分
    };
    allowNegative: boolean;       // 是否允許負分
  };
  game: {
    scoresByTeamId: Record<string, number>;  // 各隊分數
    scoreLog: ScoreLogEntry[];    // 計分紀錄
    usedQuestionIds: Record<string, boolean>; // 已用題目標記
    currentQuestionId?: string;    // 當前顯示的題目 ID
    showAnswer: boolean;          // 是否顯示答案
  };
}
```

### 匯出 JSON 格式

**只匯出題庫**：
```json
{
  "questions": [
    {
      "id": "...",
      "category": "常識",
      "difficulty": "小一",
      "question": "...",
      "answer": "...",
      ...
    }
  ]
}
```

**匯出全部資料**：
```json
{
  "version": 1,
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "questions": [...],
  "settings": {...},
  "game": {...}
}
```

## 如何新增題目

### 方法 1：透過網頁介面

1. 前往「題庫管理」頁面 (`/bank`)
2. 點擊「+ 新增題目」按鈕
3. 填寫表單：
   - 選擇類別和難度
   - 輸入題目和答案（必填）
   - 可選：解釋、標籤
   - 選擇是否啟用
4. 點擊「新增」按鈕

### 方法 2：透過 JSON 匯入

1. 準備 JSON 檔案（格式見上方「資料結構」）
2. 前往「題庫管理」或「設定」頁面
3. 點擊「匯入資料（JSON）」
4. 選擇 JSON 檔案
5. 系統會自動合併題目（相同 ID 會更新，新 ID 會新增）

## 如何編輯題目

1. 前往「題庫管理」頁面 (`/bank`)
2. 在題目列表中點擊「編輯」按鈕
3. 修改表單內容
4. 點擊「更新」按鈕

## 如何刪除題目

1. 前往「題庫管理」頁面 (`/bank`)
2. 在題目列表中點擊「刪除」按鈕
3. 確認刪除（此操作無法復原）

## 資料持久化

所有資料自動儲存在瀏覽器 `localStorage`，key 為 `qa-competition:data`。

### Schema 版本號

資料結構帶有版本號（目前為 `version: 1`），未來如有結構變更，可透過 migration 邏輯升級。

### 備份與還原

**備份**：
- 使用「匯出全部資料」功能下載 JSON 檔案

**還原**：
- 使用「匯入資料」功能上傳之前備份的 JSON 檔案

**轉移資料到其他電腦**：
1. 在原電腦匯出全部資料
2. 在新電腦匯入該 JSON 檔案

## 專案結構

```
Game/
├── app/                    # Next.js App Router 頁面
│   ├── page.tsx           # 首頁 (/)
│   ├── game/              # 比賽控制台 (/game)
│   ├── bank/              # 題庫管理 (/bank)
│   └── settings/          # 設定 (/settings)
├── components/            # React 元件
│   ├── ui/                # 基礎 UI 元件（Button, Input, Select 等）
│   ├── Scoreboard.tsx     # 計分板
│   ├── ScoreLog.tsx       # 計分紀錄
│   ├── QuestionPicker.tsx # 出題器
│   ├── QuestionViewer.tsx # 題目顯示器
│   ├── QuestionForm.tsx   # 題目表單
│   ├── ImportExport.tsx   # 匯入/匯出元件
│   ├── NavBar.tsx         # 導航列
│   └── AppShell.tsx       # 應用外殼
├── lib/                   # 工具函數
│   ├── appDataContext.tsx # 資料 Context
│   ├── storage.ts         # localStorage 封裝
│   ├── validation.ts     # 驗證函數
│   ├── download.ts        # 下載功能
│   ├── uuid.ts            # UUID 生成
│   └── time.ts            # 時間工具
├── types/                 # TypeScript 類型定義
│   ├── question.ts        # 題目類型
│   ├── game.ts            # 遊戲狀態類型
│   ├── appData.ts         # 應用資料類型
│   └── constants.ts       # 常數定義
└── data/                  # 預設資料
    └── defaults.ts        # 預設值
```

## 開發注意事項

### 驗證規則

- 題目和答案欄位必填
- 分數必須是有效數字（不能是 NaN）
- 類別和難度必須是預定義的值

### 狀態管理

- 使用 `AppDataProvider` 提供全域狀態
- 所有狀態變更會自動持久化到 localStorage
- 使用 `useAppData()` hook 存取資料和更新函數

### 樣式

- 使用 TailwindCSS 進行樣式設計
- 設計重點：大字體、高對比、大按鈕（適合投影/大屏幕）
- 響應式設計（支援桌面和移動裝置）

## 授權

此專案為內部使用工具。
