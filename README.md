# Food AI v3

正式版起始專案，使用 Next.js + TypeScript。第一階段先完成「生活化單位與成本防呆」。

## 已完成

- 不需強迫輸入公克。
- 支援顆、半顆、1/4 顆、包、半包、盒、半盒、瓶、罐、份。
- 少許、適量不精準扣庫存。
- 相容單位才會進行成本換算。
- 庫存不足時顯示缺料。
- 異常或過高成本會警告或停止計算。
- Supabase 連線資料預留為 Vercel 環境變數，不在畫面要求使用者輸入。

## 本機啟動

```bash
npm install
npm run dev
```

開啟 http://localhost:3000

## Vercel 環境變數

在 Vercel 專案 Settings > Environment Variables 新增：

```text
NEXT_PUBLIC_SUPABASE_URL=https://ckcihekjsdtkmcfiimuk.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=你的 sb_publishable_ 金鑰
```

不要把 `sb_secret_` 放到前端。

## v3 單位與食譜修正更新

- 保留公克、公斤、毫升、公升。
- 增加顆、半顆、1/4顆、瓣、根、把、片、塊、條、朵、包、盒、袋、瓶、罐、杯、碗、份、茶匙、大匙等常用單位。
- 食譜食材可修改名稱、數量與單位，也能新增或刪除。
- 依食材名稱偵測不常見單位並提供自動修正建議。
- 單位不相容、數值無效或成本異常時，停止計算並顯示原因。
