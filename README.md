# 台灣高鐵 3D 全線導覽

用瀏覽器就能看的台灣高鐵 3D 教學網站：十二座車站各有模型，列車在真實路線上行駛，可以走進大廳、上車、坐進駕駛室，也有語音導覽。

![新竹站外觀](docs/screenshot-wide.jpg)

## 功能

- **全線地圖**：南港到左營的真實路線座標，可切換電子地圖和衛星影像，列車依模擬班表行駛。
- **十二座車站**：外觀、大廳、閘門、月台、展示台，人物可以互動，行李可以拖動。
- **語音導覽**：自動切換鏡頭並朗讀解說，可暫停、換段、調整語速。
- **站內漫步**：第一人稱走動，在月台等列車開門後直接上車。
- **駕駛室**：儀表板即時顯示，可以手動駕駛或切換自動駕駛。
- **行程查詢、行控中心、天氣與日夜切換**。
- **測驗集章**：每站 4 題，答對 3 題蓋章，集滿 12 站可下載學習證明。
- **拍照與分享連結**：連結會帶到同一個畫面或同一站的導覽。
- **RWD**：支援手機直向與橫向、平板、桌面和大螢幕。
- **PWA**：可安裝到主畫面，看過的內容離線也能開。

| 車站大廳 | 手機畫面 |
|---|---|
| ![台中站大廳](docs/screenshot-hall.jpg) | <img src="docs/screenshot-phone.jpg" width="240" alt="手機版新竹站"> |

## 上線到 GitHub Pages

不需要安裝套件或編譯。

1. 在 GitHub 建立新的 repository（免費帳號請選 Public）。
2. 按 **Add file → Upload files**，把這個資料夾**裡面**的所有檔案和資料夾拖進去，再按 **Commit changes**。`index.html` 要在最外層。
3. 到 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 **main** 和 **/(root)**，按 **Save**。
4. 等一兩分鐘，網址是 `https://你的帳號.github.io/repository名稱/`。

用 git 指令上傳：

```bash
git init -b main
git add .
git commit -m "台灣高鐵 3D 全線導覽"
git remote add origin https://github.com/你的帳號/repository名稱.git
git push -u origin main
```

上線後，如果希望貼到 LINE 或 Facebook 時出現預覽圖，請把 `index.html` 裡 `og:image` 的內容改成完整網址，例如 `https://你的帳號.github.io/repository名稱/docs/screenshot-wide.jpg`。

## 在自己的電腦執行

Windows 雙擊 `啟動網站.bat`（需要 Python），或執行：

```bash
python -m http.server 5240
```

再開啟 <http://localhost:5240/>。直接雙擊 `index.html` 無法執行，因為瀏覽器會擋下 ES 模組。

## 檔案架構

```text
.
├─ index.html              首頁
├─ manifest.webmanifest    PWA 名稱、圖示、捷徑
├─ sw.js                   離線快取
├─ README.md               專案說明
├─ 使用說明.md             操作說明
├─ 啟動網站.bat            Windows 本機啟動
├─ .gitignore
├─ css/
│  └─ style.css            版面與 RWD
├─ js/
│  ├─ main.js              主程式：場景、鏡頭、介面、導覽
│  ├─ pwa.js               註冊離線快取、安裝按鈕
│  ├─ extra.js             漫步、天氣、行程、測驗、拍照、分享
│  ├─ data.js              車站資料與導覽文字
│  ├─ geo.js               座標換算與路線
│  ├─ tiles.js             地圖圖磚與地形
│  ├─ sim.js               模擬班表與列車運行
│  ├─ track.js             高架橋、軌道、隧道
│  ├─ train.js             列車模型
│  ├─ cab.js               駕駛室與儀表
│  ├─ exterior.js          十二站外觀
│  ├─ interior.js          大廳與月台
│  ├─ exhibit.js           各站展示台
│  ├─ people.js            人物
│  ├─ kit.js               共用建模零件
│  ├─ audio.js             音效
│  ├─ voice.js             語音朗讀
│  └─ addons.js            three.js 附加元件入口
├─ data/
│  ├─ route.json           路線座標
│  └─ ctx_<車站>.json      各站周邊建築與道路，共 12 個
├─ lib/                    three.js、GSAP、Tone.js、Rapier 與授權文字
├─ icons/                  網站與 PWA 圖示
└─ docs/                   README 截圖
```

## PWA

- **安裝**：Android、Windows、Mac 的 Chrome 或 Edge 會在工具列出現「安裝」。iPhone 和 iPad 用 Safari 的「分享 → 加入主畫面」。
- **必須是 HTTPS**：GitHub Pages 已符合；本機 `localhost` 也可以測試。
- **離線能看**：車站、列車、導覽、測驗，以及先前看過的國土測繪中心底圖。
- **離線不能看**：沒看過的底圖、Google 地圖；部分裝置的語音朗讀也需要網路。
- **修改檔案後**：有網路時會自動使用最新檔案。新增或刪除檔案要同步改 `sw.js` 的 `FILES`；改了 `lib/` 要把 `VERSION` 加一。

## 使用技術

| 技術 | 用途 | 授權 |
|---|---|---|
| three.js r188 | 3D 場景 | MIT |
| GSAP 3.15.1 | 鏡頭動畫 | GSAP Standard License |
| Tone.js 15.1.22 | 音效 | MIT |
| Rapier 0.21.0 | 行李物理 | Apache-2.0 |
| Web Speech API | 語音朗讀 | 瀏覽器內建 |

授權全文在 [lib/LICENSES.txt](lib/LICENSES.txt)。

## 資料來源

- 路線座標、周邊建築與道路：© OpenStreetMap contributors（ODbL），建築與道路經 OpenFreeMap 取得。
- 底圖：內政部國土測繪中心電子地圖與正射影像、Esri World Imagery 與 World Street Map。
- 地形：Terrain Tiles（AWS Open Data）。
- Google 地圖以官方內嵌視窗顯示。

## 限制

- 列車班次、風速、雨量與地震數值都是模擬，不能當作搭車依據。
- 車站依公開資料與照片簡化重建，內部動線、部分尺寸和周邊樓高為推估。
- 印章紀錄只存在使用者自己的瀏覽器。
- 本專案供教學使用，與台灣高鐵公司無關。
