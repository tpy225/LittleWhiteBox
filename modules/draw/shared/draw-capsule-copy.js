// Capsules have room for an icon and a two-character status. Details stay
// outside; numeric progress keeps its own formatting across providers.
export const DRAW_CAPSULE_COPY = Object.freeze({
    submitting: '提交',
    uncertain: '确认',
    unknown: '未知',
    queued: '排队',
    analysis: '分析',
    correction: '纠错',
    reattaching: '接回',
    preparing: '准备',
    reconnecting: '重连',
    cooldown: '等待',
    generating: '生成',
    cancelling: '取消',
    legacy: '兼容',
    error: '失败',
});

// 随上游 3.3.0 渲染链路恢复：规划进度文案投影。
export function formatScenePlannerProgress(progress = {}) {
    if (progress?.phase === 'retry') return formatPlannerRetryProgress(progress.retry?.current, progress.retry?.total);
    return DRAW_CAPSULE_COPY[progress?.phase === 'correction' ? 'correction' : 'analysis'];
}
