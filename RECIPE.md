# 配方欄位

配方是一個 JSON 檔。除了 `items` 以外都可以省略，省略就用預設。

```jsonc
{
  "to": "你",                 // 收禮的人，盒子吊牌寫「給 {to}」
  "from": "我",               // 送禮的人，吊牌寫「from {from}」，火漆預設壓 from 的第一個字
  "title": "給你的禮物盒",     // 瀏覽器分頁標題

  "lid": {                    // 盒蓋上那張小卡；"lid": false 不要卡
    "title": "Merry Christmas", "subtitle": "給 你", "date": "12 · 25",
    "color": "#2f4a3a",       // 卡紙顏色（預設跟 palette 的紙色）
    "ink": "#f3e6cf",         // 大字顏色
    "accent": "#d9b26a",      // 框線和副標顏色
    "font": "hand",           // "latin" 花體英文 | "hand" 手寫（標題有中文時自動用 hand）
    "border": true,           // false 不要雙框線
    "size": 1                 // 卡片大小倍率
  },
  "tag": {                    // 繫在蝴蝶結上的小吊牌；"tag": false 不要吊牌
    "to": "給 你", "from": "from 我",
    "color": "#b8423a", "ink": "#fbefe0", "accent": "#f6d9a8",   // 紙色、第一行字色、第二行字色
    "heart": true,            // 底下的小愛心；false 不畫
    "doodle": "✶",            // 換掉愛心，畫一個小字或符號
    "twine": "#e8dcc4"        // 綁吊牌的細繩顏色（也可以寫在 colors.twine）
  },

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

沒有適合的小物件也沒關係：`polaroid` 和 `postcard` 是空白的殼，裝的是你們自己的照片和字，只靠它們也能做出一整盒。照片要內嵌就自己轉成 `data:image/jpeg;base64,...`。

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
| `octopus` | 小章魚 | `material`: `toy` 小玩偶 / `felt` 羊毛氈 / `crochet` 鉤針 |
| `stocking` | 毛線聖誕襪，雪花針織、蓬蓬白邊 | |
| `boat` | 寫過字的手工紙摺的小船，木頭小水面 | |
| `ticket` | 厚卡紙票根，凸版印字、打孔撕線 | `label` 大字、`date`、`serial` |
| `film` | 兩格捲起來的 35mm 膠片 | `film: {type: "slide" \| "negative", frames: ["snow", "lake", "stars" 或圖片網址]}` |
| `slide` | 白框反轉片 | `photo` 圖片網址或 data:、`scene`（沒照片時的內建小畫）、`caption`、`mark` |
| `holo` | 鐳射透卡 | `frames` |
| `critter` | 自己捏的動物，見下面 | `critter: {...}` |
| `polaroid` | 拍立得：方形相片 + 底下手寫一行 | `photo` 網址或 data:、`scene`（沒照片時的小畫 snow/lake/stars）、`caption`、`date`、`focus:[x,y]` 照片對準哪裡、`color` 框色、`ink` |
| `postcard` | 明信片：正面照片，背面手寫 + 郵票 + 郵戳 | `photo`、`scene`、`caption`（正面一行字）、`border`、`stamp`（小畫名或一兩個字）、`stampColor`、`date`、`to`、`sign`、`color` 紙色 |

寫錯 `thing` 名字會變成票根，記得檢查。

## critter：捏一隻自己家的動物

`{"thing": "critter", "title": "…", "note": "…", "critter": { … }}`。全部欄位都能省略，`preset` 給一個起點，其他欄位蓋過它。

```jsonc
{
  "preset": "fox",            // fox cat bunny bear dog mouse bird frog，只是起點
  "material": "felt",         // clay 黏土 | toy 小玩偶 | felt 羊毛氈 | crochet 鉤針 | wood 木頭
  "materials": {"ears": "clay"},   // 個別部位換材質：body belly head snout ears paws tail wings spots
  "color": "#d9783a",         // 主色
  "belly": "#f6ead8",         // 肚子那塊；false 不要
  "body": [0.55, 0.62, 0.5],  // 身體的寬、高、厚
  "head": 0.5,                // 頭的半徑
  "snout": {"len": 0.4, "size": 0.2, "color": "#f6ead8"},   // 口鼻；"shape": "beak" 是鳥嘴；false 不要
  "nose": "#2b211e",          // 鼻頭顏色；null 不要
  "eyes": {"type": "safety", "size": 0.075, "gap": 0.36, "height": 0.12},  // safety 亮亮的安全眼 | button 扣子 | stitched 縫的瞇瞇眼 | bulge 青蛙的凸眼
  "ears": {"shape": "pointy", "size": 0.34, "inner": "#f6ead8", "tip": "#3b2a24", "tilt": 0},  // pointy | round | long | floppy | none
  "tail": {"shape": "fluffy", "length": 1.25, "size": 0.3, "tip": "#f6ead8", "side": 1},       // fluffy | thin | curl | puff | fan | none
  "paws": "#3b2a24",          // 腳掌顏色
  "cheeks": "#f2a7ad",        // 腮紅
  "whiskers": true,           // 鬍鬚
  "mouth": true,              // 嘴巴一條線
  "wings": true,              // 小翅膀
  "spots": [{"on": "body", "at": [0.6, 0.3, 0.5], "size": 0.15, "color": "#ffffff"}],   // 貼在身上的斑點，at 是方向
  "extras": [                 // 自由零件：圍巾、帽子、角、花……什麼都行
    {"shape": "torus", "size": [0.5, 0.1], "at": [0, 1.1, 0.05], "rotate": [90, 0, 0], "color": "#b2453f", "material": "felt"},
    {"shape": "cone", "size": [0.08, 0.3], "snap": "head", "at": [0.3, 1, 0], "color": "#f4e3c0"}   // snap 會把它貼在頭的表面上
  ]
}
```

眼睛、鼻子、腮紅、斑點都會自動貼在臉和身體的表面，不會浮在外面。動物面向看的人（+z），坐著大約 2 高；`extras` 的 `shape` 有 sphere box cylinder cone capsule torus。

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
