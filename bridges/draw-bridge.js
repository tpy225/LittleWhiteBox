// 生图对外桥接：让其他扩展通过 window.LittleWhiteBox 调用画图模块
// 复用 generateSharedImage 运行时（同请求去重、IndexedDB 缓存、队列进度）
(() => {
    window.LittleWhiteBox = window.LittleWhiteBox || {};

    function getDrawFacade() {
        const facade = window.xiaobaixDraw;
        if (!facade || (typeof facade.generateSharedImage !== 'function' && typeof facade.generateImage !== 'function')) {
            throw new Error('生图模块未启用：请先在小白X设置中开启画图并选择画图后端');
        }
        return facade;
    }

    function toDataUrl(base64) {
        return base64 ? `data:image/png;base64,${base64}` : '';
    }

    function normalizeInput(options = {}) {
        const payload = typeof options === 'string' ? { prompt: options } : (options || {});
        const prompt = String(payload.prompt || '').trim();
        if (!prompt) throw new Error('缺少 prompt：请传入画面描述或 Danbooru 标签');
        return {
            prompt,
            cache: payload.cache !== false,
            cacheNamespace: String(payload.cacheNamespace || 'external'),
            signal: payload.signal instanceof AbortSignal ? payload.signal : undefined,
            onProgress: typeof payload.onProgress === 'function' ? payload.onProgress : undefined,
        };
    }

    /**
     * 生成一张图片
     * @param {Object|string} options - { prompt, cache?, cacheNamespace?, signal?, onProgress?(status, ahead, delay) }
     * @returns {Promise<{base64: string, dataUrl: string, provider: string}>}
     *
     * @example
     * const { dataUrl } = await window.LittleWhiteBox.generateImage({ prompt: '1girl, silver hair, garden' });
     * img.src = dataUrl;
     */
    window.LittleWhiteBox.generateImage = async function (options) {
        const facade = getDrawFacade();
        const input = normalizeInput(options);
        const provider = String(facade.getProvider?.() || '');
        const base64 = typeof facade.generateSharedImage === 'function'
            ? await facade.generateSharedImage(input)
            : await facade.generateImage(input);
        if (!base64) throw new Error('生图返回为空');
        return { base64, dataUrl: toDataUrl(base64), provider };
    };

    /**
     * 查询生图缓存（不触发生成）
     * @param {Object|string} options - 同 generateImage
     * @returns {Promise<string|null>} 命中时返回 base64，否则 null
     */
    window.LittleWhiteBox.checkImageCache = async function (options) {
        const facade = getDrawFacade();
        if (typeof facade.checkGeneratedImageCache !== 'function') return null;
        const input = normalizeInput(options);
        return await facade.checkGeneratedImageCache(input);
    };

    /**
     * 查询画图模块状态
     * @returns {{provider: string, enabled: boolean, ready: boolean}|null}
     */
    window.LittleWhiteBox.getImageStatus = function () {
        return window.xiaobaixDraw?.getStatus?.() || null;
    };
})();
