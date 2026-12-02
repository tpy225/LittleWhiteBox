// 绘图设置页的使用说明填充：给 [data-draw-usage] 元素写一行使用文案，并附媒体 API 调用提示。
// 这里不能 import（html 里以普通脚本加载，不进构建管线），所以写成自包含脚本；
// 扩展根路径从当前 script 的 src 推导（本文件位于 modules/draw/shared/ 下）。
(function mountDrawUsage() {
    try {
        var DRAW_USAGE = '使用消息上的绘图按钮生成配图，也可在正文中使用 [img:tags]。';
        var script = document.currentScript;
        var src = script instanceof HTMLScriptElement ? script.src : '';
        var extRoot = src ? src.replace(/modules\/draw\/shared\/draw-usage\.js.*$/, '') : '/';
        var docsBase = extRoot + 'docs/index.html';

        for (var i = 0; i < document.querySelectorAll('[data-draw-usage]').length; i++) {
            var root = document.querySelectorAll('[data-draw-usage]')[i];
            root.textContent = DRAW_USAGE;
            var hint = document.createElement('div');
            var code = document.createElement('code');
            code.textContent = 'window.parent.xiaobaixDraw.generate(request)';
            code.style.overflowWrap = 'anywhere';
            code.style.whiteSpace = 'normal';
            code.style.fontSize = '1em';
            var link = document.createElement('a');
            link.textContent = '详见文档';
            link.href = docsBase + '?page=media-api#' + encodeURIComponent('画图');
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.style.color = 'var(--accent, currentColor)';
            hint.appendChild(document.createTextNode('也可通过 '));
            hint.appendChild(code);
            hint.appendChild(document.createTextNode(' 调用，'));
            hint.appendChild(link);
            root.appendChild(hint);
        }
    } catch (error) {
        // 文档链接推导失败时保留纯文案，不阻塞页面。
        void error;
    }
})();
