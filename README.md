# Steam Balance Value Analyzer

一个面向新手的 Steam 余额与饰品性价比分析网站 MVP。

第一版目标是帮助用户估算两个方向：

- Steam 余额转成人民币时，大概会损耗多少。
- 人民币通过第三方平台购买饰品并卖到 Steam 后，大概能放大成多少 Steam 余额。

## 当前版本

这是第一版 MVP，使用模拟数据，不接入真实平台接口。

请把结果理解为估算工具，不是交易建议。

## 功能

- Steam 余额回收计算器
- 人民币放大 Steam 余额计算器
- 饰品性价比榜单
- 饰品详情分析
- 数据说明和风险提示

## 本地运行

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

然后按照终端提示打开本地网址。

## 自动同步上线（推荐）

如果你希望以后每次改完代码都能自动更新线上网页，推荐使用 GitHub + Netlify 自动部署。

### 一次性配置（只做一次）

1. 把项目上传到 GitHub 仓库。
2. 在 Netlify 中选择 "Add new site" -> "Import an existing project"。
3. 连接你的 GitHub 仓库并选择本项目。
4. 构建配置保持为：
   - Build command: `npm run build`
   - Publish directory: `dist`
5. 点击部署。

> 项目里已经提供 `netlify.toml`，Netlify 会自动读取这些配置。

### 之后每次更新（固定 3 步）

1. 本地修改代码。
2. 提交并推送到 GitHub。
3. 等待 Netlify 自动构建完成，线上页面就会同步更新。

常用命令：

```bash
git add .
git commit -m "更新页面内容"
git push
```

## 重要说明

第一版数据是示例数据。真实市场价格、手续费、汇率、成交速度和平台规则都会变化，实际结果可能不同。
