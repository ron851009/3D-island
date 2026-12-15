# 夕陽燈塔島（GitHub Pages 部署包）

## 檔案結構
- `index.html`：主程式（已內建 Three.js r128 與 GLTFLoader，載入快速）
- `models/protagonist.glb`：3D 主角（10,000 面、Mixamo 骨架、9 組真人動捕動作）
- `models/lighthouse.glb`：3D 紅白燈塔（30,000 面、貼圖已手機最佳化）
- `models/cottage.glb`：3D 海邊木屋（30,000 面、共用實例套用於全島 5 棟木屋）

## 部署到 GitHub Pages 步驟
1. 在 GitHub 建立新 Repository（或打開現有專案），將解壓後的 `index.html` 與整個 `models/` 資料夾上傳到專案根目錄。
2. 進入 Repository 的 **Settings → Pages**。
3. **Build and deployment → Source** 選擇 **Deploy from a branch**，Branch 選 **`main`**、資料夾選 **`/(root)`**，按下 **Save**。
4. 等待約 1～2 分鐘，開啟頁面上方顯示的 `https://<你的帳號>.github.io/<專案名稱>/` 即可在 iPhone / iPad Safari 直接暢玩。
