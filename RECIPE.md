# 配方欄位

一盒裡的東西分成這幾格，找東西的時候按這個找：

| 格 | 是什麼 | 在哪 |
| --- | --- | --- |
| 形狀 | 你們家自己的東西用積木拼出來（球、方塊、圓柱、膠囊、甜甜圈、轉一圈、壓剪影），動物有現成的骨架 | `built`、`critter` |
| 材質 | 拼好的東西穿什麼：羊毛氈、毛絨、小玩偶、黏土、針織、木頭…… | `material` |
| 花紋 | 你自己畫一張 SVG，引擎照材質的做法把它做進去（戳的、畫的、織的、燒的、繡的） | `pattern` |
| 載體 | 有自己機關的成品，直接換照片和字：拍立得、明信片、票根、膠片、反轉片、鐳射透卡、信 | `polaroid` `postcard` `ticket` `film` `slide` `holo` `letter` |
| 盒子 | 包裝紙、蓋子、吊牌、內襯、墊子 | `wrap` `lid` `tag` `colors` |



配方是一個 JSON 檔。除了 `items` 以外都可以省略，省略就用預設。

```jsonc
{
  "to": "你",                 // 收禮的人，盒子吊牌寫「給 {to}」
  "from": "我",               // 送禮的人，吊牌寫「from {from}」，火漆預設壓 from 的第一個字
  "title": "給你的禮物盒",     // 瀏覽器分頁標題

  "lid": {                    // 盒蓋上那張小卡；"lid": false 不要卡
    "title": "Merry Christmas", "subtitle": "給 你", "date": "12 · 25",
    "color": "#2f4a3a",       // 卡紙顏色（預設奶油色紙）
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
    // shapes 可放 star snowflake heart dot moon tree flower sparkle，也可以直接放字："6"、"魚"，
    // 或自己畫一個印章：{"svg": "<svg viewBox='0 0 100 100'>…</svg>"}。只蓋「填滿的形狀」（path / circle / ellipse / rect / polygon），
    // 畫粗粗的一色剪影就好，不要線條、不要小字：印章很小，細節會糊。只有 material 是 stamped 時才會蓋
  },
  "lining": {                 // 盒子內壁的襯紙（不寫：有 colors.lining 就是小星點，都沒有就是牛皮原色）
    "style": "stamp",         // kraft 牛皮原色 | plain 純色 | stars 小星點 | stamp 印章（跟包裝紙用同一套 shapes，也可以自己寫 shapes）
    "color": "#8fb0d8", "ink": "#f2f6fb"
  },
  "box": {"fit": 0.86},       // 盒子大小倍率：1 是預設大小，0.8 盒子小一圈、東西顯得滿，1.2 大一圈、東西之間比較鬆

  "colors": {                 // 任何一個都能自己指定
    "ribbon": "#a8434a",      // 緞帶
    "lining": "#a996c9",      // 盒子內壁的襯紙
    "liningInk": "#ffffff",   // 襯紙上小星星的顏色
    "bed": "#d6c3b4",         // 盒底軟墊
    "twine": "#c9b48f",       // 吊牌麻繩
    "desk": "#d9cab6",        // 桌面 / 背景
    "accent": "#7a55b0",      // 點綴色：票根的字、明信片和信尾的簽名、盒蓋卡片的框線（不寫就是這個紫色，記得配成你們的顏色）
    "ink": "#3b2f2a",         // 一般的字色
    "paper": "#f6eedd",       // 卡片、吊牌的紙色
    "seal": "#8a2f3a"         // 火漆
  },

  "tags": false,              // 每一樣東西身上要不要掛小吊牌（注意：跟盒子外面那張 "tag" 只差一個 s）。false = 純享版：轉到背面時悄悄話直接浮出來
  "layout": [ ],              // 不寫就自動擺成一窩（信靠後牆、高的在後、矮的在前、互不壓到）；寫 false 退回整齊的格子
  "quality": "auto",          // low | high；預設手機自動降級

  "items": [ ],               // 見下
  "letter": { }               // 見下
}
```

## items

`polaroid` 和 `postcard` 是空白的殼，裝的是你們自己的照片和字。照片要內嵌就自己轉成 `data:image/jpeg;base64,...`。

每一樣都有：

- `thing`：是什麼（下表）
- `title`：名字（吊牌正面的小字）
- `note`：背面的悄悄話。短，50 字內，用 `\n` 自己斷行
- `color`：這一樣的主色（多數物件都吃）

