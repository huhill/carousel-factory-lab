"""배포 전에 실행: 모든 JS/CSS 주소에 ?v=<버전>을 붙여 브라우저 캐시를 무효화합니다.

GitHub Pages는 파일을 10분간 캐시합니다. 버전이 없으면 배포 직후 새 파일과
예전 파일이 섞여 로드되어 페이지가 깨질 수 있습니다.

사용법 (저장소 루트에서):
    python tools/bump_version.py
"""
import pathlib
import re
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
VERSION = time.strftime("%Y%m%d%H%M%S")

# JS 안의 상대 경로 import:  from './x.js'  /  from '../x.js'  /  import('./x.js')
JS_IMPORT = re.compile(r"""((?:from|import)\s*\(?\s*['"])(\.{1,2}/[^'"?]+\.js)(\?v=[^'"]*)?(['"])""")
# index.html 의 로컬 js/css
HTML_ASSET = re.compile(r"""((?:src|href)=")((?:js|css)/[^"?]+\.(?:js|css))(\?v=[^"]*)?(")""")


def bump(path: pathlib.Path, pattern: re.Pattern) -> int:
    text = path.read_text(encoding="utf-8")
    new, count = pattern.subn(lambda m: f"{m.group(1)}{m.group(2)}?v={VERSION}{m.group(4)}", text)
    if new != text:
        path.write_text(new, encoding="utf-8", newline="")
    return count




def modules(entry: pathlib.Path) -> list[str]:
    """app.js가 불러오는 모든 파일 (가까운 순서)"""
    found, queue = [entry], [entry]
    while queue:
        here = queue.pop(0)
        for m in JS_IMPORT.finditer(here.read_text(encoding="utf-8")):
            path = (here.parent / m.group(2)).resolve()
            if path not in found:
                found.append(path)
                queue.append(path)
    return [p.relative_to(ROOT).as_posix() for p in found[1:]]


def write_preloads(index: pathlib.Path) -> int:
    """index.html에 파일 목록을 적어 브라우저가 줄줄이 찾지 않고 한꺼번에 받게 함"""
    text = index.read_text(encoding="utf-8")
    names = modules(ROOT / "js" / "app.js")
    lines = "\n".join(f'  <link rel="modulepreload" href="{n}">' for n in names)
    block = f"<!-- preload:시작 (tools/bump_version.py가 채움) -->\n{lines}\n  <!-- preload:끝 -->"
    new, count = re.subn(r"<!-- preload:시작.*?<!-- preload:끝 -->", lambda _: block, text, flags=re.S)
    if count != 1:
        raise SystemExit("index.html에서 preload 자리를 찾지 못했습니다")
    index.write_text(new, encoding="utf-8", newline="")
    return len(names)


preloads = write_preloads(ROOT / "index.html")
total = bump(ROOT / "index.html", HTML_ASSET)
for js in sorted((ROOT / "js").rglob("*.js")):
    total += bump(js, JS_IMPORT)
print(f"version {VERSION}: {total} references updated, {preloads} preloads")
