"""Generate the public directory without executing uploaded HTML."""
from html import escape
from pathlib import Path
from shutil import copyfile
from urllib.parse import quote


def publish(root, dest):
    pages = root / "pages"
    if pages.is_symlink() or dest.exists():
        raise ValueError("Use a real pages directory and a fresh output directory")
    dest.mkdir()
    items = []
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
        url = "./pages/" + quote(rel.as_posix())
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


if __name__ == "__main__":
    project = Path(__file__).resolve().parents[1]
    publish(project, project / "_site")