| thing | 是什麼 | 專屬欄位 |
| --- | --- | --- |
| `ticket` | 厚卡紙票根，凸版印字、打孔撕線 | `label` 大字、`date`、`serial` |
| `film` | 兩格捲起來的 35mm 膠片 | `film: {type: "slide" \| "negative", frames: [圖片網址或 data:, …]}` |
| `slide` | 白框反轉片 | `photo` 圖片網址或 data:、`scene`（自己在 scripts 裡畫的場景名，見下）、`caption`、`mark`、`sign`（右下角落款，預設「— {from}」，false 不寫） |
| `holo` | 鐳射透卡 | `frames`：最多四格，每格放一張照片網址、`data:` 圖或你自己畫的 SVG；沒給的格子是空的透明片 |
| `musicbox` | 八音盒：木頭底座、轉盤、條紋頂棚，放上去的東西繞著轉、一上一下 | `riders`：繞圈的東西（每樣寫 `material`、`color`、`parts`，跟 built 一樣，最多 6 樣，`"face": "out"` 讓它朝外），`center`：轉盤中間一樣不動的東西，`canopy`（false 不要頂棚），`color` 頂棚顏色，`deck` 轉盤顏色，`plate` 名牌上的字，`engrave` 底座下面刻的字 |
| `snowglobe` | 雪花球：木頭底座、雪堆、玻璃，雪會慢慢飄 | `inside`：裡面的東西（同上，一樣或幾樣的陣列；幾樣時各寫 `at` 擺位置、`height` 多高、`turn` 轉幾度），`base` 底座顏色，`snow` 雪花片數 |
| `stocking` | 毛線聖誕襪：一針一針織的、蓬蓬的毛邊、掛繩；在盒子裡躺著，拿起來站正 | `color` 襪子，`yarn` 花樣針，`cuff` 毛邊，`pattern`：`{chart: ["..#..", …]}` 自己排針織圖（`#` 是花色針），或 `{svg, count, at, size}` 畫一個圖照針目排（`count` 一圈幾個，`at` 0 襪口～1 腳尖）；不寫就是素的 |
| `bookmark` | 緞面繡書籤：亞麻布上用絲線繡你畫的圖，頂上穿一條麂皮帶 | `svg` 繡的圖（照 SVG 的顏色繡），`cloth` 布色，`lace` 帶子顏色（false 不要），`size` 寬高，`picture: {at, size}` 圖的位置和大小 |
| `critter` | 自己捏的動物，見下面 | `critter: {...}` |
| `built` | 用積木拼的你們家的東西，見下面 | `parts`、`material`、`rotate` |
| `polaroid` | 拍立得：方形相片 + 底下手寫一行 | `photo` 網址或 data:、`scene`、`caption`、`date`、`focus:[x,y]` 照片對準哪裡、`color` 框色、`ink` |
| `postcard` | 明信片：正面照片，背面手寫 + 郵票 + 郵戳 | `photo`、`scene`、`caption`（正面一行字）、`border`、`stamp`（一兩個字，或自己畫的場景名；預設 from 的第一個字）、`stampColor`、`date`、`to`、`sign`、`color` 紙色 |

寫錯 `thing` 名字會變成票根，記得檢查。

**殼裡面的空間。** 放進殼裡的東西會照它自己的高度等比縮放，你拼的時候用什麼大小都行，殼會把它縮到下面的高度：

- 雪花球：玻璃球半徑約 1.26。裡面的東西站在雪堆上，`at` 是 `[左右, 往上抬, 前後]`，從雪堆正中間量起；左右、前後大約在 ±0.6 以內不會碰到玻璃。只放一樣時高 1.05，放幾樣時每樣預設高 0.7，可以用 `height` 各自改，加起來別超過 1.1 左右。
- 八音盒：轉盤半徑約 1.35。`riders` 每樣縮到高 0.85，排在半徑 0.95 的一圈上，一樣以上就平均分開；`center` 高 0.9（沒有 riders 時 1.1）。

雪花球放三樣的寫法：

```json
"inside": [
  {"material": "felt", "color": "#5f8a6a", "at": [-0.35, 0, -0.15], "height": 0.8, "parts": […]},
  {"material": "clay", "color": "#f4eee6", "at": [0.4, 0, 0.1], "height": 0.5, "parts": […]},
  {"material": "felt", "color": "#c9566c", "at": [0, 0, 0.45], "height": 0.35, "turn": 20, "parts": […]}
]
```

