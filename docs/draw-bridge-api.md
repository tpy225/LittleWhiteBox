# 小白X 生图对外接口（draw-bridge）

供其他 SillyTavern 扩展 / 脚本调用小白X画图模块。小白X启用后自动挂载，无需额外安装。

## 前置条件

- 已安装并启用小白X（LittleWhiteBox）
- 小白X设置中已开启「画图」模块并选择画图后端（NovelAI / SD WebUI / ComfyUI）

未满足时 `generateImage` 会抛出错误；可先用 `getImageStatus()` 探测。

## 接口

挂载于 `window.LittleWhiteBox`：

### `generateImage(options)`

生成一张图片，返回 `Promise<{base64, dataUrl, provider}>`。

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | string | 是 | 画面描述或 Danbooru 标签，由当前后端的提示词链路处理 |
| `cache` | boolean | 否 | 默认 `true`；相同参数 7 天内直接复用缓存结果 |
| `cacheNamespace` | string | 否 | 缓存命名空间，默认 `'external'`；不同插件建议各用独立值 |
| `signal` | AbortSignal | 否 | 传入可取消生成 |
| `onProgress` | function | 否 | `(status, ahead, delay) => {}`，status 含 `queued`/`generating` 等，ahead 为排队位次 |

```js
const { dataUrl, provider } = await window.LittleWhiteBox.generateImage({
    prompt: '1girl, silver hair, garden, sunset',
    cacheNamespace: 'myPlugin',
    onProgress: (status, ahead) => console.log(status, ahead),
});
document.querySelector('img').src = dataUrl;
```

### `checkImageCache(options)`

只查缓存不触发生成，参数同 `generateImage`。返回 `Promise<string|null>`，命中返回 base64，未命中返回 `null`。

### `getImageStatus()`

同步返回当前画图模块状态：

```js
{ provider: 'novelai', enabled: true, ready: true }
// 未启用时返回 null
```

## 特性

- **同请求去重**：多个调用方请求相同内容时共享同一次生成
- **IndexedDB 缓存**：7 天有效期，`cache: false` 可跳过
- **完整后端链路**：自动走当前后端的提示词构建、队列、重试逻辑

## 错误处理

| 错误信息 | 原因 |
|---|---|
| `生图模块未启用：请先在小白X设置中开启画图并选择画图后端` | 画图模块未开启 |
| `缺少 prompt：请传入画面描述或 Danbooru 标签` | 未传 prompt |
| 后端透传错误（如 HTTP 状态、超时） | 查看小白X画图设置与后端服务状态 |

建议调用方用 `try/catch` 包裹并对 `enabled: false` 做降级提示。
