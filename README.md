# Built for Freedom：自由女神 3D 英語

走進 3D 自由島，用英語認識自由女神。教材平時收起來，點選或需要時才出現。手機、平板、電腦都能用，可安裝到裝置並離線使用。

| 手機直式 | 電腦橫式 |
| :---: | :---: |
| <img src="./screenshots/phone.png" alt="手機直式畫面" width="220"> | <img src="./screenshots/desktop.png" alt="電腦橫式畫面" width="560"> |

## 內容

- **六站導覽**：每站有聽、字、說、答四項任務，完成後蓋章並解鎖下一站。
- **3D 場景**：可旋轉、縮放，點光點看六個部位；可切換時段、銅的顏色、揭幕與渡輪演出。
- **教材**：五段課文、17 個單字、片語與句型、四段口說、八題結業測驗、資料館、導覽員證書。
- **課文顯示**：英文、中英對照、A2 簡化版。

## 放上 GitHub Pages

1. 在 GitHub 建立新的 repository。免費帳號使用 Pages 時，repository 需設為 Public。
2. 把這個資料夾**裡面**的所有檔案和資料夾上傳，讓 `index.html` 位在最外層。
   - 網頁上傳：在 repository 選 **Add file → Upload files**，把檔案拖進去，再按 **Commit changes**。
   - 用 Git：見下方指令。
3. 到 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main` 和 `/ (root)`，按 **Save**。
4. 等幾分鐘，網址會是 `https://你的帳號.github.io/repository名稱/`。

```bash
git init -b main
git add .
git commit -m "Add Built for Freedom"
git remote add origin https://github.com/你的帳號/repository名稱.git
git push -u origin main
```

專案不需要編譯，也不必安裝套件。所有路徑都是相對路徑，放在子目錄也能執行。

## 在自己的電腦預覽

直接點兩下 `index.html` 無法執行，因為瀏覽器會擋下本機檔案的 JavaScript 模組。請在專案資料夾執行其中一個指令：

```bash
python -m http.server 8000
```

```bash
npx serve .
```

第一個指令的網址是 <http://localhost:8000>，第二個會在畫面上顯示網址。

## 檔案架構

```text
.
├── index.html              首頁
├── manifest.webmanifest    PWA 名稱、圖示、顯示方式
├── sw.js                   Service Worker：離線與更新
├── README.md
├── .nojekyll               讓 GitHub Pages 直接提供檔案
├── .gitignore
├── css/
│   └── style.css           樣式與 RWD 規則
├── js/
│   ├── app.js              介面、任務、測驗、進度
│   ├── scene.js            3D 場景與鏡頭
│   ├── data.js             教材內容（修改教材改這裡）
│   └── pwa.js              安裝按鈕與離線狀態
├── icons/                  網站與 App 圖示
├── screenshots/            安裝畫面與 README 使用的截圖
└── vendor/three/           three.js 與授權文件
```

## RWD

版面依畫面的寬高比例切換，旋轉手機或調整視窗時會立即更新。

| 畫面 | 版面 |
| --- | --- |
| 直式（手機、平板直放） | 3D 滿版，教材從底部抽屜滑出，可往下拖曳關閉 |
| 橫式，寬度 560px 以上（手機橫放、平板橫放、電腦、投影） | 3D 滿版，教材在右側面板，鏡頭會把主體移到左側空間的中央 |

在電腦上想維持手機比例，可點右上角太陽圖示，開啟「9:16 直式」。

## PWA

- **Android、電腦版 Chrome 或 Edge**：按首頁的「安裝到這台裝置」，或使用瀏覽器選單。
- **iPhone、iPad**：用 Safari 開啟，點「分享」，再選「加入主畫面」。
- **離線**：第一次連網開啟後，教材會存到裝置。「場景與設定」最下方會顯示是否已存好。
- **必要條件**：安裝與離線需要 HTTPS，GitHub Pages 已提供。`localhost` 也可以測試。

### 更新教材

修改 `index.html`、`css/` 或 `js/` 後推上 GitHub，使用者連網重新開啟就會取得新版，不必改版本號。GitHub Pages 發布後可能要等幾分鐘。

更換 `icons/` 或 `vendor/` 的檔案時，請把 `sw.js` 的 `VERSION` 加一，例如 `v1` 改為 `v2`。新增檔案並希望首次開啟就能離線使用時，把路徑加入 `sw.js` 的 `SHELL`。

## 修改教材

教材都在 `js/data.js`：

| 名稱 | 內容 |
| --- | --- |
| `WORDS`、`PHRASES` | 單字、片語 |
| `READING` | 課文：英文、中文、A2 簡化版 |
| `STATIONS` | 六站的導覽詞與任務 |
| `SYMBOLS` | 六個部位的說明與小題目 |
| `PATTERNS`、`SPEAKING` | 句型、口說 |
| `FINAL` | 結業測驗，`a` 是正確選項的編號，從 0 開始 |
| `HANDBOOK`、`TIMES` | 資料館、時段句子 |

課文中的 `{顯示文字|單字}` 會變成可點的單字，單字要和 `WORDS` 或 `PHRASES` 的 `en` 相同。介面上的「17 個單字」「共 8 題」等數字寫在 `js/app.js`，增減題數時請一併修改。

## 使用需求與限制

- 瀏覽器需支援 WebGL 2，建議使用近兩三年的 Chrome、Edge 或 Safari。
- 朗讀使用裝置內建的英文語音，音質與離線能否播放依裝置而異。
- 錄音需要麥克風權限。語音辨識依瀏覽器而異，通常需要網路。不支援時，可按「我唸完了」完成任務。
- 資料館的「開啟照片集」會連到 Wikimedia Commons，需要網路。
- 學習進度只存在該裝置的瀏覽器中，不會上傳，也不會跨裝置同步。清除瀏覽器資料會一併刪除進度。

## 授權

- [three.js](https://threejs.org/) 採用 MIT License，全文見 `vendor/three/LICENSE`。
- 教材與其他程式碼尚未指定授權。公開前請確認教材的使用權，並視需要加入 `LICENSE` 檔案。
