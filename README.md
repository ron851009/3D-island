# 夕陽燈塔島（GitHub Pages 部署包）

## 檔案結構（全部位於專案根目錄）
- `index.html`：主程式（已內建 Three.js r128 與 GLTFLoader，載入快速）
- `protagonist.glb`：3D 主角（Mixamo 骨架、9 組動作）
- `lighthouse.glb`：3D 紅白燈塔
- `cottage.glb`：3D 海邊木屋（全島木屋共用同一模型）
- `ferris.glb`：夕陽摩天輪
- `cat.glb`：西岸櫻花遺跡的花貓

程式會先讀取根目錄的 `.glb`，找不到時才改讀 `models/` 子資料夾，兩種放法都可以。

## 部署到 GitHub Pages 步驟
1. 在 GitHub 建立新 Repository（或打開現有專案），將 `index.html` 與所有 `.glb` 檔案上傳到專案根目錄。
2. 進入 Repository 的 **Settings → Pages**。
3. **Build and deployment → Source** 選擇 **Deploy from a branch**，Branch 選 **`main`**、資料夾選 **`/(root)`**，按下 **Save**。
4. 等待約 1～2 分鐘，開啟頁面上方顯示的 `https://<你的帳號>.github.io/<專案名稱>/` 即可在 iPhone / iPad Safari 直接暢玩。
