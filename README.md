# Grid Map RL Application

## 專案介紹
這是一個基於 Flask 網頁框架以及原生 JavaScript 實現的「強化學習（Reinforcement Learning）網格地圖應用程式」。主要功能包含動態建立 `n x n` 的地圖，讓使用者能自由點選設置「起點」、「終點」與「障礙物」，以此作為環境基底，並在該環境上執行兩種強化學習演算法：**隨機政策評估（Policy Evaluation）**與**價值迭代（Value Iteration）**。

這份專案同時準備了：
1. **前後端分離的 Flask 架構**（適用於未來擴充 Python 端的邏輯與機器學習函式庫）。
2. **純前端的 One-Page 單頁式應用版本**（無需啟動後端伺服器即可在任何現代瀏覽器執行與展示）。

## 功能特色
* **自訂地圖尺寸**：支援大小 $n \times n$（$5 \le n \le 9$）的網格。
* **自訂地圖配置**：
  * **起點 (Start)**：綠色格子。
  * **終點 (End)**：紅色格子（Reward 目標）。
  * **障礙物 (Obstacle)**：灰色格子（無法通行，最多設定 $n-2$ 個）。
* **雙結果網格展示**：清楚分辨狀態價值與行動策略：
  * **Value Function $V(s)$ 網格**：顯示每個狀態下的價值數字分數。
  * **Policy $\pi(s)$ 網格**：顯示該狀態被分配的最佳（或隨機）方向箭頭（↑, ↓, ←, →）。
* **雙重演算法運行**：
  1. **Evaluate Random Policy（評估隨機政策）**：給定隨機生成的一組行動策略後，使用動態規劃反覆運算得出對應的價值狀態 $V(s)$。
  2. **Run Value Iteration（執行價值迭代）**：從頭推導出最佳政策與價值。運算完畢後，不僅會顯示所有箭頭策略，還會 **用亮綠色路徑自動標示出從起點至終點的最佳路徑**。

## 專案結構
```text
C:\Users\User\Desktop\HW1\
│
├── app.py                   # Flask 應用程式進入點與後端演算法實作
├── templates/
│   └── index.html           # Flask 版本的主視圖頁面
├── static/
│   ├── style.css            # 樣式表，包含網格佈局與各種動態效果
│   └── script.js            # 地圖點擊邏輯、狀態機與 API 請求串接
│
├── single_page.html         # ✨ 獨立單頁版（完全包含所有前後端邏輯）
└── README.md                # 專案說明文件
```

## 安裝與執行方式

### 方法一：使用 Flask 運行 (標準後端模式)
1. 開啟終端機（如 PowerShell），並移動至專案目錄：
   ```powershell
   cd C:\Users\User\Desktop\HW1
   ```
2. （選用）建立與啟動虛擬環境：
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate
   ```
3. 安裝 Flask 套件：
   ```powershell
   pip install flask
   ```
4. 啟動伺服器：
   ```powershell
   python app.py
   ```
5. 打開瀏覽器，前往 `http://127.0.0.1:5000/` 即可進行操作。

### 方法二：直接開啟單頁應用 (免安裝模式)
這是特別為展示或無 Python 環境所設計的版本：
1. 進入目錄 `C:\Users\User\Desktop\HW1\`。
2. 對著 `single_page.html` 點擊兩下，以任何現代化瀏覽器（Chrome, Edge, Firefox, Safari 等）直接開啟即可。

## 操作指南
1. 輸入地圖大小 `n`（介於 5 至 9），然後點擊 **"Generate Grid"**。
2. 地圖產生後，**按照提示順序點選格子**：
   - 點擊第一格：設置 **起點**（淺綠色）。
   - 點擊第二格：設置 **終點**（紅色）。
   - 點選接下來的格子：設置 **障礙物**（深灰色，最多點選 `n-2` 次）。
3. 配置完成後，下方按鈕會自動解鎖。
   - 點擊 **"Evaluate Random Policy"** 查看隨機行動的評估分數。
   - 點擊 **"Run Value Iteration"** 觀看最佳行動、最高價值以及從起點出發的 **最佳路徑（深綠色突出顯示）**。