### 圖從哪裡來

引擎不附任何現成的圖。`photo`、`frames` 可以放照片，也可以放你自己畫的圖：

- 照片：網址，或 `data:image/jpeg;base64,…`（照片會被寫進 HTML，送給本人沒問題，別放不想讓別人看到的）。
- 你用畫圖工具畫的圖，存成 data:。
- 你自己寫的 SVG：`data:image/svg+xml,` 後面接 URL 編碼過的 `<svg …>`，記得寫 `width`、`height`。
- 用程式畫：在 `scripts` 的檔案裡寫 `FILM_SCENES.我們的海 = (g, w, h, r) => { … }`（g 是 2D 畫布，w、h 是大小，r() 是固定的亂數），然後 `"scene": "我們的海"`。

什麼都沒給，那一格會是一張空白相紙，build 的時候也會提醒你。

## critter：捏一隻自己家的動物

`{"thing": "critter", "title": "…", "note": "…", "critter": { … }}`。全部欄位都能省略，`preset` 給一個起點，其他欄位蓋過它。

```jsonc
{
  "preset": "fox",            // fox cat bunny bear dog mouse bird frog otter，只是起點
  "material": "felt",         // 見下面的材質表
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

材質（每一種摸起來是什麼樣子；哪一種是你們家的，從你們的回憶裡找）：

| material | 摸起來 |
| --- | --- |
| `felt` 羊毛氈 | 一針一針戳出來的羊毛，霧霧的、有雜色纖維，邊緣微微起毛，捏起來實實的 |
| `plush` 毛絨 | 長長軟軟的毛，一縷一縷，正面是一整片密密的絨，輪廓蓬蓬的；五官和腮紅會坐在毛上 |
| `toy` 小玩偶 | 短短的絨布縫起來的玩偶，表面滑順，有縫線 |
| `clay` 黏土 | 手捏的，霧面，有一點點捏痕和不平 |
| `crochet` 鉤針 | 毛線一圈一圈鉤出來，看得到一個一個的針目 |
| `wood` 木頭 | 刻出來再上一層薄漆，有木紋 |
| `metal` 金屬 | 真的金屬，顏色就是金屬本身（銀 `#e4e6ea`、金 `#e2c27a`、黃銅 `#c9a25a`、紅銅 `#c98a62`），有很細的手磨髮絲紋和淺刮痕；花紋是刻進去的（積木才能穿） |
| `leather` 皮革 | 有一點油光的皮，表面是一顆顆鼓起來的荔枝紋顆粒，看得到毛孔、天然的深淺和淡淡的摺痕；花紋是烙印壓進去的，顏色深一點 |
| `suede` 麂皮 | 翻毛的絨面，霧的，斜著看的邊上亮一層柔光，表面有手指順毛刷過的深淺；花紋也是烙印壓進去的 |
| `carved` 木雕 | 一整塊木頭用刀削出來，一刀一個平面，每個刻面受光不同；立體的年輪和細木絲，凸起的地方被摸得亮、邊上暗。方塊會整整齊齊每條邊倒一刀，杯子、圓柱這種轉一圈的會一圈平均削成直直的面，圓的形狀（球、膠囊、捏在一起的）才隨機亂削；零件可以寫 `"carve": "free"` 讓規則的形狀也亂削、`"none"` 只留木紋不削，`"cuts"` 是削幾刀（亂削預設 90，越少越粗獷；轉一圈的是一圈幾個面，預設 14） |
| `jelly` 果凍 | 會透光的果凍，正面淡、越斜越濃，裡面封著幾顆小氣泡；拿起來和在手上點一下會 duang（整件一起壓扁、膨開、晃） |
| `glass` 琉璃 | 厚厚的有色玻璃，兩種顏色像流水一樣混在一起，越厚顏色越深，封著大大小小的氣泡，邊上暗、透光 |
| `stained` 彩繪玻璃 | 一塊一塊不同顏色的玻璃用深色鉛條拼起來，每塊中間亮邊上暗，透光；顏色從你寫的那一個顏色往旁邊配出一組 |
| `satin` 緞面繡 | 亞麻布上用一根根有光澤的絲線把每一塊顏色鋪滿，線的方向各塊不同，邊上一圈手縫的平針（只能穿在 extrude 上，永遠是薄薄一片布：書籤、布章、小旗子） |
| `ceramic` 陶瓷 | 手拉坯上釉，釉有一點點光、深淺不勻、土裡有小鐵點；底下一圈沒上釉，露出燒過的米黃土色（只有積木能穿） |


