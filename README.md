# 忌魔游戏网（JIMO GAME）

宝可梦 GBA 经典游戏分享站 —— 静态首页，托管于 GitHub + Cloudflare Pages。

## 目录结构

```
.
├── site/                    # 网站静态文件（Cloudflare Pages 发布目录）
│   ├── index.html           # 首页
│   └── 404.html             # 404 页面
├── .github/workflows/
│   └── deploy.yml           # 推送到 main 后自动部署到 Cloudflare Pages
└── README.md
```

## 访问地址

- Cloudflare Pages：https://jimo-game.pages.dev

## 修改网站内容

1. 直接编辑 `site/index.html`（或在本地替换为新版本）。
2. 提交并推送到 `main` 分支。
3. GitHub Actions 会自动运行 `wrangler pages deploy site` 发布到 Cloudflare Pages；也可以在 Cloudflare 控制台或手动执行 `npx wrangler pages deploy site --project-name=jimo-game` 发布。

## GitHub Actions 所需的 Secrets

在仓库 `Settings → Secrets and variables → Actions` 中配置：

| Secret 名称 | 说明 |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API 令牌，权限：Account → Cloudflare Pages: Edit |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare 账户 ID |

## 备注

- 当前首页中的网盘下载链接与提取码为演示占位数据（`DL_LINKS` 中 `url: '#'`），需要替换为真实链接。
- 页脚的 ICP 备案号为占位内容，正式上线前请替换为真实备案信息或删除。
