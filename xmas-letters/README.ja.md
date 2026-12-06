[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# 冬のクリスマスレター · Xmas Letters

Agent Scenes シリーズ第1作 · 立体ペーパークラフト · [作風から作品を選ぶ](https://github.com/erduo1998-cell/agent-scenes/blob/main/README.ja.md)

封筒をそっと開くと、ベツレヘムの星が折り紙の街を案内してくれます。手巻きオルゴールが鳴るツリーに、思い出を包んだ六つの箱が揺れています。

**[猫の手紙を開く](https://erduo1998-cell.github.io/xmas-letters/)** · [自分の手紙を書く](https://erduo1998-cell.github.io/xmas-letters/write.html) · [オフライン版 HTML](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-cats.html) · [エージェント用スキル](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-skill.zip)

[![冬のクリスマスレター · Xmas Letters](docs/media/preview.gif)](https://erduo1998-cell.github.io/xmas-letters/)

**シャーミーへの手紙**。最初の五つの箱には猫の写真を使ったちぎり絵風のポストカード、六つ目にはメッセージを入れました。[海辺の郵便局](https://erduo1998-cell.github.io/xmas-letters/seaside.html)では動画の例も見られます。

<img src="examples/cats/postcards/01-Velvet-duet.jpg" width="18%" alt="Velvet duet"> <img src="examples/cats/postcards/02-Desk-keeper.jpg" width="18%" alt="Desk keeper"> <img src="examples/cats/postcards/03-Little-uproar.jpg" width="18%" alt="Little uproar"> <img src="examples/cats/postcards/04-Keys-asleep.jpg" width="18%" alt="Keys asleep"> <img src="examples/cats/postcards/05-Silver-gaze.jpg" width="18%" alt="Silver gaze">

## いつものエージェントで自分の手紙を作る

普段使っているエージェントに次のように伝えてください。

> https://github.com/erduo1998-cell/agent-scenes/tree/main/xmas-letters から Xmas Letters をインストールして、私のクリスマスの手紙を作ってください。まず宛先、差出人の名前、伝えたいこと、入れたい写真を私に聞いてください。完成版を確認してから、WeChat で転送できるリンクをください。

Agent Skills 形式に対応しています。以下のコマンドで Cursor、Claude Code、Gemini CLI、GitHub Copilot、OpenCode、Codex などから利用先を選べます。全体にインストールする場合は `-g` を追加してください。[対応エージェント一覧](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)

```sh
npx skills add erduo1998-cell/agent-scenes --skill xmas-letters
```

対応するエージェントにスキルの ZIP を読み込ませることもできます。ファイルと端末を操作できるエージェントなら、`SKILL.md` を読んで Python 3 のスクリプトを実行できます。ブラウザーでは[白紙の編集画面](https://erduo1998-cell.github.io/xmas-letters/write.html)に自分の文章と写真を入れて書き出せます。

## 写真から配信までの四つの手順

1. **用意する。** 宛名、差出人、本文と写真を六枚まで用意します。[デザインノート](references/design.md)に縦横比 2:3 のポストカードの作り方があります。
2. **作る。** [ひな型](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-blank.html)に自分の文章と写真を入れて書き出すか、エージェントに JSON を渡します。表示言語は簡体字、繁体字、英語、日本語、韓国語から選べます。本文は相手の言語で書いてください。
3. **確認する。** タップでページをめくり、星がツリーに着くまでオルゴールを聴きます。ドラッグで視点を変え、箱の写真や動画を確認します。配色、カメラ、効果音は組み込み済みです。
4. **期限なしのリンクで贈る。** 「長く使えるリンクで贈る」から `index.html` を保存し、[差出人自身の無料 here.now アカウント](https://here.now/dashboard)でログインしてアップロードします。無料枠は合計 10 GB で、サイトを期限なしに設定できます。作品の URL をモバイル回線で WeChat から開き、転送後も確認してください。リンクを受け取った人は手紙と写真を見ることができます。 [WeChat 配信ガイド](references/wechat-delivery.md)

## コマンドラインで手紙を作る

[空の設定ファイル](assets/example.json)を `my-letter.json` として保存し、`recipient`、`sender`、`body`、`photos`、`locale` を記入します。写真は JSON からの相対パスで指定します。言語は `zh-CN`、`zh-TW`、`en`、`ja`、`ko`。動画は[設定例](examples/letter.json)の `gifts[].media` を参照してください。

```sh
python3 scripts/make_letter.py --config my-letter.json --out my-letter.html
```

ひな型を変更したら `npm ci`、`npm run build`、`python3 -m unittest discover -s tests` を実行します。[スキルの手順](SKILL.md)

作者 **Erduo**。個人学習、改変、非営利の再配布が可能です。配布時は作者表記とライセンスを保持してください。商用利用には書面での許可が必要です。第三者の素材には各ライセンスが適用されます。[ライセンス](LICENSE) · [クレジット](THIRD_PARTY_NOTICES.md) · [作者](https://github.com/erduo1998-cell)