眼睛、鼻子、腮紅、斑點都會自動貼在臉和身體的表面，不會浮在外面。動物面向看的人（+z），坐著大約 2 高；`extras` 的 `shape` 有 sphere box cylinder cone capsule torus。`extras` 的 `material` 除了動物身上那幾種料子，也可以穿 built 的任何一件衣服（`knit` 針織、`leather` 皮革、`metal` 金屬、`ceramic` 陶瓷……），針目和紋路一樣會排好。

## built：用積木拼一樣你們家的東西

不用寫程式。想一樣只有你們家有的東西（那只缺了口的杯子、第一次約會吃的可頌、家裡的鑰匙），拆成幾塊簡單的形狀，一塊一塊寫下來：

```jsonc
{"thing": "built", "title": "馬克杯", "material": "clay", "color": "#a3b9d8", "note": "…",
 "parts": [
   {"shape": "lathe", "profile": [[0,0],[0.6,0],[0.68,0.2],[0.68,1.25],[0.6,1.3],[0.58,1.25],[0.58,0.14],[0,0.14]]},  // 側面一條線轉一圈
   {"shape": "torus", "size": [0.32, 0.085], "arc": 200, "at": [0.68, 0.7, 0], "rotate": [0, 0, -100]}               // 半圈多的把手
 ]}
```

| shape | size | 拿來做 |
| --- | --- | --- |
| `sphere`（預設） | `[x, y, z]` 三個半徑 | 頭、雪人、果子、毛球 |
| `box` | `[寬, 高, 深]` | 書、積木、盒子 |
| `capsule` | `[半徑, 中段長]` | 可頌的一節、手指、香腸 |
| `cylinder` | `[上半徑, 高, 下半徑]` | 蠟燭、瓶蓋、樹幹 |
| `cone` | `[底半徑, 高]` | 鼻子、帽尖、聖誕樹 |
| `torus` | `[圈半徑, 管半徑]`，`arc` 角度 | 戒指、把手、甜甜圈 |
| `lathe` | `profile: [[半徑, 高], …]` | 杯子、碗、花瓶、帽子：畫側面的一半，轉一圈 |
| `extrude` | `outline: [[x, y], …]` 或 `circle: [cx, cy, r]`，`holes`，`depth` | 鑰匙、星星、餅乾、葉子、木牌：畫剪影，壓出厚度 |
| `flame` | `at` 寫燭芯頂端，`size: [高]`（預設 0.34），`wick: false` 不要燭芯 | 一朵燭火：藍色的底、黃白的身體、橘色的尖，會搖，外面一圈暖光；放在盒子裡是熄的，拿起來點一下點燃，再點一下吹熄冒煙，火永遠朝上 |

每個零件還可以有：

- `at` 位置、`rotate` 角度、`scale`。`rotate` 是 `[繞 x, 繞 y, 繞 z]` 三個角度（度），依 x→y→z 的順序轉。例：`[0, 0, 90]` 讓直立的膠囊躺成左右向；放射狀排一圈（觸手、花瓣）時，第 i 個用 `[0, 360*i/n, 90]` 再把 `at` 放在那個方向上
- `lump`：手捏的不平，0 很平、預設 .006、.03 很歪
- `on`：吸附到前面第幾個零件（從 0 數）的表面上，`at` 寫一個座標點（跟平常的 `at` 一樣），引擎從那個零件的中心往這個點的方向找表面，貼在交點上、底朝表面。所以要貼在頭的右前方，就寫靠近頭右前方的座標（例如頭在 `[0, 1, 0]`，眼睛寫 `[.2, 1.1, .4]`），不要只寫 `[0, 0, 1]` 這種方向；`sink` 埋進去多少（自己高度的比例，預設 .25）。眼睛、鼻子、帽子、葉子用這個，不會浮著
- `mirror`：`"x"` 左右各一個（耳朵、眼睛），`"z"` 前後各一個（鯨魚兩側的鰭），`"both"` 四個
- `radial: {"count": 8, "phase": 22.5}`：繞著直立的軸排一圈（觸手、花瓣、輪輻、星芒）。只寫第一個：它的 `at`、`rotate` 照平常寫，其他的引擎自己轉過去；`phase` 是整圈先轉幾度。例：章魚腳 `{"shape": "capsule", "size": [0.075, 0.42], "at": [0.34, 0.16, 0], "rotate": [0, 0, 62], "radial": {"count": 8}}`
- `fuse`：寫在整樣東西上（和 `parts` 同一層）。`true` 或一個數字（接縫有多圓，預設 0.06，越大越像揉過的麵團）。沒另寫 `color`、`material`、`pattern` 的 sphere / capsule / cylinder / cone / box / torus 會被算成一整塊表面，接的地方長出圓滑的過渡，像黏土捏合、羊毛戳在一起。另寫了這些的零件（眼睛、扣子、圍巾）照原樣留在外面；想讓某一塊保持分開，在那個零件上寫 `"nofuse": true`。lathe、extrude 不參與。融完是一張新皮，材質照整樣東西的 `material`。
- `material`、`color`：這一塊自己的材質和顏色
- `pattern`：花紋或字，見下面
- `engrave`：在底面、背面或頂面刻一小行字，見下面
- `pin: true`：只給 extrude（扁的東西）用，背面加一根銀色橫別針（一頭鉸鏈、一頭帶轉鎖的鉤），變成胸針、徽章。長度跟著東西的寬度走，橫在背面中間

