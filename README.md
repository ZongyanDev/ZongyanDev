# 宗彥 · Zongyan

我用 C# 寫測試，把容易說不清楚的規則，變成能反覆驗證的例子。

## 跨月的六天，預算怎麼算？

假設 11 月的預算是 3,000 元，12 月是 3,100 元。從 11 月 28 日算到 12 月 3 日，頭尾都算，這段期間可以用多少錢？

| 期間 | 每日預算 | 天數 | 小計 |
| :--- | ---: | ---: | ---: |
| 11 月 28–30 日 | 3,000 ÷ 30 | 3 | 300 元 |
| 12 月 1–3 日 | 3,100 ÷ 31 | 3 | 300 元 |
| **合計** | | **6** | **600 元** |

在 [TDD 預算查詢練習](https://github.com/ChenZongYanLive/TDD) 裡，我用 **NUnit** 把這個例子寫成測試，再用 **NSubstitute** 提供固定的每月預算。這樣就能單獨檢查日期邊界，不需要先準備資料庫。

[看測試案例](https://github.com/ChenZongYanLive/TDD/blob/main/TDD/TDD_Budget/UnitTest1.cs) · [看計算邏輯](https://github.com/ChenZongYanLive/TDD/blob/main/TDD/TDD_Budget/BudgetService.cs) · [在本機執行](https://github.com/ChenZongYanLive/TDD#執行測試)
