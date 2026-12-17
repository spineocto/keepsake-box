# 配方欄位

配方是一個 JSON 檔。除了 `items` 以外都可以省略，省略就用預設。

```jsonc
{
  "to": "你",                 // 收禮的人，盒子吊牌寫「給 {to}」
  "from": "我",               // 送禮的人，吊牌寫「from {from}」，火漆預設壓 from 的第一個字
  "title": "給你的禮物盒",     // 瀏覽器分頁標題

  "lid": {"title": "Merry Christmas", "subtitle": "給 你"},   // 盒蓋上那張小卡；"lid": false 不要卡
  "tag": {"to": "給 你", "from": "from 我"},                 // 掛在蝴蝶結上的小吊牌；"tag": false 不要吊牌

  "wrap": {                   // 外面的包裝紙
    "material": "stamped",    // kraft 牛皮紙 | crumpled 揉過的牛皮紙 | stamped 手蓋印章 | washi 和紙 | card 霧面卡紙 | linen 亞麻布 | velvet 絨布
    "color": "#94775a",
    "stamp": {"shapes": ["star", "snowflake"], "ink": "#f4ead8", "spacing": 0.8, "size": 1.25}
    // shapes 可放 star snowflake heart dot moon tree flower sparkle，也可以直接放字："6"、"魚"
  },
  "box": {"fit": 0.86},       // 盒子大小倍率，東西少就調小，盒子才不空

  "colors": {                 // 任何一個都能自己指定
    "ribbon": "#a8434a",      // 緞帶
    "lining": "#a996c9",      // 盒子內壁的襯紙
    "liningInk": "#ffffff",   // 襯紙上小星星的顏色
    "bed": "#d6c3b4",         // 盒底軟墊
    "twine": "#c9b48f",       // 吊牌麻繩
    "desk": "#d9cab6"         // 桌面 / 背景
  },

  "tags": false,              // 物件身上要不要掛小吊牌。false = 純享版：轉到背面時悄悄話直接浮出來
  "layout": [ ],              // 不寫就自動擺成一窩（信靠後牆、高的在後、矮的在前、互不壓到）；寫 false 退回整齊的格子
  "quality": "auto",          // low | high；預設手機自動降級

  "items": [ ],               // 見下
  "letter": { }               // 見下
}
```

## items

每一樣都有：

- `thing`：是什麼（下表）
- `title`：名字（吊牌正面的小字）
- `note`：背面的悄悄話。短，50 字內，用 `\n` 自己斷行
- `color`：這一樣的主色（多數物件都吃）

| thing | 是什麼 | 專屬欄位 |
| --- | --- | --- |
| `musicbox` | 旋轉木馬八音盒，木底座、黃銅牌 | `number`：銅牌上的數字；`engrave` |
| `snowglobe` | 水晶球，裡面一間積雪的小屋和雪松 | |
| `hedgehog` | 黏土刺蝟，抱著一顆紅心 | `body` 身體色、`heart` 心的顏色 |
| `octopus` | 小章魚 | `material`: `plush` 毛絨 / `felt` 羊毛氈 / `crochet` 鉤針 |
| `stocking` | 毛線聖誕襪，雪花針織、毛絨白邊 | |
| `boat` | 寫過字的手工紙摺的小船，木頭小水面 | |
| `ticket` | 厚卡紙票根，凸版印字、打孔撕線 | `label` 大字、`date`、`serial` |
| `film` | 兩格捲起來的 35mm 膠片 | `film: {type: "slide" \| "negative", frames: ["snow", "lake", "stars" 或圖片網址]}` |
| `slide` | 白框反轉片 | `photo` 圖片網址或 data:、`scene`（沒照片時的內建小畫）、`caption`、`mark` |
| `holo` | 鐳射透卡 | `frames` |

寫錯 `thing` 名字會變成票根，記得檢查。

## letter

```jsonc
{
  "greeting": "親愛的你：",
  "body": "第一段。\n\n空一行是新的一段。",   // 也可以寫成字串陣列，一段一個
  "signoff": "聖誕快樂",
  "signature": "我",
  "date": "2026 · 12 · 25",
  "seal": "我",              // 火漆上的字，一個字
  "wax": "#4b2a5c",          // 火漆顏色
  "envelope": "#c8945f",     // 信封顏色
  "paper": "#f8f3e6",        // 信紙顏色
  "blank": 0                 // 最後多疊幾張空白信紙
}
```

信是一個牛皮紙信封、一顆火漆。點一下拆火漆、抽出信紙、攤開三折，長信會自動翻頁。
