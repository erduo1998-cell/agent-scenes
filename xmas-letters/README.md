[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# 冬日圣诞来信 · Xmas Letters

Agent Scenes 系列首作 · 立体纸艺 · [按风格选作品](https://github.com/erduo1998-cell/agent-scenes)

轻点信封，跟着伯利恒之星飞过展开的纸艺小镇。树上的六个礼盒，可以各装一段回忆。拆信声、发条八音盒和树顶的白光都已编排好。

**[打开猫咪贺信](https://erduo1998-cell.github.io/xmas-letters/)** · [写我自己的信](https://erduo1998-cell.github.io/xmas-letters/write.html) · [下载离线 HTML](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-cats.html) · [下载智能体 Skill](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-skill.zip)

[![冬日圣诞来信 · Xmas Letters](docs/media/preview.gif)](https://erduo1998-cell.github.io/xmas-letters/)

**主案例《给虾米的圣诞来信》**。五张猫咪摄影撕纸明信片藏在前五个盒子里，第六个留给文字。一旁的[潮汐邮局](https://erduo1998-cell.github.io/xmas-letters/seaside.html)演示怎样加入短片。

<img src="examples/cats/postcards/01-Velvet-duet.jpg" width="18%" alt="Velvet duet"> <img src="examples/cats/postcards/02-Desk-keeper.jpg" width="18%" alt="Desk keeper"> <img src="examples/cats/postcards/03-Little-uproar.jpg" width="18%" alt="Little uproar"> <img src="examples/cats/postcards/04-Keys-asleep.jpg" width="18%" alt="Keys asleep"> <img src="examples/cats/postcards/05-Silver-gaze.jpg" width="18%" alt="Silver gaze">

## 用自己的智能体写一封信

把这段话发给你平时使用的智能体。

> 请从 https://github.com/erduo1998-cell/agent-scenes/tree/main/xmas-letters 安装 Xmas Letters，帮我做一封我自己的圣诞信。请先问我写给谁、怎么署名、想说什么，以及想放哪些照片。做好后先让我预览，我确认后再给我可以在微信转发的链接。

项目采用 Agent Skills 格式。用下面的命令可从菜单选择 Cursor、Claude Code、Gemini CLI、GitHub Copilot、OpenCode、Codex 等工具；加 `-g` 可安装到自己的全局环境。[查看兼容智能体列表](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)

```sh
npx skills add erduo1998-cell/agent-scenes --skill xmas-letters
```

也可以将 Skill ZIP 导入支持该格式的智能体。有文件和终端能力的智能体可直接读取仓库里的 `SKILL.md` 并运行 Python 3 脚本。只用浏览器也可以[打开空白写信台](https://erduo1998-cell.github.io/xmas-letters/write.html)，填自己的文字和照片并导出。

## 从照片到微信的四步

1. **准备信和照片。** 给出收信人、署名、正文和至多六张照片。要延续样片的纸感，先按[明信片设计说明](references/design.md)做好 2:3 竖版拼贴。
2. **生成贺信。** 打开[空白母版](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-blank.html)，填写自己的资料并导出，或让智能体填写配置。可选简中、繁中、英文、日文和韩文。信的正文由寄信人用所选语言填写。
3. **打开验收。** 轻点翻页，听八音盒，跟星登顶。拖动绕树、点礼盒查看照片和短片。配色、镜头和声音默认沿用母版。
4. **交付微信链接。** 选择「发一个长期链接」，下载发布文件 `index.html`，用寄信人自己的 [here.now 免费账号](https://here.now/dashboard) 登录并上传。免费账号含 10 GB 总存储，名下站点可设为无到期时间。复制作品网址，用手机流量在微信打开并转发复查。收到链接的人可以查看信和照片。 [微信交付说明](references/wechat-delivery.md)

## 自己动手制作

把[空白配置](assets/example.json)另存为 `my-letter.json`，填写自己的 `recipient`、`sender`、`body`、`photos` 和 `locale`。照片路径相对于配置文件。可选语言为 `zh-CN`、`zh-TW`、`en`、`ja`、`ko`。有短片可参考[媒体配置](examples/letter.json)中的 `gifts[].media`。

```sh
python3 scripts/make_letter.py --config my-letter.json --out my-letter.html
```

修改母版后运行 `npm ci`、`npm run build`，再运行 `python3 -m unittest discover -s tests`。日常做信可直接使用发布包。[完整制作流程](SKILL.md)

制作人 **耳朵**。欢迎个人学习、改作和非商业分享，分发须保留署名及许可。商业使用须取得书面授权。第三方组件各自适用原许可证。[项目许可](LICENSE) · [第三方署名](THIRD_PARTY_NOTICES.md) · [作者 GitHub](https://github.com/erduo1998-cell)
