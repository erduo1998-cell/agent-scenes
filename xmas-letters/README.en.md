[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# Xmas Letters

The first work in Agent Scenes · Pop-up papercraft · [Browse by style](https://github.com/erduo1998-cell/agent-scenes/blob/main/README.en.md)

Open a paper envelope and follow the Star of Bethlehem through a folding winter village. A wind-up music box plays as six parcels appear on the tree. Each one holds a memory.

**[Open the cat letter](https://erduo1998-cell.github.io/xmas-letters/)** · [Write my own letter](https://erduo1998-cell.github.io/xmas-letters/write.html) · [Download the offline HTML](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-cats.html) · [Download the agent skill](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-skill.zip)

[![Xmas Letters](docs/media/preview.gif)](https://erduo1998-cell.github.io/xmas-letters/)

**A letter for Xiami.** Five torn-paper photographic postcards sit in the first five parcels, with a written message in the sixth. The [Seaside Post example](https://erduo1998-cell.github.io/xmas-letters/seaside.html) also includes a short film.

<img src="examples/cats/postcards/01-Velvet-duet.jpg" width="18%" alt="Velvet duet"> <img src="examples/cats/postcards/02-Desk-keeper.jpg" width="18%" alt="Desk keeper"> <img src="examples/cats/postcards/03-Little-uproar.jpg" width="18%" alt="Little uproar"> <img src="examples/cats/postcards/04-Keys-asleep.jpg" width="18%" alt="Keys asleep"> <img src="examples/cats/postcards/05-Silver-gaze.jpg" width="18%" alt="Silver gaze">

## Make your own letter with your agent

Paste this into the agent you use.

> Install Xmas Letters from https://github.com/erduo1998-cell/agent-scenes/tree/main/xmas-letters and help me make my own Christmas letter. Ask who it is for, how I want to sign it, what I want to say, and which photos to include. Let me preview it first. Once I approve, give me a link I can forward in WeChat.

The project uses the Agent Skills format. Run the command below and select your tool, including Cursor, Claude Code, Gemini CLI, GitHub Copilot, OpenCode or Codex. Add `-g` for a global install. [Browse supported agents](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)

```sh
npx skills add erduo1998-cell/agent-scenes --skill xmas-letters
```

You can also import the skill ZIP into a compatible agent. An agent with file and terminal access can follow `SKILL.md` and run the Python 3 generator directly. Or [open the blank editor](https://erduo1998-cell.github.io/xmas-letters/write.html) and add your own words and photos in the browser.

## Four steps from photos to a shareable letter

1. **Prepare.** Supply the recipient, signature, letter and up to six photos. Follow the [postcard design notes](references/design.md) for the sample’s 2:3 torn-paper portraits.
2. **Make.** Open the [blank template](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-blank.html), fill in your own details and export. Your agent can also fill in a JSON file. Select Simplified Chinese, Traditional Chinese, English, Japanese or Korean and write the letter in the recipient’s language.
3. **Review.** Tap to turn the pages, listen to the music box, follow the star, orbit the tree and open the parcels. The palette, camera and sound are built in.
4. **Share a lasting link.** Choose “Share a lasting link” and download `index.html`. Sign in to [your own free here.now account](https://here.now/dashboard) and upload it as a site with no expiry. The free account includes 10 GB total storage. Open the public site URL in WeChat on mobile data and forward it to test. Anyone with the link can see the letter and photos. [WeChat delivery guide](references/wechat-delivery.md)

## Make a letter from the command line

Save the [blank config](assets/example.json) as `my-letter.json`. Fill in your own `recipient`, `sender`, `body`, `photos` and `locale`. Photo paths are relative to the JSON file. Supported locales are `zh-CN`, `zh-TW`, `en`, `ja` and `ko`. For clips, see `gifts[].media` in the [media example](examples/letter.json).

```sh
python3 scripts/make_letter.py --config my-letter.json --out my-letter.html
```

To rebuild the template, run `npm ci`, `npm run build` and `python3 -m unittest discover -s tests`. [Skill workflow](SKILL.md)

Created by **Erduo**. Personal study, modification and noncommercial sharing are permitted with attribution and the license. Commercial use requires written permission. Third-party components retain their own licenses. [License](LICENSE) · [Credits](THIRD_PARTY_NOTICES.md) · [Author](https://github.com/erduo1998-cell)
