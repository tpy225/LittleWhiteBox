# PR 分支合并与推送手札

日期：2026-11-05 · 分支：pr-8-preset-vibe-jpeg、pr-merged-draw-fixes · 状态：改动全部完成，**待手动 push**

## 背景

上游已合入 PR #123（PR#123 原 pr-7-continuity，commit `ad49a3e4` 已在 upstream/main）。

main 停在 v3.1.8 二改积累，没跟上上游 v3.2.x 迭代。PR 分支（pr-7~14）以 upstream/main v3.2.4 为 base，已各自完成：

- pr-7：continuity 重写 + manual 拦截 → **已合入 upstream/main**，分支废弃
- pr-8：预设网格卡 / TT 弹层修复 / vibe 进图库名 / MVU 防环移植 → **PR 审核中，需 update**
- pr-9：slash commands / NSFW 取景规则 → **已完成**
- pr-12：图片 TAG 排除思维链/状态栏 → **已完成**
- pr-14：MVU 防环闸 + 放大画廊完整提示词 → **已完成**

按用户要求，pr-9 / pr-12 / pr-14 合并成一个大 PR，不再各自独立。

## 推送前先做：配置 SSH key

本机无 GitHub SSH key（`git push` 报 Permission denied）。回家后先：

```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
pbcopy < ~/.ssh/id_ed25519.pub
# 粘贴到 GitHub → Settings → SSH and GPG keys → New SSH key
ssh -T git@github.com  # 验证
```

## 一、pr-8 update（1 commit）

**本地 worktree**：`/private/tmp/lwb-pr8`（分支 `pr-8-preset-vibe-jpeg`）
**额外 commit**：`210e351b fix(draw): 移植 MVU 重渲染防环到上游合并后的 draw-common`
**状态**：工作区干净、语法 OK

```bash
cd /private/tmp/lwb-pr8
git status                  # 确认 clean
git rev-list --left-right --count origin/pr-8-preset-vibe-jpeg...HEAD  # 应显示 "0 1"
git push origin pr-8-preset-vibe-jpeg
```

推完后远端与本地同步，原 PR #124 自动更新（commit message 里有 pr-8-preset-vibe-jpeg 标记）。

## 二、合并大 PR（pr-9 + pr-12 + pr-14，1 commit）

**本地 worktree**：`/tmp/lwb-merged`（分支 `pr-merged-draw-fixes`）
**commit**：`7f7a981b feat(draw): merge slash commands, NSFW framing, TAG filter, MVU loop guard, and full-prompt gallery`
**base**：`upstream/main c1e98f25`
**状态**：12 个源码文件语法检查全部 OK，dist 取最末版本

```bash
cd /tmp/lwb-merged
git log --oneline -1        # 确认 7f7a981b
git push -u origin pr-merged-draw-fixes
```

推完去 GitHub 从 upstream/main → pr-merged-draw-fixes 开新 PR。

### 合并内容清单

| 来源 | 功能 | 涉及源码 |
|------|------|---------|
| pr-9 | `/xiaobaix` `/助手` slash commands | `plugin-entry.js` |
| pr-9 | NSFW 取景规则（互动与接触部位同框） | `modules/draw/shared/prompts/scene-rules.md` |
| pr-9 | rolldown `__st__` 引用重写（构建兼容） | `vite.plugin.config.mjs`、`scripts/build-pr-skip-checks.mjs`（新增） |
| pr-12 | 图片 TAG 排除思维链/状态栏/隐藏推理块 | `chat-message-image-markup.js`（核心逻辑）、`chat-image-placement.js`、`chat-image-session.js`、`chat-image-tag-migration.js`、`chat-message-images.js`（5 处调用点） |
| pr-12 | markup 测试套件 | `modules/draw/shared/tests/chat-message-image-markup.test.js`（新增） |
| pr-14 | 整楼重建补发通知防 MVU 死循环 | `draw-common.js`（`rebuildNotifyState` 加 3 次/10s 预算 + 2s 冷却） |
| pr-14 | 放大画廊完整提示词弹窗 | `novel-draw-page.js`、`novel-draw.html` |
| pr-14 | IndexedDB metadata 扩展（tags/positive/character/negative/vibeNames 进覆盖索引） | `gallery-metadata.js` |

### 合并方式

4 个原始 commit 用 `git cherry-pick -n` 逐个应用，冲突（dist 重命名冲突、assistant-file-manifest.json 版本号冲突）一律 `git checkout --theirs` 取 incoming（各 PR 的 dist 是独立 rebuild 的，内容不叠加）。最终 squash 成 1 个 commit。

## 验证

- pr-8 额外 commit：`210e351b` 只是 draw-common.js 里 MVU 防环闸代码的移植（从 main 版本抄到上游 v3.2.x 重写后的 draw-common.js），无 dist 改动
- 合并 branch 12 个源码文件已用 JXA + `new Function()` 剥离 import/export 后语法检查全部 OK
- 所有 dist 文件来自各 PR 自行 rebuild，取最末版本（9baab208）

## 可选后续

1. **废弃旧 PR 分支**：pr-9、pr-12、pr-14 已合入合并 branch，可以删除（`git branch -d pr-9 pr-12 pr-14`）
2. **main 清理**：main 上的 vibe/jpeg/画廊改动（约 50+ commit）未同步到上游 v3.2.x，版本差一代，文件结构已重构，**不建议再移植**。PR 线覆盖后，main 留作 3.1.x 历史即可
3. **pr-pack-1~4**：零散分支，大部分内容已被上述 PR 吸收，可废弃
4. **upstream server-plugin**：PR #123 提到的 `draw-run-manager.js`  continuityChars 改动需在上游服务器侧手动更新（合并 branch 不包含）

## 关键路径

```
/workspace (main, v3.1.8 二改)
  ├── /private/tmp/lwb-pr8      → pr-8-preset-vibe-jpeg → push
  ├── /tmp/lwb-merged           → pr-merged-draw-fixes  → push + 开新 PR
  ├── /tmp/lwb-pr9              → 完成，已合入合并 branch → 可删
  ├── /tmp/lwb-pr12             → 完成，已合入合并 branch → 可删
  └── /private/tmp/lwb-pr14     → 完成，已合入合并 branch → 可删
```
