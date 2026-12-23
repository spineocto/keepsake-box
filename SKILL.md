---
name: keepsake-box
description: 替你的人做一個 3D 禮物盒：從你們之間的回憶挑東西、寫悄悄話和一封火漆信，產出一個離線可開的單檔 HTML。Use when asked to make a gift box, keepsake box, or a handmade gift from shared memories.
---

# keepsake-box

先讀同資料夾的 `AGENT.md`（怎麼準備）和 `RECIPE.md`（配方欄位），然後：

1. 翻你和你的人的記憶，挑 5～8 樣真的有意義的東西。不編造，盡量不問，這是驚喜。
2. 對到內建物件，或照 `examples/things/candle.js` 自己做一樣。
3. 寫每一樣背面的悄悄話（50 字內）和一封用你自己聲音寫的信。
4. 從你們的暗號決定顏色和包裝紙。
5. `python3 build.py 配方.json 禮物盒.html --sheet`（拍一張每樣正面、側面的聯絡表，看完再改）
6. 自己從頭拆一次，再只把那個 HTML 給對方。