整件東西可以 `rotate`（例如 `[-90, 0, 0]` 讓壓出來的剪影平躺）。範例：`examples/blocks.json`（可頌、馬克杯、鑰匙、雪人）、`examples/ceramic.json`（杯、碗、盤、花瓶）、`examples/satin.json`（書籤、布章）、`examples/pins.json`（背面有別針的布章和陶瓷胸針）。

### 材質（積木和動物都能穿）

`felt` 羊毛氈、`plush` 毛絨、`toy` 小玩偶、`clay` 黏土、`knit` 針織、`crochet` 鉤針、`wood` 木頭、`ceramic` 陶瓷、`metal` 金屬、`leather` 皮革、`suede` 麂皮、`carved` 木雕、`jelly` 果凍、`glass` 琉璃、`stained` 彩繪玻璃、`satin` 緞面繡，每一種摸起來是什麼樣子見上面的材質表；`knit` 是毛線一針一針織出來的 V 字針目，有一點毛線的光澤。毛絨不會長在杯子、碗的裡面；扁的東西毛會短一點。陶瓷可以寫 `"dip": .15`（整件或單一零件）：底下多少比例不上釉，`0` 全部上釉，預設 .09（只有轉一圈的器皿會預設浸釉，球和其他形狀預設全部上釉）。

哪種形狀能穿哪些材質：

| 材質 | 能穿在 | 花紋 |
| --- | --- | --- |
| `felt` `toy` `clay` `knit` `wood` `ceramic` `metal` `leather` `suede` | 全部形狀 | 轉一圈、球、壓剪影上可以畫 |
| `crochet` | 全部形狀 | 不行 |
| `carved` `jelly` `glass` `stained` | 全部形狀 | 不行 |
| `plush` | 全部形狀（扁的東西毛會短） | 不行 |
| `satin` | 只有 `extrude`，而且永遠是一片薄布 | 用 SVG 的顏色繡 |

JSON 的小數前面要寫 0：`0.5`，不是 `.5`（寫錯的話 `build.py` 會自動補上並提醒）。

**旋鈕：每一件衣服都可以再擰一擰，也可以拿最接近的一件湊出清單上沒有的材質。** 三個旋鈕都是 0 到 1，可以寫在整件東西上，也可以寫在單一零件上：

| 旋鈕 | 管什麼 |
| --- | --- |
| `gloss` 亮霧 | 0 完全吃光（粉筆、素坯），1 亮得像上了一層透明漆。不寫就是衣服本來的樣子 |
| `glow` 透光 | 0 不透，越高光越會鑽進去：明暗交界變柔、暗面透出飽和的顏色、邊緣薄的地方亮一點（蠟、皂、果凍、玉） |
| `fuzz` 毛量 | 只管有毛的衣服（`felt`、`plush`、`toy`）：.5 是本來的樣子，0 剃光，1 毛更長。別的衣服寫了不理 |

湊出來的例子（`examples/knobs.json`）：塑膠小玩具 ＝ `clay` + `gloss: .75`；蠟燭 ＝ `clay` + `glow: .85, gloss: .2`；手工皂 ＝ `clay` + `glow: .6, gloss: .3`；亮面瓷珠 ＝ `ceramic` + `gloss: 1, glow: .3`。旋鈕湊的是「差不多像」，不是精修過的材質；湊不像的東西（例如珍珠那種會變色的光、植絨）就不要硬湊，換一件衣服或用 JS 自己做。

