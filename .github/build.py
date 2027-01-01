"""Generate the public directory without executing uploaded HTML."""
from html import escape
from pathlib import Path
from shutil import copyfile
from urllib.parse import quote
from html.parser import HTMLParser
import json


class InsertPoint(HTMLParser):
    def __init__(self, data):
        super().__init__()
        self.source = data.decode("latin1")
        self.position = len(data)
        self.feed(self.source)

    def handle_endtag(self, tag):
        if tag in ("head", "body", "html") and self.position == len(self.source):
            line, col = self.getpos()
            self.position = sum(len(s)+1 for s in self.source.split("\n", line-1)[:-1]) + col


def publish(root, dest):
    pages = root / "pages"
    if pages.is_symlink() or dest.exists():
        raise ValueError("Use a real pages directory and a fresh output directory")
    dest.mkdir()
    for file in (root / ".github/records").iterdir():
        if file.is_file():
            copyfile(file, dest / file.name)
    items = []
    links = []
    for path in sorted(pages.rglob("*"), key=lambda p: p.as_posix().casefold()):
        rel = path.relative_to(pages)
        if path.is_symlink() or any(s.startswith(".") for s in rel.parts):
            continue
        if not path.is_file():
            continue
        output = dest / "pages" / rel
        output.parent.mkdir(parents=True, exist_ok=True)
        copyfile(path, output)
        if path.suffix.lower() not in (".html", ".htm"):
            continue
        # Instrument the deployment copy only. Preserve the original character encoding.
        data = output.read_bytes()
        tag = b'<script defer src="/ai-html/visits.js?v=2"></script>'
        try:
            pos = InsertPoint(data).position
        except (AssertionError, ValueError):
            pos = len(data)
        if not data.startswith((b'\xff\xfe', b'\xfe\xff')) and tag not in data:
            output.write_bytes(data[:pos] + tag + data[pos:])
        url = "./pages/" + quote(rel.as_posix())
        links.append(url[2:])
        label = escape(rel.as_posix())
        items.append(
            f'<li><a href="{url}" target="_blank" rel="noopener noreferrer">'
            f'<svg aria-hidden="true"><use href="#file"/></svg><span>{label}</span>'
            '<svg class="arrow" aria-hidden="true"><use href="#open"/></svg></a>'
            f'<button type="button" aria-label="复制 {label} 的链接">'
            '<svg aria-hidden="true"><use href="#copy"/></svg><span>复制链接</span></button></li>'
        )
    template = (root / ".github/catalog.html").read_text(encoding="utf-8")
    page = template.replace("<!--count-->", str(len(items))).replace("<!--files-->", "\n".join(items))
    (dest / "index.html").write_text(page, encoding="utf-8")
    (dest / "links.json").write_text(json.dumps(links), encoding="utf-8")


if __name__ == "__main__":
    project = Path(__file__).resolve().parents[1]
    publish(project, project / "_site")
