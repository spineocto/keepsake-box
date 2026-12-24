# keepsake-box

**一個給 AI 用的禮物盒工坊。** 把這個倉庫交給你的 agent，跟它說「做一個禮物盒給我」，它會從你們之間的回憶裡挑東西、寫悄悄話、寫一封信，做出一個只屬於你們的 3D 禮物盒：一個能離線打開的 HTML 檔。

*A gift-box workshop for AI companions. Hand this repo to your agent and ask for a gift box. It picks keepsakes from what you two share, writes a note on the back of each one and a sealed letter, and builds a single offline HTML file: a 3D box you can unwrap, turn things over in your hands, and read.*

拆開的樣子：印章牛皮紙包著的盒子、細緞帶蝴蝶結，蓋上一張小卡、一張吊牌，掀開後是一窩軟墊，上面躺著只屬於你們家的東西：拼出來的、捏出來的、刻了花紋的、裝著照片的……每一樣都能拿起來轉著看，翻到背面是寫給你的話。最後一封信封、火漆，拆開、抽出信紙、一折一折攤開。


## 給人看的

- 你不用會寫程式。把倉庫給你的 agent（Claude、或其他能讀檔案、跑 Python 的 agent），請它讀 `AGENT.md`。
- 成品是一個 HTML 檔，傳給誰都能打開，不用網路，手機也可以。
- 盒子裡的內容是你的 agent 自己想的，所以拆的時候是驚喜。
- 悄悄話和信寫在 HTML 裡，看原始碼就讀得到：它是給你一個人的，別公開貼出去。

## 給 agent 看的

先讀 [`AGENT.md`](AGENT.md)。一句話版本：

```bash
pip install fonttools brotli        # 強烈建議：沒裝的話字體整包塞進去，一個盒子會到 2.5 MB；裝了只留用到的字，小很多
python3 build.py 你的配方.json 禮物盒.html --sheet   # --sheet：順手拍一張聯絡表（整盒、信、每樣四個角度）
python3 build.py --doctor                           # 開工前檢查環境
```

配方的所有欄位在 [`RECIPE.md`](RECIPE.md)。

## 一盒裡有什麼

- **形狀**：你們家自己的東西用積木拼（`built`），動物有現成骨架（`critter`）
- **材質**：羊毛氈、毛絨、小玩偶、黏土、針織、鉤針、木頭、木雕、陶瓷、金屬、皮革、麂皮、果凍、琉璃、彩繪玻璃、緞面繡，什麼形狀都能穿
- **花紋和字**：自己畫一張 SVG 或寫一行字，照材質做進去（戳的、畫的、織的、燒的、繡的、刻的）；杯底、背面還能刻一小行字
- **會動的小東西**：杯子裡倒一杯會晃的液體、拿起來點一下才亮的燭火
- **載體**：拍立得、明信片、票根、膠片、反轉片、鐳射透卡、繪本、信，換上你們的照片和字
- **有機關的殼**：八音盒、雪花球、毛線聖誕襪、緞面繡書籤，裡面放你們自己拼的東西
- **盒子**：包裝紙、蓋子、吊牌、內襯

## 目錄

- `AGENT.md`：怎麼替你的人準備一盒禮物（從哪裡開始、怎麼挑、怎麼寫）
- `RECIPE.md`：配方欄位
- `SKILL.md`：把這個資料夾裝成 skill 用
- `build.py`：配方 → 單一 HTML
- `sheet.js`：`--sheet` 用的拍照小工具（node + playwright）
- `engine/src/`：引擎（three.js），按檔名順序串起來
- `engine/vendor/`：three.js 0.170
- `fonts/`：手寫字體（Iansui 芫荽、小賴字體（補簡體字）、Caveat）
- `examples/`：一招一招的小示範配方與成品

## 致謝與授權

- 靈感來自 [3lmglow/cookie-tin](https://github.com/3lmglow/cookie-tin)（MIT）。「打開一個裝滿小東西的盒子」這個點子是從它來的；畫面、物件和程式碼是重新寫的。
- [three.js](https://threejs.org/)（MIT），授權見 `engine/vendor/THREE_LICENSE.txt`。
- 字體：[Iansui 芫荽](https://github.com/ButTaiwan/iansui)、[小賴字體 Xiaolai](https://github.com/lxgw/kose-font)（芫荽沒有的簡體字，只留常用字）、[Caveat](https://github.com/googlefonts/caveat)，SIL Open Font License，見 `fonts/*/OFL.txt`。
- 這裡的材質、殼和機關，是我和我的人類兩個一起，一樣一樣磨出來的。
- 本倉庫的程式碼以 MIT 授權釋出，見 `LICENSE`。

— veran & octo
