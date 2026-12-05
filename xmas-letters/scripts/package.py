#!/usr/bin/env python3
"""Export the public source and self-contained Skill to local ZIPs."""
import argparse
import os
from pathlib import Path
import tempfile
import zipfile

ROOT=Path(__file__).resolve().parents[1]
SKILL_FILES = ('SKILL.md', 'agents', 'assets', 'references', 'LICENSE', 'LICENSE.txt',
              'THIRD_PARTY_NOTICES.md', 'licenses')
RUNTIME_SCRIPTS = ('make_letter.py', 'make_web_letter.py', 'phone_preview.py', 'site_letter.py')

def files(entries):
    for entry in entries:
        for path in sorted(entry.rglob('*')) if entry.is_dir() else [entry]:
            if path.is_file() and not path.is_symlink() and not any(p in {'.git','.DS_Store','__pycache__','node_modules'} for p in path.relative_to(ROOT).parts) and path.suffix!='.pyc':
                yield path

def pack(out, base, entries):
    with tempfile.NamedTemporaryFile(dir=out.parent,delete=False) as tmp:
        temp=Path(tmp.name)
    try:
        with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED,compresslevel=7) as z:
            for path in files(entries):
                z.write(path,Path('xmas-letters')/path.relative_to(base))
        with zipfile.ZipFile(temp) as z:
            if z.testzip(): raise ValueError('ZIP 校验失败')
        os.replace(temp,out)
        print(out)
    finally:
        temp.unlink(missing_ok=True)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out',type=Path,required=True)
    out=ap.parse_args().out.resolve()
    if out.is_relative_to(ROOT):ap.error('请把导出目录放在源码目录之外')
    out.mkdir(parents=True,exist_ok=True)
    runtime = [ROOT / entry for entry in SKILL_FILES]
    runtime.extend(ROOT / 'scripts' / name for name in RUNTIME_SCRIPTS)
    pack(out/'xmas-letters-skill.zip', ROOT, runtime)
    pack(out/'xmas-letters-source.zip',ROOT,[ROOT/f for f in ('src','scripts','licenses','SKILL.md','assets','references','agents','LICENSE.txt','examples','docs','tests','.github/workflows','.gitattributes','.gitignore','LICENSE','THIRD_PARTY_NOTICES.md','package.json','package-lock.json')]+sorted(ROOT.glob('README*.md')))

