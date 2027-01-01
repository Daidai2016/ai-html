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

每次提交到 main 后，GitHub Actions 会复制 pages/ 内的非隐藏文件，生成目录并在 HTML 部署副本中加入浏览记录脚本。原始文件保持不变。根目录文件不会自动收录。

## 浏览记录

[管理浏览记录](https://daidai2016.github.io/ai-html/records.html) · [记录设置](https://daidai2016.github.io/ai-html/records.html#settings)

在常用浏览器中点击「开启本机历史」后，网页集首页和各静态页面会保存标题、路径和访问时间。记录最多 2,000 条，只存于该浏览器的站点存储中，可删除、暂停、清空或按筛选结果导出。请只在可信浏览器和可信网页上开启。清理站点数据会一并清除历史。

[全站统计](https://daidai2016.github.io/ai-html/records.html#stats) 使用独立的 Cloudflare Worker 和 D1 数据库。输入查看口令后可按时间、文件名筛选和导出，点击「刷新统计」获取最新数据。点击「退出统计」或离开页面后需重新验证。请勿将查看口令提交到仓库。

按北京时间每小时累加各页面访问次数，报表覆盖最近 90 天，读取时清理更早的汇总。包括重复浏览，不计算独立人数。可在记录设置中退出。脚本受浏览器隐私选项、页面内容安全策略和网络状况影响，不能补记上线前的访问。数据库不保存 IP、个人标题、查询参数或本机历史。网页访问统计仅供参考。

维护时请注意，GitHub Actions 只发布前端。Worker 源码在 `.github/metrics/worker.mjs`，由 Cloudflare 单独部署。D1 绑定名为 `DB`，加密变量 `ADMIN_SHA256` 存放高熵随机口令的 SHA-256 小写十六进制校验值。