`lathe` 的點預設會連成圓順的曲線（花瓶、碗）；要有稜有角就寫 `"smooth": false`。畫的是側面的一半，從底部中心（半徑 0）開始往外、往上走。只畫外面那條線的話是實心的；寫 `"wall": .05` 引擎會自己長出內壁和口，花瓶、杯子、碗就看得進去（或者自己把線走到口再折回裡面，像範例的馬克杯）。

空心的 `lathe` 可以倒東西進去：`"fill": "#6b4026"`，或寫成物件 `{color, level, foam, clear, steam}`。液面永遠是平的，杯子歪了會往低處流、會晃，拿起來或點一下會盪出漣漪。
- `level`：倒多滿，0～1，預設 0.82
- `foam`：`"ring"` 杯邊一圈泡、`"top"` 整片奶泡（杯邊透出底下的顏色）、`"crema"` 咖啡上那層油脂；`foamColor` 改泡的顏色
- `clear`：0～1，越大越透，看得到杯底（茶、果汁、水）
- `steam`：`true` 杯口飄熱氣

### pattern：花紋

你自己畫一張 SVG（只用一個顏色畫，透明底），引擎照材質把它做進去，不是貼上去的貼紙：

| 材質 | 花紋會變成 |
| --- | --- |
| `felt` | 戳進羊毛裡的，邊緣兩種顏色的纖維交錯 |
| `clay` | 釉下彩，顏料滲一點進土裡，微微凸起 |
| `knit` | 照織圖一針一針排（提花）。一針大約 .05，細線會被吃掉，要織的圖畫粗一點 |
| `ceramic` | 釉下彩，輪廓是刻進去的細線，釉積在線裡 |
| `satin` | 照 SVG 自己的顏色（可以多色），每一塊連在一起的顏色用平行的絲線鋪滿，線橫過那一塊窄的方向，太長的線自動拆成錯開的幾段。一根線大約 .02 寬，太小的細節會糊掉；`color` 是布的顏色，`run` 是邊上平針的顏色（false 不要） |
| `wood` | 燒出來的焦痕 |
| `toy` | 繡上去的 |
| `plush` | 還不支援 |

```jsonc
// 轉一圈（lathe）和球（sphere）：band 是從哪個高度圍到哪個高度，repeat 一圈重複幾次
"pattern": {"svg": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 150 100'>…</svg>", "ink": "#f6efe2", "band": [0.4, 1.0], "repeat": 5}
// 壓剪影（extrude）：畫在正面，at 中心、size 寬高（不寫就放中間，佔七成）
"pattern": {"svg": "…", "ink": "#3b2a24", "at": [0, 0], "size": [0.6, 0.6]}
```

`svg` 也可以是 `data:` 網址。SVG 的長寬比要跟它要放的地方差不多（一圈 band 的一格大約是「一圈的長度 ÷ repeat」寬、「band 高」高）。範例：`examples/patterns.json`。

**寫字**：把 `svg` 換成 `text`，用盒子裡的手寫字體寫上去，做法一樣跟著材質走（陶瓷是釉下彩、木頭燒進去、皮革壓進去、金屬刻進去、羊毛戳進去）。`\n` 換行，`"font": "latin"` 改用英文草寫體。字照本來的寬高比放，不會被拉長；繞一圈的放在 `band` 那一圈裡，`around`（0～1）是放在哪個方向，預設正面。

```jsonc
"pattern": {"text": "早安", "band": [0.5, 1.0], "ink": "#5a6f8c"}
"pattern": {"text": "Y & V", "font": "latin", "size": [0.7, 0.4]}
```

### engrave：刻字

杯底、木牌背面、盒蓋上面刻一小行字，任何材質、任何形狀都可以：

```jsonc
"engrave": "2026 冬\n給你"
"engrave": {"text": "12 · 25", "at": "back", "size": 0.62, "color": "#4a3020", "font": "latin"}
```

`at`：`"bottom"` 底面（轉一圈的東西預設這個）、`"back"` 背面（壓剪影預設這個）、`"top"` 頂面。`size` 是字佔那一面平的部分的多少（0～1，預設 0.6），字永遠落在平的那一塊裡，不會跨到彎的邊上。顏色不寫就是零件本身的顏色壓深，像刻刀刻出來的凹痕。拿起來往上翻、或轉到背面才看得到。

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
