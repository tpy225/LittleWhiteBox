---
name: "lwb-dual-push"
description: "小白X(LittleWhiteBox)二改项目专用：改动完成后 node --check 校验、提交并推送 main 分支。当用户在本工作区说「推送」「执行推送」或完成改码要求发布时调用。"
---

# 小白X 推送流程

LittleWhiteBox 二改项目（fork: tpy225/LittleWhiteBox）专用流程。
当前为单一主线：日常改动直接提交并推送 `main`（对外分享/ST 安装默认分支）。
（历史遗留的 migrate316 双分支流程已于 2026-10 废弃，该分支本地与远端均已删除，勿再引用。）

## 前置

- 已通过 SSH 认证（remote = `git@github.com:tpy225/LittleWhiteBox.git`），无需密码。
- 只处理 .js/.html/.md/.json 等代码改动；备份文件夹（LittleWhiteBox3.1.6最新、LittleWhiteBox_掉格式bug 等）已 gitignore，不要提交。
- 推送前先 `git branch --show-current` 确认所在分支；当前工作区默认就在 main 上，直接提交即可。

## 步骤

1. 改完 JS 先语法校验（VS Code 的 TS 诊断是 jsconfig 噪音，一律忽略，以 node --check 为准）：
   ```bash
   node --check <改动的.js文件>
   ```
2. 在 main 提交并推送：
   ```bash
   git add <具体文件>
   git commit -m "<type>(<scope>): <摘要>"
   git push origin main
   ```
3. 若改动发生在非 main 分支（如 dev 或临时修复分支），推送该分支后同步 main（普通 merge，禁止 force push）：
   ```bash
   git checkout main
   git pull origin main --no-edit
   git merge <分支名> --no-edit
   git push origin main
   ```

## 异常处理

- main 拒绝推送（fetch first）：说明用户在 GitHub 网页改了 README 等。先 `git checkout main && git pull`，重新提交/合并后再推，保留网页改动。
- force push / 重建分支类操作会被安全策略拦截：必须向用户说明风险并取得明确逐字确认，不要尝试绕行。
- commit 信息用 conventional commits 前缀（feat/fix/refactor/docs/chore），摘要写短、用中文。
- 用户不操作 Git，推送完成后告知 commit 短号及验证方式；所有修改必须推送后用户才能在 ST 实测。
- 工作区存在大量 iCloud「 xxx 2.js」冲突副本属常态，untracked 不影响推送；批量清理曾被安全策略拦截，除非用户明确要求，不要主动删。
