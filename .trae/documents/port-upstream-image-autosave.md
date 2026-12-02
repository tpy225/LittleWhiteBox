# 移植上游「自动保存新生成的图片」功能到二改 main

## Context

上游最新版（upstream/main，commit `60ec471a` 起）有「自动保存新生成的图片」：图片送达图库/楼层后自动存进酒馆（效果同手动点「保存」），默认关闭，需在设置面板开启。二改 main 目前没有此功能（`autoSaveDeliveredImage` 零引用）。用户要求把该功能移植进二改 main。

二改 main 已具备全部底层依赖（无需引入上游的 image-save-core.js / server-plugin 链）：
- [gallery-cache.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/shared/gallery-cache.js)：`getPreview`(676 附近有 `getSlotSelection`)、`savePreviewImage`(含 `getBase64ImagePayload` mime 嗅探 jpg/webp/png)、`saveImageToServer`
- [draw-common.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/shared/draw-common.js)：`syncDrawSavedFromPreview`(550-560)、`renderPreviewsForMessage`(915)
- [draw-settings.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/shared/draw-settings.js)：`getSharedDrawSettings` / `updateSharedDrawSettingsPersistent`

与二改「生成后存成 JPEG」的兼容性已确认：JPEG 转换发生在 `storePreview` 入库时（gallery-cache.js:856 附近），自动保存在入库**之后**读缓存 → 开 JPEG 时自动保存自然存 `.jpg`，无缝。

上游参考源码（用 `git show upstream/main:<path>` 读）：
- `modules/draw/shared/image-autosave.js`（核心，本计划的主要移植对象）
- `modules/draw/shared/draw-settings.js:36-38,128-129`（设置字段与 normalize）
- `modules/draw/shared/tests/image-autosave.test.js`（测试）
- 三家接线：`novel-draw.js:3163`、`sd-draw.js:3788`、`comfy-draw.js:4258`、`image-job-recovery-runtime.js:125-126`

## 改动清单

### 1. 新建 `modules/draw/shared/image-autosave.js`（精简移植）

基于上游同路径文件，两处适配：
- **去掉 `image-save-core.js` 依赖**（二改不引入按日期保存/打开文件夹/server-plugin）：`IMAGE_SAVE_COPY.autoSaveFailed` 文案改为本地常量 `自动保存图片失败，图片仍在图库里，可手动保存`
- **toast 机制改用二改款**：上游 `globalThis.toastr?.warning` 在 TT 上会被静默吞掉，改用 main 现有自定义 toast 事件（照抄 [gallery-cache.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/shared/gallery-cache.js) 870 行附近的 `detail: { message, type: 'warning' }` 派发写法），限频 30s 逻辑保留

保留的核心逻辑（照上游）：
- `autoSaveDeliveredImage({ imgId, slotId, filePrefix, generatedAt = Date.now(), chatTarget = () => null })`：`autoSaveImages !== true || generatedAt < autoSaveImagesSince` 直接跳过；读 `getPreview`，已有 `savedUrl` 不重复保存；成功后 `syncChatSavedEntry` 楼层回写（`syncDrawSavedFromPreview` + `renderPreviewsForMessage`）；全程 try-catch 不抛出、不影响出图
- `imageFilePrefix` 导出：novelai→novel、sd-webui/sdwebui→sd、comfyui→comfy、默认 draw

### 2. `modules/draw/shared/draw-settings.js` 加设置字段

照上游 draw-settings.js:36-38,128-129：
- `DEFAULT_SHARED_DRAW_SETTINGS` 加 `autoSaveImages: false`、`autoSaveImagesSince: 0`
- `normalizeSharedDrawSettings` 加对应两行（`source.autoSaveImages === true`；since 用 `Number.isFinite` 判断取整 ≥0）

### 3. 四处送达点接线（fire-and-forget，不阻塞出图）

main 无上游的 `observeBackgroundTask`，用本地小包装（或直接 `.catch(console.warn)` 的不 await 调用）：

