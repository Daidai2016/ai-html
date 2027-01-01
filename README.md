# HTML 网页集

[打开网页目录](https://daidai2016.github.io/ai-html/) · [上传文件](https://github.com/Daidai2016/ai-html/upload/main/pages) · [查看发布进度](https://github.com/Daidai2016/ai-html/actions/workflows/pages.yml)

1. 点击上方「上传文件」，把 HTML 拖入 `pages/`，点击 **Commit changes** 提交到 `main`。
2. 等待 **Publish HTML** 运行成功，刷新网页目录。点击文件名预览，点击「复制链接」即可分享。
3. 要更新内容，用原路径和文件名上传新版本，链接保持不变。移动、改名或删除会让原链接失效。

| 仓库路径 | 在线网址 |
| --- | --- |
| `pages/guide.html` | [使用指南](https://daidai2016.github.io/ai-html/pages/guide.html) |
| `pages/report.html`（举例） | `https://daidai2016.github.io/ai-html/pages/report.html` |
| `pages/demo/index.html`（举例） | `https://daidai2016.github.io/ai-html/pages/demo/index.html` |

单文件直接上传即可。含图片、CSS、JS 的项目请保留文件夹结构，使用相对路径，例如 `./images/logo.png`。多个同名 `index.html` 请分别放在不同文件夹中。中文名和空格可用，建议从目录复制编码后的网址。

**这是公开仓库，提交记录也公开。** 只上传可信且适合公开的网页与资源，切勿包含密钥、个人资料或内部数据。所有页面共享站点来源。这里只托管静态文件，不能运行服务端程序。

每次提交到 `main` 后，GitHub Actions 会原样复制 `pages/` 中的非隐藏文件，为所有 .html 和 .htm 生成目录并部署到 GitHub Pages。若文件未显示，请检查路径、大小写和发布进度。根目录的文件不会自动收录。
