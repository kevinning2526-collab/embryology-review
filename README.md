# 胚胎學期末複習

簡要版（CDX）與精讀版（CLD）各有四份講義。兩版皆涵蓋心血管系統、泌尿系統、生殖系統，以及咽器、顏面與顱骨發育。

考古題依相同四個單元提供原題與答案詳解。題庫練習測驗收錄經原題與詳解核對的單選題，涵蓋四個單元。

## 本機預覽

保留整個資料夾的結構，以瀏覽器開啟 `index.html`。每份講義在同一個頁面依原順序排列，可直接往下捲動閱讀。

## 部署到 GitHub Pages

1. 將這個資料夾內的檔案和 `pages/` 資料夾放到 GitHub 儲存庫的 `main` 分支根目錄。請一併加入 `.nojekyll`。
2. 在儲存庫開啟 **Settings → Pages**。
3. 將 **Source** 設為 **Deploy from a branch**，選擇 `main` 與 `/(root)`，再點 **Save**。
4. 部署完成後，從同一頁面開啟網站網址。

若要用 Git 一次推送全部檔案，先在 GitHub 建立空白儲存庫，再於解壓縮後包含 `index.html` 的資料夾執行以下指令。請將 `OWNER` 和 `REPOSITORY` 替換成你的帳號與儲存庫名稱。

```sh
git init -b main
git add .
git commit -m "Add embryology review site"
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

[GitHub Pages 官方部署說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

講義以 WebP 頁面圖呈現，保留原有版面和圖表。網站不需安裝套件或執行建置。
