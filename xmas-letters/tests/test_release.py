import base64
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT
sys.path.insert(0, str(SKILL / "scripts"))
from make_letter import LANGUAGES, inject, make_payload


def embedded_card(html):
    match = re.search(r'<script id="card-data" type="application/json">(.*?)</script>', html, re.S)
    return json.loads(match[1])


class LetterTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.template = (SKILL / "assets/letter.html").read_text(encoding="utf-8")

    def test_five_languages_and_safe_text(self):
        self.assertEqual(set(LANGUAGES), {"zh-CN", "zh-TW", "en", "ja", "ko"})
        for locale, labels in LANGUAGES.items():
            with self.subTest(locale=locale):
                self.assertEqual(set(labels), set(LANGUAGES["en"]))
                data = {"recipient": "A & B", "sender": "Sam", "body": "Hi </script> & 雪",
                        "locale": locale, "photos": [None]}
                html = inject(self.template, make_payload(data, ROOT))
                self.assertIn(f'<html lang="{locale}">', html)
                self.assertIn(labels["dear"].format(name="A &amp; B"), html)
                card = embedded_card(html)
                self.assertEqual(card["body"], data["body"])
                self.assertEqual(card["gifts"][5]["title"], labels["gift"].format(n=6))

    def test_legacy_config_and_empty_starter(self):
        card = make_payload({"recipient":"R", "sender":"S", "body":"B"}, ROOT)
        self.assertEqual(card["locale"], "zh-CN")
        self.assertEqual(len(card["gifts"]), 6)
        self.assertFalse(any(g["media"] for g in embedded_card(self.template)["gifts"]))
        self.assertNotIn('id="paper-media-', self.template)

    def test_new_letters_start_with_the_senders_own_content(self):
        starter = json.loads((SKILL / "assets/example.json").read_text(encoding="utf-8"))
        card = embedded_card(self.template)
        for field in ("recipient", "sender", "body"):
            self.assertEqual(starter[field], "")
            self.assertEqual(card[field], "")
        self.assertEqual(starter["photos"], [])
        self.assertEqual((ROOT / "docs/write.html").read_bytes(), (SKILL / "assets/letter.html").read_bytes())
        with self.assertRaises(ValueError):
            make_payload(starter, ROOT)

    def test_featured_letter_contains_only_the_five_designed_postcards(self):
        html = (ROOT / "docs/index.html").read_text(encoding="utf-8")
        config = json.loads((ROOT / "examples/cats/letter.json").read_text(encoding="utf-8"))
        card = embedded_card(html)
        self.assertEqual(card["body"], config["body"])
        self.assertEqual(card["recipient"], config["recipient"])
        self.assertEqual(len(card["gifts"]), 6)
        for i in range(5):
            media = card["gifts"][i]["media"]
            self.assertEqual(len(media), 1)
            pattern = rf'<img id="{media[0]["element"]}"[^>]*src="data:image/jpeg;base64,([^"]+)"'
            reference = ROOT / "examples/cats" / config["gifts"][i]["media"][0]["path"]
            self.assertEqual(base64.b64decode(re.search(pattern, html)[1]), reference.read_bytes())
        self.assertFalse(card["gifts"][5]["media"])
        self.assertEqual(html.count('<img id="paper-media-'), 5)

    def test_seaside_video_and_third_party_notices(self):
        seaside = (ROOT / "docs/seaside.html").read_text(encoding="utf-8")
        self.assertIn('<video id="paper-media-', seaside)
        self.assertIn("Xmas Letters Noncommercial License", seaside)
        for notice in (ROOT / "licenses").glob("*.txt"):
            self.assertIn(notice.read_text(encoding="utf-8"), self.template)
            self.assertEqual(notice.read_bytes(), (SKILL / "references/licenses" / notice.name).read_bytes())