- [novel-draw.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/novelai/novel-draw.js) 批量 `onItemReady` 内 `setSlotSelection` 之后（上游锚点 `await setSlotSelection(item.slotId, imgId)`，main 约 3143-3163）
- [sd-draw.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/sd-webui/sd-draw.js) 同款锚点（约 3578-3595）
- [comfy-draw.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/comfyui/comfy-draw.js) 同款锚点（约 3914-3931）
- [image-job-recovery-runtime.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/shared/image-job-recovery-runtime.js) `deliver()`：gallery-only 分支在 `storePreview` 后、slot 分支在 `committed === true` 后各调一次，参数带 `generatedAt: record.createdAt`（照上游 125-126 行；committed false 说明图已删，不保存）。该文件顶部补 import

### 4. 三家设置 UI 开关

文案统一：标签「自动保存新生成的图片」，提示「新生成的图片自动保存到酒馆」。

- **NAI（iframe 架构，照 SAVE_JPEG 现有链路）**：
  - [novel-draw.html](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/novelai/novel-draw.html)：`nd_save_as_jpeg` 区块旁加 `nd_auto_save_images` checkbox；change 监听处（5926 附近）加 `postToParent({ type: 'SAVE_AUTO_SAVE_IMAGES', autoSaveImages: checked })`（保留 `suppressChangeEvents` 判断，防 TT 无限循环）；INIT_DATA 回填处（3909 附近）加 `$('nd_auto_save_images').checked = state.autoSaveImages === true`
  - [novel-draw.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/novelai/novel-draw.js)：INIT_DATA 组装处（3596 附近）加 `autoSaveImages` 字段；消息处理加 `case 'SAVE_AUTO_SAVE_IMAGES'`（照 `SAVE_JPEG` 3986 款：`updateSharedDrawSettingsPersistent` 写 `autoSaveImages` + `autoSaveImagesSince`（开启时 `Date.now()`、关闭时 0），postStatus + sendInitData）
- **SD（同页架构）**：[sd-draw.html](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/sd-webui/sd-draw.html) 画廊设置区 `#sd-gallery-save-as-jpeg` 旁加 `#sd-gallery-auto-save`；[sd-draw.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/sd-webui/sd-draw.js) 955 行 change 监听旁加同款（`updateSharedDrawSettingsPersistent` + `sd-gallery-status` 文本反馈）；初始化回填处（1557 `jpegCheckbox` 附近）加 checkbox 回填
- **Comfy（同页架构）**：[comfy-draw.html](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/comfyui/comfy-draw.html) `comfy-gallery-save-as-jpeg` 旁加 `comfy-gallery-auto-save`；[comfy-draw.js](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/modules/draw/providers/comfyui/comfy-draw.js) 1395/2477 附近同款处理

### 5. 测试

移植上游 `modules/draw/shared/tests/image-autosave.test.js`（用 `git show upstream/main:...` 取源），适配点：mock 的模块路径与二改一致、去掉 image-save-core 相关用例。若依赖差距大导致改造过重，改为最小用例：开关关闭不保存、开启后送达保存成功、`autoSaveImagesSince` 之前的图不保存、已存 `savedUrl` 不重复保存、保存失败不抛出。

### 6. 更新日志

[更新日志.md](file:///Users/lilytang/Library/Mobile Documents/com~apple~CloudDocs/LittleWhiteBox/LittleWhiteBox_3.1.4二改/更新日志.md) 顶部加一条（按现有格式）。

## 不做的事（明确排除）

- 不移植「按日期保存」（saveImagesByFolder）、「打开文件夹」、littlewhitebox-server 插件链、image-save-core.js
- 不动二改的 JPEG 转换与后台任务逻辑；自动保存读缓存，格式跟随缓存（JPEG 开启时存 .jpg，转换失败时存 .png）

## 验证

1. `node --check` 各改动 JS 文件
2. `npm run build` 全量重建 dist（main 标准流程），确认无报错
3. `npm test`：对比基线 not ok 集合（基线自身 fail 48），确认无新增失败；新测试 image-autosave.test.js 通过
4. 逻辑自检：开 JPEG + 自动保存 → 生成新图 → 自动保存应以 `.jpg` 入库（格式嗅探路径已确认）
5. 用户确认后走 lwb-dual-push（commit message 简短，如 `feat: 自动保存新生成的图片`）
