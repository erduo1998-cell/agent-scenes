[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# 冬日聖誕來信 · Xmas Letters

Agent Scenes 系列首作 · 立體紙藝 · [依風格選作品](https://github.com/erduo1998-cell/agent-scenes/blob/main/README.zh-TW.md)

輕點信封，跟著伯利恆之星飛過逐漸展開的紙藝小鎮。發條音樂盒響起，樹上的六份禮物各自藏著一段回憶。

**[打開貓咪賀信](https://erduo1998-cell.github.io/xmas-letters/)** · [寫我自己的信](https://erduo1998-cell.github.io/xmas-letters/write.html) · [下載離線 HTML](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-cats.html) · [下載智能體 Skill](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-skill.zip)

[![冬日聖誕來信 · Xmas Letters](docs/media/preview.gif)](https://erduo1998-cell.github.io/xmas-letters/)

**主案例《給蝦米的聖誕來信》**。前五個盒子放入貓咪攝影撕紙明信片，第六個留給文字。[潮汐郵局](https://erduo1998-cell.github.io/xmas-letters/seaside.html)另有短片範例。

<img src="examples/cats/postcards/01-Velvet-duet.jpg" width="18%" alt="Velvet duet"> <img src="examples/cats/postcards/02-Desk-keeper.jpg" width="18%" alt="Desk keeper"> <img src="examples/cats/postcards/03-Little-uproar.jpg" width="18%" alt="Little uproar"> <img src="examples/cats/postcards/04-Keys-asleep.jpg" width="18%" alt="Keys asleep"> <img src="examples/cats/postcards/05-Silver-gaze.jpg" width="18%" alt="Silver gaze">

## 用自己的智能體寫信

把這段話交給你平常使用的智能體。

> 請從 https://github.com/erduo1998-cell/agent-scenes/tree/main/xmas-letters 安裝 Xmas Letters，幫我製作自己的聖誕來信。請先問我寫給誰、怎麼署名、想說什麼，以及要放哪些照片。完成後讓我先預覽，確認後再給我可以在微信轉傳的連結。

本專案採用 Agent Skills 格式。以下指令會讓你選擇 Cursor、Claude Code、Gemini CLI、GitHub Copilot、OpenCode、Codex 等工具；加上 `-g` 即可全域安裝。[相容智能體清單](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)

```sh
npx skills add erduo1998-cell/agent-scenes --skill xmas-letters
```

也可以將 Skill ZIP 匯入支援此格式的智能體。具備檔案與終端機功能的智能體可直接讀取 `SKILL.md`，執行 Python 3 腳本。使用瀏覽器也能[打開空白寫信台](https://erduo1998-cell.github.io/xmas-letters/write.html)，填入自己的文字與照片後匯出。

## 從照片到微信的四個步驟

1. **備料。** 提供收信人、署名、正文與最多六張照片。參考[設計說明](references/design.md)製作 2:3 直式撕紙明信片。
2. **製作。** 在[空白範本](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-blank.html)填入自己的資料後匯出，也可由智能體填寫 JSON。介面支援簡中、繁中、英、日、韓五種語言，正文由寄信人撰寫。
3. **驗收。** 輕點翻頁，聽音樂盒，跟隨星星登頂。拖曳環繞聖誕樹，開啟禮盒查看照片或短片。配色、運鏡與聲音已內建。
4. **交付長期連結。** 選擇「分享長期連結」並下載 `index.html`，登入[寄信人自己的 here.now 免費帳號](https://here.now/dashboard)後上傳。免費帳號含 10 GB 總儲存空間，名下站點可設為無到期時間。複製作品網址，用行動網路在微信開啟並轉傳確認。收到連結的人可看到信和照片。 [微信交付說明](references/wechat-delivery.md)

## 自行製作

將[空白設定](assets/example.json)另存為 `my-letter.json`，填寫自己的 `recipient`、`sender`、`body`、`photos` 與 `locale`。照片路徑以設定檔為準。可選語言為 `zh-CN`、`zh-TW`、`en`、`ja`、`ko`。短片設定見[媒體範例](examples/letter.json)的 `gifts[].media`。

```sh
python3 scripts/make_letter.py --config my-letter.json --out my-letter.html
```

修改範本後執行 `npm ci`、`npm run build` 和 `python3 -m unittest discover -s tests`。[完整流程](SKILL.md)

作者 **耳朵**。歡迎個人學習、修改與非商業分享，散布須保留署名與授權。商業使用須取得書面同意。第三方元件各自沿用原授權。[專案授權](LICENSE) · [第三方署名](THIRD_PARTY_NOTICES.md) · [作者](https://github.com/erduo1998-cell)
