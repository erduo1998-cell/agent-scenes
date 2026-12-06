[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# 겨울의 크리스마스 편지 · Xmas Letters

Agent Scenes 시리즈 첫 작품 · 입체 종이 공예 · [스타일로 작품 고르기](https://github.com/erduo1998-cell/agent-scenes/blob/main/README.ko.md)

봉투를 열면 베들레헴의 별이 종이 마을 위로 날아갑니다. 태엽 오르골이 울리는 트리에는 추억을 담은 선물 상자 여섯 개가 매달려 있습니다.

**[고양이 편지 열기](https://erduo1998-cell.github.io/xmas-letters/)** · [내 편지 쓰기](https://erduo1998-cell.github.io/xmas-letters/write.html) · [오프라인 HTML 받기](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-cats.html) · [에이전트 스킬 받기](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-skill.zip)

[![겨울의 크리스마스 편지 · Xmas Letters](docs/media/preview.gif)](https://erduo1998-cell.github.io/xmas-letters/)

**샤미에게 보내는 편지**. 앞의 다섯 상자에는 고양이 사진을 찢은 종이와 조합한 엽서가, 마지막 상자에는 글이 들어 있습니다. [바닷가 우체국 예제](https://erduo1998-cell.github.io/xmas-letters/seaside.html)에는 짧은 영상도 있습니다.

<img src="examples/cats/postcards/01-Velvet-duet.jpg" width="18%" alt="Velvet duet"> <img src="examples/cats/postcards/02-Desk-keeper.jpg" width="18%" alt="Desk keeper"> <img src="examples/cats/postcards/03-Little-uproar.jpg" width="18%" alt="Little uproar"> <img src="examples/cats/postcards/04-Keys-asleep.jpg" width="18%" alt="Keys asleep"> <img src="examples/cats/postcards/05-Silver-gaze.jpg" width="18%" alt="Silver gaze">

## 내 에이전트로 나만의 편지 만들기

평소에 쓰는 에이전트에 다음 문장을 보내세요.

> https://github.com/erduo1998-cell/agent-scenes/tree/main/xmas-letters 에서 Xmas Letters를 설치하고 내 크리스마스 편지를 만들어 줘. 받는 사람, 내 서명, 전하고 싶은 말, 넣고 싶은 사진부터 물어봐 줘. 완성본을 먼저 보여 주고, 내가 확인하면 위챗에서 전달할 수 있는 링크를 줘.

Agent Skills 형식을 사용합니다. 아래 명령을 실행해 Cursor, Claude Code, Gemini CLI, GitHub Copilot, OpenCode, Codex 등에서 사용하는 도구를 고르세요. 전역 설치는 `-g`를 추가하세요. [호환 에이전트 목록](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)

```sh
npx skills add erduo1998-cell/agent-scenes --skill xmas-letters
```

지원하는 에이전트에는 스킬 ZIP을 가져올 수도 있습니다. 파일과 터미널을 사용할 수 있는 에이전트라면 `SKILL.md`를 읽고 Python 3 스크립트를 실행할 수 있습니다. 브라우저에서 [빈 편집기](https://erduo1998-cell.github.io/xmas-letters/write.html)를 열어 직접 글과 사진을 넣고 내보낼 수도 있습니다.

## 사진 준비부터 위챗 전달까지

1. **준비.** 받는 사람, 보내는 사람, 본문, 사진을 최대 여섯 장 준비하세요. 세로 2:3 콜라주 엽서는 [디자인 안내](references/design.md)를 참고하세요.
2. **제작.** [빈 템플릿](https://github.com/erduo1998-cell/xmas-letters/releases/latest/download/xmas-letters-blank.html)에 내 글과 사진을 넣어 내보내거나 에이전트에 JSON 작성을 맡기세요. 화면 언어는 중국어 간체·번체, 영어, 일본어, 한국어를 지원합니다. 본문은 받는 사람의 언어로 작성하세요.
3. **확인.** 화면을 눌러 편지를 넘기고 오르골을 들으며 별을 따라가세요. 트리를 드래그해 돌려 보고 상자 속 사진과 영상을 확인하세요. 색상, 카메라, 효과음은 기본으로 제공됩니다.
4. **오래 보관할 링크로 보내기.** 「오래 보관할 링크로 보내기」에서 `index.html`을 내려받고 [보내는 사람의 here.now 무료 계정](https://here.now/dashboard)에 로그인해 올리세요. 무료 계정은 총 10 GB이며 사이트를 만료 기한 없이 게시할 수 있어요. 모바일 데이터로 위챗에서 작품 주소를 열고 다른 대화로 전달한 뒤 다시 확인하세요. 링크를 받은 사람은 편지와 사진을 볼 수 있어요. [위챗 전달 안내](references/wechat-delivery.md)

## 명령줄에서 편지 만들기

[빈 설정 파일](assets/example.json)을 `my-letter.json`으로 저장하고 `recipient`, `sender`, `body`, `photos`, `locale`을 직접 입력하세요. 사진 경로는 JSON 위치 기준입니다. 언어 코드는 `zh-CN`, `zh-TW`, `en`, `ja`, `ko`입니다. 영상은 [설정 예시](examples/letter.json)의 `gifts[].media`를 참고하세요.

```sh
python3 scripts/make_letter.py --config my-letter.json --out my-letter.html
```

템플릿을 수정한 뒤 `npm ci`, `npm run build`, `python3 -m unittest discover -s tests`를 실행하세요. [스킬 작업 순서](SKILL.md)

제작 **Erduo**. 개인 학습, 수정, 비상업적 공유가 가능합니다. 배포 시 저작자 표시와 라이선스를 유지하세요. 상업적 사용에는 서면 허가가 필요합니다. 외부 구성 요소에는 각 라이선스가 적용됩니다. [라이선스](LICENSE) · [출처](THIRD_PARTY_NOTICES.md) · [제작자](https://github.com/erduo1998-cell)
