// novel-draw.js

// ═══════════════════════════════════════════════════════════════════════════
// 导入
// ═══════════════════════════════════════════════════════════════════════════

import { getContext } from "../../../../../../../extensions.js";
import { saveBase64AsFile } from "../../../../../../../utils.js";
import { getRequestHeaders, syncMesToSwipe } from "../../../../../../../../script.js";
import { extensionFolderPath } from "../../../../core/constants.js";
import { createModuleEvents, event_types } from "../../../../core/event-manager.js";
import { NovelDrawStorage } from "../../../../core/server-storage.js";
import { initAfterAiGate, notifyAfterAiHint, registerAfterAiHandler } from "../../../../core/after-ai-gate.js";
import {
    openDB,
    storePreview,
    getPreview,
    getCardPreview,
    getPreviewsBySlot,
    getDisplayPreviewForSlot,
    storeFailedPlaceholder,
    setSlotSelection,
    clearSlotSelection,
    updatePreviewSavedUrl,
    deletePreview,
    getCacheStats,
    clearExpiredCache,
    clearAllCache,
    getGallerySummary,
    getCharacterGalleryIndex,
    openGallery,
    closeGallery,
    destroyGalleryCache,
    getPreviewDisplayUrl,
    getBase64ImagePayload,
    preloadPreviewDisplayUrl,
    warmSlotPreviewNeighbors,
    getThumbnailCandidates,
    getContinuityImageRecords,
    getRecentEasterEggTitles,
} from "../../shared/gallery-cache.js";
import { autoSaveDeliveredImage, imageFilePrefix } from "../../shared/image-autosave.js";
import { ScenePlannerError, generateAndParseScenePlan, prepareScenePlannerInput } from "../../shared/scene-planner.js";
import { classifyScenePlannerErrorForUi } from "../../shared/scene-planner-error-ui.js";
import {
    loadSharedDrawSettings,
    getSharedDrawSettings,
    updateSharedDrawSettingsPersistent,
    normalizeSharedCacheDays,
    normalizeImageTitleMode,
    mergeNovelDrawProviderSettingsIntoStorageRoot,
} from "../../shared/draw-settings.js";
import { getLastDrawAgentDiagnostic } from "../../shared/draw-agent.js";
import { attachDrawAgentSettingsSurface } from "../../shared/agent-settings-surface.js";
import { createSerialImageRequestQueue } from "../../shared/serial-image-request-queue.js";
import { characterLibraryFromSettings, selectEnabledCharacters } from "../../shared/character-library.js";
import { expandCharacterForms } from "../../shared/character-forms.js";
import {
    buildAutoLearnCreateOp,
    buildAutoLearnUpdateOp,
    mergeAutoLearnOps,
    snapshotAutoLearnFields,
} from "../../shared/auto-learn-merge.js";
import {
    applyGroupPresetForCurrentChat,
    getActiveCharacterAvatars,
    listHostCharacters,
    onGroupPresetApplied,
    onGroupPresetContextChanged,
    saveGroupPresets,
    startGroupPresetWatcher,
} from "../../shared/character-group-presets-runtime.js";
import { joinTags } from "../../shared/character-prompts.js";
import { buildContinuityBlockForRequest, buildContinuityEntries, buildContinuityMemoryView, createContinuityNameResolver, getContinuityEditAnchor, normalizeContinuityEdits, normalizeContinuityLimits, stripEmptyCostumeText, updateContinuityEdits } from "../../shared/character-continuity.js";
import { requestNovelImageWithRetry } from './novel-request-retry.js';
import { resolveAutoLearnCharacter } from "./novel-character-learning.js";
import {
    NovelImageResponseError,
    extractImageFromResponse,
    formatImageBase64,
    readImageResponse,
} from "./novel-image-response.js";
import {
    buildNovelAIConnectionProbe,
    isNovelImageBackendJobEnabled,
    resolveNovelImageTransport,
    resolveNovelAIBackendImageApi,
    resolveNovelAIEncodeVibeApi,
    snapshotNovelRequestConfig,
} from "./novel-request-config.js";
import {
    loadTagGuide,
    loadPromptTemplates,
    DEFAULT_PROMPT_CONFIG,
    PROMPT_TEMPLATE_VERSION,
    getEffectiveNovelModelGuide,
    getNovelPlannerProfile,
    getLoadedTagGuideById,
    getPromptChainPreview,
    normalizeNovelPromptGuideOverrides,
} from "./novel-prompts.js";
import { parseNovelPromptPresetImport } from "./novel-prompt-import.js";
import { createScenePlannerDefaultPresets, isPovPromptPreset, PRO_PRESET_BUILTIN_NAME, SCENE_PLANNER_PRESET_INSTALL_NOTICE, SCENE_PLANNER_PRESET_NAMES } from "../../shared/scene-planner-presets.js";
import {
    getNovelModelCapability,
    getNovelModelCapabilitiesForUi,
    isNovelV5Model,
    NOVEL_PROMPT_GUIDES,
} from "./novel-model-capabilities.js";
import { NovelV5RequestError, V5_QUALITY_IDS, V5_UC_IDS } from "./novel-v5-request.js";
import { compile as compileNovelScenePlan, compileNovelImageRequest, getNovelVibeNames } from "./compiler.js";
import { validateDrawInput } from '../../shared/public-api.js';
import { imageBlob } from '../../shared/image-collection.js';
import { runPublicImageJob } from '../../shared/public-image-job.js';
import { MediaApiError } from '../../../../shared/media-api.js';
import { isNovelFixedDrawSize } from '../../shared/draw-size.js';
import { readNovelV5ErrorText, readNovelV5FinalImage, NovelV5StreamError } from "./novel-v5-stream.js";
import { decodeNovelBackendJobResult, hasNovelV5FinalImageCapability } from "./novel-backend-job-result.js";
import {
    createImageBackendJobMonitorRegistry,
    createImageBackendJobsClient,
    hasImageBackendJobsCapability,
    ImageBackendJobsError,
    reportImageBackendJobState,
} from "../../shared/backend-image-jobs.js";
import { submitRecoverableImageJob } from "../../shared/recoverable-image-jobs.js";
import { submitProviderDrawRun } from "../../shared/draw-run-production.js";
import { cancelPendingDrawRuns, captureDrawCancellationTarget } from "../../shared/draw-run-controls.js";
import { createDrawRunClient } from "../../shared/draw-run-client.js";
import { cancelDrawWork, resumeDrawCancellations } from "../../shared/draw-work-cancellation.js";
import { migrateLegacyNovelPromptSettings } from "./novel-prompt-migration.js";
import { WorldbookProcessor } from "../../shared/worldbook-processor.js";
import {
    openCloudPresetsModal,
    downloadPresetAsFile,
    parsePresetData,
    destroyCloudPresets,
} from "./cloud-presets.js";
import { postToIframe, isTrustedMessage } from "../../../../core/iframe-messaging.js";
import {
    loadLocalDanbooruDB,
    unloadLocalDanbooruDB,
    searchLocalDanbooru,
    isDanbooruDBLoaded,
} from "../../shared/danbooru-local-db.js";
import {
    clearDrawSavedEntry,
    syncDrawSavedFromPreview,
    syncDrawSavedAfterDeletion,
    startSharedDrawPreviewRuntime,
    stopSharedDrawPreviewRuntime,
    renderAllDrawPreviews,
    renderPreviewsForMessage as renderSharedPreviewsForMessage,
    syncImageTitleElements,
    syncCollapseTitleWidths,
    buildDrawSlotSelector,
    toScenePlannerProgress,
    isMessageBeingEdited,
    DEFAULT_MESSAGE_FILTER_RULES,
    buildImageHtml,
    buildFailedPlaceholderHtml,
    ensureDrawImageStyles,
    detectPresentCharacters,
} from "../../shared/draw-common.js";
import { replaceSceneSlotElements } from "../../shared/scene-slot-dom.js";
import { createSceneSource, normalizeMessageSceneSourceText } from "../../shared/scene-source.js";
import { createDrawImageSlotRegex, stripDrawImageSlots } from "../../shared/image-marker-syntax.js";
import { ScenePlacementError, assertSceneSourceUnchanged } from "../../shared/scene-placement.js";
import { submitPreparedChatImages, registerPreparedImageProvider } from "../../shared/prepared-chat-images.js";
import { EASTER_EGG_TASK_KIND } from "../../shared/scene-plan-contract.js";
import { prepareImageInput } from '../../shared/prepared-image-input.js';
import { acquireFloorImageJob, getFloorImageJob, getFloorImageJobs, getFloorImagePhase, getFloorImageState, releaseFloorImageJob, observeFloorImageJob, failFloorImageJob, clearFloorImageJobs, resolveFloorImageJobTarget, rebaseFloorImageJobsAfterSwipeDeletion } from '../../shared/floor-image-job.js';
import { createImageRequestAttempt, imageHttpFailure, withImageRequestOutcome, ImageRequestOutcome } from '../../shared/image-request-outcome.js';
import { createImageCardRedrawProvider } from "../../shared/image-card-redraw-provider.js";
import { redrawImageCard, removeChatImageSlot, restoreImageCard } from "../../shared/image-card-actions.js";
import { persistCardTagEdits } from "../../shared/card-tag-editor.js";
import { hasPreviewImage, DRAW_SLOT_COPY } from "../../shared/image-record.js";
// ═══════════════════════════════════════════════════════════════════════════
// 常量
// ═══════════════════════════════════════════════════════════════════════════

const MODULE_KEY = 'novelDraw';
const DRAW_RUN_PROVIDER = 'novelai';
const SERVER_FILE_KEY = 'settings';
const HTML_PATH = `${extensionFolderPath}/modules/draw/providers/novelai/novel-draw.html`;
// 后端发送模式走 SillyTavern server plugin 转发（需安装 plugins/littlewhitebox-server 并开启 enableServerPlugins），
// 用于绕过浏览器 CORS / 自签证书限制。历史插件 littlewhitebox-nai 是独立 ID，这里不探测、不回退。
const NAI_BACKEND_BASE = '/api/plugins/littlewhitebox-server';
const NAI_BACKEND_GENERATE = `${NAI_BACKEND_BASE}/v1/generate-image`;
const NAI_BACKEND_GENERATE_V2 = `${NAI_BACKEND_BASE}/v2/generate-image`;
const NAI_BACKEND_GENERATE_STREAM = `${NAI_BACKEND_BASE}/v1/generate-image-stream`;
const NAI_BACKEND_TEST = `${NAI_BACKEND_BASE}/v1/test`;
const NAI_BACKEND_TEST_V2 = `${NAI_BACKEND_BASE}/v2/test`;
const NAI_BACKEND_STATUS = `${NAI_BACKEND_BASE}/status`;
const NAI_BACKEND_MIN_VERSION = '1.0.1';
const NAI_BACKEND_V5_MIN_VERSION = '1.2.0';
const NAI_BACKEND_STATUS_TIMEOUT = 5000;
const NAI_BACKEND_STATUS_ATTEMPTS = 2;
const NAI_BACKEND_STATUS_RETRY_DELAY_MS = 1000;
const CONFIG_VERSION = 8;

function isVersionAtLeast(version, minimum) {
    const parse = value => String(value || '').split('.').map(part => Number.parseInt(part, 10) || 0);
    const current = parse(version);
    const required = parse(minimum);
    for (let index = 0; index < Math.max(current.length, required.length); index++) {
        if ((current[index] || 0) !== (required[index] || 0)) {
            return (current[index] || 0) > (required[index] || 0);
        }
    }
    return true;
}

async function fetchBackendPluginStatus(signal) {
    if (signal?.aborted) {
        const error = new Error('The operation was aborted');
        error.name = 'AbortError';
        throw error;
    }
    const controller = new AbortController();
    const forwardAbort = () => controller.abort();
    const timeoutId = setTimeout(() => controller.abort(), NAI_BACKEND_STATUS_TIMEOUT);
    signal?.addEventListener('abort', forwardAbort, { once: true });
    try {
        const res = await fetch(NAI_BACKEND_STATUS, {
            method: 'GET',
            headers: getRequestHeaders(),
            signal: controller.signal,
        });
        if (res.status === 404) return { ready: false, reason: 'not_installed' };
        if (!res.ok) return { ready: false, reason: `http_${res.status}` };
        const data = await res.json().catch(() => null);
        if (data && data.ok === true) {
            const version = String(data.version || '');
            if (!isVersionAtLeast(version, NAI_BACKEND_MIN_VERSION)) {
                return { ready: false, version, reason: 'outdated', minimumVersion: NAI_BACKEND_MIN_VERSION };
            }
            return {
                ready: true,
                version,
                capabilities: Array.isArray(data.capabilities) ? data.capabilities.map(String) : [],
            };
        }
        return { ready: false, reason: 'bad_response' };
    } catch (e) {
        if (signal?.aborted) throw e;
        return { ready: false, reason: 'unreachable' };
    } finally {
        clearTimeout(timeoutId);
        signal?.removeEventListener('abort', forwardAbort);
    }
}

// 探测后端 server plugin 是否已安装并就绪。短暂故障重试，调用方取消则立即退出。
function waitBeforeStatusRetry(signal, duration) {
    return new Promise((resolve) => {
        const finish = () => {
            clearTimeout(timer);
            signal?.removeEventListener('abort', finish);
            resolve();
        };
        const timer = setTimeout(finish, duration);
        signal?.addEventListener('abort', finish, { once: true });
        if (signal?.aborted) finish();
    });
}

async function checkBackendPluginStatus({ signal } = {}) {
    let status;
    for (let attempt = 0; attempt < NAI_BACKEND_STATUS_ATTEMPTS; attempt++) {
        if (attempt > 0) await waitBeforeStatusRetry(signal, NAI_BACKEND_STATUS_RETRY_DELAY_MS);
        status = await fetchBackendPluginStatus(signal);
        const transient = status.reason === 'unreachable' || /^http_5\d\d$/.test(status.reason);
        if (!transient) return status;
    }
    return status;
}

async function assertV5BackendCapability(signal) {
    const status = await checkBackendPluginStatus({ signal });
    if (!status.ready) {
        const reason = status.reason === 'not_installed'
            ? '未安装'
            : status.reason === 'outdated'
                ? `版本过旧（当前 v${status.version || '未知'}）`
                : '未就绪';
        throw new NovelDrawError(
            `NovelAI V5 后端插件${reason}，请安装当前 littlewhitebox-server（兼容后端最低 v${NAI_BACKEND_V5_MIN_VERSION}）`,
            ErrorType.NETWORK,
        );
    }
    if (!isVersionAtLeast(status.version, NAI_BACKEND_V5_MIN_VERSION)
        || !status.capabilities?.includes('v5-msgpack-stream')) {
        throw new NovelDrawError(
            `当前后端插件不支持 NovelAI V5 流协议，请安装当前 littlewhitebox-server（兼容后端最低 v${NAI_BACKEND_V5_MIN_VERSION}）`,
            ErrorType.NETWORK,
        );
    }
    return status;
}

const MAX_SEED = 0xFFFFFFFF;
const PLACEHOLDER_REGEX = createDrawImageSlotRegex();

const events = createModuleEvents(MODULE_KEY);

const ImageState = { PREVIEW: 'preview', SAVING: 'saving', SAVED: 'saved', REFRESHING: 'refreshing', FAILED: 'failed' };

const ErrorType = {
    INPUT: { code: 'input', label: '正文输入', desc: '正文没有可用的配图内容' },
    NETWORK: { code: 'network', label: '网络', desc: '连接超时或网络不稳定' },
    AUTH: { code: 'auth', label: '认证', desc: 'API Key 无效或过期' },
    QUOTA: { code: 'quota', label: '额度', desc: 'Anlas 点数不足' },
    BUSY: { code: 'busy', label: '繁忙', desc: '当前并发繁忙，请稍后重试' },
    PARSE: { code: 'parse', label: '解析失败', desc: 'LLM 输出未解析为图片任务' },
    LLM: { code: 'llm', label: 'LLM失败', desc: '场景分析失败' },
    LLM_EMPTY: { code: 'llm_empty', label: '空回', desc: 'LLM 未返回内容' },
    TIMEOUT: { code: 'timeout', label: '超时', desc: '请求超时' },
    AGENT_CONFIG: { code: 'agent_config', label: 'Agent 配置', desc: '共享 Agent 主预设不可用' },
    PROMPT_EXPANSION: { code: 'prompt_expansion', label: 'Prompt 展开', desc: 'Prompt 宏展开失败，请检查提示词中的变量宏' },
    TOOL_PROTOCOL: { code: 'tool_protocol', label: 'Tool 协议', desc: '模型没有按要求调用场景规划 Tool' },
    SCENE_SCHEMA: { code: 'scene_schema', label: '计划校验', desc: '模型提交的场景计划不符合契约' },
    PROVIDER: { code: 'provider', label: 'Provider', desc: '模型 Provider 请求失败' },
    REQUEST_CONFIG: { code: 'request_config', label: '生图参数', desc: 'NovelAI 请求参数无效' },
    SCENE_PLACEMENT: { code: 'scene_placement', label: '插图位置', desc: '正文位置已变化，未写入图片' },
    ABORTED: { code: 'aborted', label: '已取消', desc: '请求已取消' },
    UNKNOWN: { code: 'unknown', label: '错误', desc: '未知错误' },
    CACHE_LOST: { code: 'cache_lost', label: '缓存丢失', desc: '图片缓存已过期' },
};

const DEFAULT_PARAMS_PRESET = {
    id: '', name: '默认 (V4.5 Full)',
    positivePrefix: 'best quality, amazing quality, very aesthetic, absurdres,',
    negativePrefix: 'lowres, bad anatomy, bad hands, missing fingers, extra digits, fewer digits, cropped, worst quality, low quality, normal quality, jpeg artifacts, signature, watermark, username, blurry',
    maxImages: 2,
    maxCharactersPerImage: 0,
    params: {
        model: 'nai-diffusion-4-5-full', sampler: 'k_euler_ancestral', scheduler: 'karras',
        steps: 28, scale: 6, width: 1216, height: 832, seed: -1,
        qualityToggle: true, autoSmea: false, ucPreset: 0, cfg_rescale: 0,
        variety_boost: false, sm: false, sm_dyn: false, decrisper: false,
    },
};

const DEFAULT_PARAMS_PRESET_2 = {
    id: '', name: '3D 风格 (V4.5 Full)',
    positivePrefix: '3::3D::artist :ningen_mame,:meion, artist:nixeu, year 2025, artist:cc_lin, artist:kuroida, artist:mame_(hyeon5117), artist:nihnfinite8, artist:laevan, 4k, 10::best quality, absurdres, very aesthetic, detailed, masterpiece::,',
    negativePrefix: 'easynegative, bad, bad anatomy, bad composition, bad feet, bad hands, blurry, cropped, deformed, digit, error, extra digit, extra limb, extra missing fingers, fewer digits, imperfect eyes, inaccurate eyes, inaccurate limb, jpeg artifacts, low quality, lowres, negative_hand, missing limbs, normal quality, painting by bad-artist, signature, skewed eyes, text, ugly, ugly body, unnatural body, unnatural face, username, watermark, worst quality, missing fingers',
    maxImages: 2,
    maxCharactersPerImage: 0,
    params: {
        model: 'nai-diffusion-4-5-full', sampler: 'k_euler_ancestral', scheduler: 'karras',
        steps: 28, scale: 6, width: 1216, height: 832, seed: -1,
        qualityToggle: true, autoSmea: false, ucPreset: 0, cfg_rescale: 0,
        variety_boost: false, sm: false, sm_dyn: false, decrisper: false,
    },
};

// 内置「官方」API 预设：官方端点 + 用户自己的 API Key。它与其他预设一样持久化在
// apiPresets 中（id 固定为 OFFICIAL_API_PRESET_ID），渲染时置顶、不可删除。
const OFFICIAL_API_PRESET_ID = 'official';
const OFFICIAL_API_PRESET = Object.freeze({ id: OFFICIAL_API_PRESET_ID, name: '官方', builtin: true });

// 把一条预设的一组值写进扁平字段（请求层唯一读取来源）。
function applyApiPresetToFlatFields(settings, preset) {
    settings.apiKey = String(preset.apiKey || '');
    settings.apiBaseUrl = String(preset.apiBaseUrl || '').trim();
    settings.sendMode = preset.sendMode === 'backend' ? 'backend' : 'frontend';
    settings.insecureTLS = preset.insecureTLS === true;
    settings.useImageBackendJobs = preset.useImageBackendJobs === true;
}

// 把当前扁平字段写回某条预设（提交编辑期的值）。
function commitFlatFieldsToApiPreset(settings, preset) {
    preset.apiKey = String(settings.apiKey || '');
    preset.apiBaseUrl = String(settings.apiBaseUrl || '').trim();
    preset.sendMode = settings.sendMode === 'backend' ? 'backend' : 'frontend';
    preset.insecureTLS = settings.insecureTLS === true;
    preset.useImageBackendJobs = settings.useImageBackendJobs === true;
}

const DEFAULT_SETTINGS = {
    configVersion: CONFIG_VERSION,
    updatedAt: 0,
    mode: 'manual',
    apiKey: '',
    apiBaseUrl: '',
    sendMode: 'frontend',
    useImageBackendJobs: false,
    insecureTLS: false,
    apiPresets: [],
    selectedApiPresetId: OFFICIAL_API_PRESET_ID,
    selectedParamsPresetId: null,
    paramsPresets: [],
    vibeLibrary: { singles: [], groups: [] },
    requestDelay: { min: 15000, max: 30000 },
    timeout: 60000,
    useWorldInfo: false,    
    characterTags: [],
    autoLearnCharacters: true,
    autoLearnMode: 'new_only',
    continuityEnabled: true,
    overrideSize: 'default',
    showFloorButton: true,
    showFloatingButton: false,
    advancedMode: true,
    promptPresets: [],
    selectedPromptPresetId: null,
    worldbooks: { enabled: false, uploadedBooks: [], keywordFilterMode: 'auto' },
    danbooruLocalDB: false,
    messageFilterRules: [],
};

// ═══════════════════════════════════════════════════════════════════════════
// 状态
// ═══════════════════════════════════════════════════════════════════════════

let autoBusy = false;
let overlayCreated = false;
let frameReady = false;
let jsZipLoaded = false;
let messagePackDecoderPromise = null;
let moduleInitialized = false;
let moduleLifecycleGeneration = 0;
let touchState = null;
let settingsCache = null;
let settingsLoaded = false;
let generationJobs = new Map();
const generationJobSignals = new WeakMap();
const backendJobMonitors = createImageBackendJobMonitorRegistry({ active: false });
const novelImageRequestQueue = createSerialImageRequestQueue({
    createAbortError: () => new NovelDrawError('已取消', ErrorType.ABORTED),
    getCooldownMs: () => getNovelImageRequestDelay(),
});
const imageBackendJobsClient = createImageBackendJobsClient({ getHeaders: getRequestHeaders });
// 取消意图日志（IndexedDB）专用的 draw-run client，用于恢复未完成的取消。
const cancellationRunClient = createDrawRunClient({ getHeaders: getRequestHeaders });

function getCancellationOwner() {
    try {
        const ctx = getContext?.();
        const name = ctx?.name2 || ctx?.name1;
        if (name) return String(name);
    } catch { /* ignore */ }
    return 'default';
}
let ensureNovelDrawPanelRef = null;
let overlayResizeHandler = null;
let afterAiGateDispose = null;
let agentSettingsSurface = null;

// ═══════════════════════════════════════════════════════════════════════════
// 样式
// ═══════════════════════════════════════════════════════════════════════════

function ensureStyles() {
    ensureDrawImageStyles();
    if (document.getElementById('xiaobaix-novel-draw-style')) return;
    const style = document.createElement('style');
    style.id = 'xiaobaix-novel-draw-style';
    style.textContent = `
#xiaobaix-novel-draw-overlay .nd-backdrop{position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7)}
#xiaobaix-novel-draw-overlay .nd-frame-wrap{position:absolute;z-index:1}
#xiaobaix-novel-draw-iframe{width:100%;height:100%;border:none;background:#0d1117}
@media(min-width:769px){#xiaobaix-novel-draw-overlay .nd-frame-wrap{top:12px;left:12px;right:12px;bottom:12px}#xiaobaix-novel-draw-iframe{border-radius:12px}}
@media(max-width:768px){#xiaobaix-novel-draw-overlay .nd-frame-wrap{top:0;left:0;right:0;bottom:0}#xiaobaix-novel-draw-iframe{border-radius:0}}
`;
    document.head.appendChild(style);
}

function syncOverlayHeight() {
    const overlay = document.getElementById('xiaobaix-novel-draw-overlay');
    if (!overlay) return;
    const offsetTop = window.visualViewport?.offsetTop || 0;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    overlay.style.top = `calc(${offsetTop}px + env(safe-area-inset-top, 0px))`;
    // 这里减去了顶部和底部的安全距离
    overlay.style.height = `calc(${vh}px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))`;
    syncOverlayFrameLayout();
}

function syncOverlayFrameLayout() {
    const frameWrap = document.querySelector('#xiaobaix-novel-draw-overlay .nd-frame-wrap');
    if (!frameWrap) return;
    const inset = window.matchMedia?.('(max-width: 768px)')?.matches ? 0 : 12;
    frameWrap.style.top = `${inset}px`;
    frameWrap.style.left = `${inset}px`;
    frameWrap.style.right = `${inset}px`;
    frameWrap.style.bottom = `${inset}px`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 工具函数
// ═══════════════════════════════════════════════════════════════════════════

function createPlaceholder(slotId) { return `[image:${slotId}]`; }


async function clearNovelDrawSavedEntry(messageId, slotId) {
    return clearDrawSavedEntry(messageId, slotId);
}

async function syncNovelDrawSavedFromPreview(messageId, preview, overrides = {}) {
    return syncDrawSavedFromPreview(messageId, preview, overrides);
}

async function syncNovelDrawSavedAfterDeletion(messageId, slotId, deletedImgId, remainingPreviews = []) {
    return syncDrawSavedAfterDeletion(messageId, slotId, deletedImgId, remainingPreviews);
}

function extractSlotIds(mes) {
    const ids = new Set();
    if (!mes) return ids;
    let match;
    const regex = new RegExp(PLACEHOLDER_REGEX.source, 'gi');
    while ((match = regex.exec(mes)) !== null) ids.add(match[1]);
    return ids;
}

function isModuleEnabled() { return moduleInitialized; }

function generateSlotId() { return `slot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`; }

function generateImgId() { return `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`; }

function escapeHtml(str) { return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }

function escapeRegexChars(str) { return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function getChatCharacterName() {
    const ctx = getContext();
    if (ctx.groupId) return String(ctx.groups?.[ctx.groupId]?.id ?? 'group');
    return String(ctx.characters?.[ctx.characterId]?.name || 'character');
}

function findLastAIMessageId() {
    const ctx = getContext();
    const chat = ctx.chat || [];
    let id = chat.length - 1;
    while (id >= 0 && chat[id]?.is_user) id--;
    return id;
}

function randomDelay(min, max) {
    const configuredMin = Number(min);
    const configuredMax = Number(max);
    const safeMin = Number.isFinite(configuredMin) && configuredMin > 0
        ? configuredMin
        : DEFAULT_SETTINGS.requestDelay.min;
    const safeMax = Number.isFinite(configuredMax) && configuredMax > 0
        ? configuredMax
        : DEFAULT_SETTINGS.requestDelay.max;
    const lower = Math.min(safeMin, safeMax);
    const upper = Math.max(safeMin, safeMax);
    return lower + Math.random() * (upper - lower);
}

function getNovelImageRequestDelay() {
    const requestDelay = getSettings().requestDelay;
    return randomDelay(requestDelay?.min, requestDelay?.max);
}

function showToast(message, type = 'success', duration = 2500) {
    const colors = { success: 'rgba(62,207,142,0.95)', error: 'rgba(248,113,113,0.95)', info: 'rgba(212,165,116,0.95)', warning: 'rgba(248,113,113,0.95)' };
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `position:fixed;top:20px;left:50%;transform:translateX(-50%);background:${colors[type] || colors.info};color:#fff;padding:10px 20px;border-radius:8px;font-size:13px;z-index:99999;animation:fadeInOut ${duration / 1000}s ease-in-out;max-width:80vw;text-align:center;word-break:break-all`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
}

function getMesTextElement(messageId) {
    if (!Number.isFinite(messageId)) return null;
    return document.querySelector(`#chat .mes[mesid="${messageId}"] .mes_text`);
}

function insertPreviewBatchIntoRenderedMessage({ messageId, patches }) {
    const mesTextEl = getMesTextElement(messageId);
    if (!mesTextEl || !Array.isArray(patches) || patches.length === 0) return false;

    const insertedSlotIds = replaceSceneSlotElements(mesTextEl, patches, {
        shouldReplaceExisting: element => element.dataset.state === 'pending',
    });
    let inserted = insertedSlotIds.size > 0;

    patches.forEach(patch => {
        if (!patch?.slotId || !patch?.html || insertedSlotIds.has(patch.slotId)) return;
        if (mesTextEl.querySelector(buildDrawSlotSelector(patch.slotId))) {
            inserted = true;
        }
    });

    if (inserted) syncCollapseTitleWidths(mesTextEl);
    return inserted;
}

function insertPreviewIntoRenderedMessage({ messageId, slotId, html }) {
    return insertPreviewBatchIntoRenderedMessage({
        messageId,
        patches: [{ slotId, html }],
    });

}

// ═══════════════════════════════════════════════════════════════════════════
// 中止控制
// ═══════════════════════════════════════════════════════════════════════════

// 中止分两种，绝不能混为一谈：
// - reason 'user'：用户明确取消图片任务。文字停止键和 Escape 不绑定图片取消；只有这一种才允许把取消
//   传导到后端，删掉一个已经付过钱的任务。
// - 其它 reason：模块卸载、聊天切换这类生命周期中止。前端必须停手，但后端任务要留着，
//   靠恢复记录在下次打开时接回——否则「重载一次扩展」就等于烧掉一批图。
function cancelPendingDrawRun(messageId, target) {
    // Draw Run 归属于当前 swipe。用户在任务期间切换图片 Provider 后，
    // 新 Provider 的按钮仍要能取消这一个既有任务。
    if (!target.entries.length) return false;
    void cancelPendingDrawRuns(messageId, { ctx: target.ctx, target }).catch((error) => {
        console.error('[NovelDraw] 后台 Draw Run 取消失败:', error);
        toastr.error(error?.message || '后台画图取消失败，请稍后重试', '小白X画图');
    });
    return true;
}

function abortGeneration(messageId = null, { reason = 'user', target = captureDrawCancellationTarget(messageId) } = {}) {
    if (messageId !== null && messageId !== undefined) {
        const jobs = getFloorImageJobs(generationJobs, getContext(), messageId, target);
        let aborted = false;
        for (const job of jobs) {
            job.abortReason ||= reason;
            if (reason === 'user') job.backendCancel.abort();
            job.controller.abort();
            aborted = true;
        }
        if (reason === 'user' && cancelPendingDrawRun(messageId, target)) aborted = true;
        // 把用户取消意图写入取消日志（IndexedDB），供刷新/崩溃后的 resumeDrawCancellations 补发。
        // 实际取消仍由 cancelPendingDrawRuns 主导；这里是持久化兜底，失败不影响主流程。
        if (reason === 'user') {
            const runIds = target.entries.map((e) => e.runId).filter(Boolean);
            if (runIds.length) {
                void cancelDrawWork(
                    { owner: getCancellationOwner(), jobIds: [], runIds },
                    cancellationRunClient,
                ).catch((error) => console.warn('[NovelDraw] 记录取消意图失败:', error));
            }
        }
        return aborted;
    }

    let aborted = false;
    generationJobs.forEach((job) => {
        job.abortReason ||= reason;
        if (reason === 'user') job.backendCancel.abort();
        job.controller.abort();
        aborted = true;
    });
    return aborted;
}

function isGenerating(messageId = null) {
    if (messageId !== null && messageId !== undefined) {
        const job = getFloorImageJob(generationJobs, getContext(), messageId);
        return Boolean(job);
    }
    return autoBusy || generationJobs.size > 0;
}

export function getGenerationPhase(messageId) {
    const job = getFloorImageJob(generationJobs, getContext(), messageId);
    return getFloorImagePhase(job);
}

export function getGenerationState(messageId) {
    return getFloorImageState(generationJobs, getContext(), messageId);
}

function hasGenerationJob(messageId) {
    return isGenerating(messageId);
}

function createGenerationJob(messageId, options) {
    const job = acquireFloorImageJob(generationJobs, getContext(), messageId, () => ({
        phase: 'starting',
        messageId,
        controller: new AbortController(),
        backendCancel: new AbortController(),
        abortReason: null,
        createdAt: Date.now(),
    }), options);
    generationJobSignals.set(job.controller.signal, job);
    return job;
}

function releaseGenerationJob(job) {
    releaseFloorImageJob(generationJobs, job);
}

function enqueueImageRequest(run, options = {}) {
    return novelImageRequestQueue.enqueue(run, options);
}

// ═══════════════════════════════════════════════════════════════════════════
// 错误处理
// ═══════════════════════════════════════════════════════════════════════════

class NovelDrawError extends Error {
    constructor(message, errorType = ErrorType.UNKNOWN) {
        super(message);
        this.name = 'NovelDrawError';
        this.errorType = errorType;
    }
}

function classifyLlmError(e) {
    return classifyScenePlannerErrorForUi(e, ErrorType);
}

function classifyError(e) {
    if (e instanceof ScenePlannerError) return classifyLlmError(e);
    if (e instanceof ScenePlacementError) {
        return { ...ErrorType.SCENE_PLACEMENT, desc: e.message || ErrorType.SCENE_PLACEMENT.desc };
    }
    if (e instanceof NovelDrawError && e.errorType) {
        return { ...e.errorType, desc: e.message || e.errorType.desc };
    }
    const msg = (e?.message || '').toLowerCase();
    if (msg.includes('network') || msg.includes('fetch') || msg.includes('failed to fetch')) return ErrorType.NETWORK;
    if (msg.includes('401') || msg.includes('key') || msg.includes('auth')) return ErrorType.AUTH;
    if (msg.includes('429') || msg.includes('too many requests') || msg.includes('rate limit') || msg.includes('请求频繁') || msg.includes('busy')) return ErrorType.BUSY;
    if (msg.includes('402') || msg.includes('anlas') || msg.includes('quota')) return ErrorType.QUOTA;
    if (msg.includes('timeout') || msg.includes('abort')) return ErrorType.TIMEOUT;
    if (msg.includes('输出为空') || msg.includes('empty_output') || msg.includes('未返回内容')) return ErrorType.LLM_EMPTY;
    if (msg.includes('parse') || msg.includes('json')) return ErrorType.PARSE;
    if (msg.includes('无法解析') || msg.includes('未解析到图片任务')) return ErrorType.PARSE;
    if (msg.includes('llm') || msg.includes('xbgenraw')) return ErrorType.LLM;
    return { ...ErrorType.UNKNOWN, desc: e?.message || '未知错误' };
}

function parseApiError(status, text, fallbackType = ErrorType.UNKNOWN) {
    return imageHttpFailure(describeApiError(status, text, fallbackType), status);
}

function describeApiError(status, text, fallbackType) {
    switch (status) {
        case 401: return new NovelDrawError('API Key 无效', ErrorType.AUTH);
        case 402: return new NovelDrawError('Anlas 不足', ErrorType.QUOTA);
        case 408:
        case 504: return new NovelDrawError('请求超时', ErrorType.TIMEOUT);
        case 429: return new NovelDrawError('当前并发繁忙，请稍后重试', ErrorType.BUSY);
        case 500:
        case 502:
        case 503: return new NovelDrawError('服务不可用', ErrorType.NETWORK);
        default: return new NovelDrawError(`失败: ${text || status}`, fallbackType);
    }
}

function handleFetchError(e) {
    const normalized = normalizeFetchError(e);
    if (e.imageRequestOutcome) normalized.imageRequestOutcome = e.imageRequestOutcome;
    return normalized;
}

function normalizeFetchError(e) {
    if (e.name === 'AbortError') return new NovelDrawError('超时', ErrorType.TIMEOUT);
    if (e instanceof NovelV5RequestError) return new NovelDrawError(e.message, ErrorType.REQUEST_CONFIG);
    if (e instanceof NovelImageResponseError) return new NovelDrawError(e.message, ErrorType.PARSE);
    if (e instanceof NovelV5StreamError) {
        const type = e.code === 'V5_PROVIDER_ERROR'
            ? ErrorType.PROVIDER
            : e.code === 'V5_STREAM_READ_FAILED'
                ? ErrorType.NETWORK
                : ErrorType.PARSE;
        const error = new NovelDrawError(e.message, type);
        return e.code === 'V5_PROVIDER_ERROR' ? withImageRequestOutcome(error, ImageRequestOutcome.REJECTED) : error;
    }
    if (e.message?.includes('Failed to fetch')) return new NovelDrawError('网络错误', ErrorType.NETWORK);
    if (e instanceof NovelDrawError) return e;
    return new NovelDrawError(e.message || '未知错误', ErrorType.UNKNOWN);
}

// ═══════════════════════════════════════════════════════════════════════════
// 设置管理
// ═══════════════════════════════════════════════════════════════════════════

function normalizeV5QualityPresetId(value, qualityToggle) {
    const id = String(value || '');
    if (V5_QUALITY_IDS.includes(id)) return id;
    return qualityToggle === false ? 'none' : 'standard';
}

function normalizeV5UcPresetId(value, legacyPreset) {
    const id = String(value || '');
    if (V5_UC_IDS.includes(id)) return id;
    return ({ 0: 'heavy', 1: 'light', 2: 'humanFocus', 3: 'none' })[Number(legacyPreset)] || 'heavy';
}

// ═══════════════════════════════════════════════════════════════════════════
// Vibe 氛围转移
// encodings 按「模型@信息提取值」组合键缓存 /ai/encode-vibe 的结果；图片与缩略图为 dataURL。
// 仅 v4 / v4.5 系列支持（v3 是另一套原图直传机制）。
// ═══════════════════════════════════════════════════════════════════════════

export function getVibeModelKey(model) {
    const name = String(model || '');
    if (name.includes('4-5-curated')) return 'v4-5curated';
    if (name.includes('4-5-full')) return 'v4-5full';
    if (name.includes('4-curated')) return 'v4curated';
    if (name.includes('4-full')) return 'v4full';
    return null;
}

// information_extracted 为 0~1 连续值（官方 UI 即滑杆），默认 1
function clampVibeInfoExtracted(value) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 1;
}

// 编码缓存键 = 模型@信息提取值（量化两位小数）：同一张图可在多个信息提取值下各存一份编码，
// 改值只是指向另一个键，改回原值直接命中旧编码，无需重花点数。裸键（无 @）为旧数据。
const VIBE_ENCODING_KEY_RE = /^(v4curated|v4full|v4-5curated|v4-5full)(@[01](?:\.\d{1,2})?)?$/;

function vibeEncodingKey(modelKey, infoExtracted) {
    return `${modelKey}@${clampVibeInfoExtracted(infoExtracted).toFixed(2)}`;
}

function parseVibeEncodingKey(key) {
    if (!VIBE_ENCODING_KEY_RE.test(String(key || ''))) return null;
    const at = String(key).indexOf('@');
    return {
        modelKey: at < 0 ? String(key) : String(key).slice(0, at),
        info: at < 0 ? null : clampVibeInfoExtracted(Number(String(key).slice(at + 1))),
    };
}

// ── Vibe 库条目：编码是花点数的昂贵资源，统一存全局库，供多个画师串预设引用 ──
function normalizeVibeLibItem(raw, index) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const infoExtracted = clampVibeInfoExtracted(source.infoExtracted);
    const rawEncodings = source.encodings && typeof source.encodings === 'object' && !Array.isArray(source.encodings)
        ? source.encodings
        : {};
    const encodings = {};
    Object.entries(rawEncodings).forEach(([key, value]) => {
        if (typeof value !== 'string' || !value) return;
        const parsed = parseVibeEncodingKey(key);
        if (!parsed) return;
        // 旧数据裸键必然对应当前信息提取值（旧逻辑改值即清空编码），迁移为组合键
        encodings[vibeEncodingKey(parsed.modelKey, parsed.info == null ? infoExtracted : parsed.info)] = value;
    });
    return {
        id: String(source.id || `vibe-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`),
        name: String(source.name || '').slice(0, 60),
        image: String(source.image || ''),
        thumbnail: String(source.thumbnail || source.image || ''),
        // information_extracted（0~1）烘焙进编码，未编码过的数值需手动重新编码（已有该数值的编码则直接复用）
        infoExtracted,
        encodings,
    };
}

function normalizeVibeLibrary(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const singles = (Array.isArray(source.singles) ? source.singles : [])
        .map((item, index) => normalizeVibeLibItem(item, index))
        .filter(item => item.image || Object.keys(item.encodings).length > 0);
    const validIds = new Set(singles.map(item => item.id));
    const groups = (Array.isArray(source.groups) ? source.groups : [])
        .map((group, index) => {
            const src = group && typeof group === 'object' && !Array.isArray(group) ? group : {};
            // 组是一份「勾选 + 强度」快照：members 只引用库里仍然存在的 single
            const seen = new Set();
            const members = (Array.isArray(src.members) ? src.members : [])
                .map((entry) => {
                    const m = entry && typeof entry === 'object' && !Array.isArray(entry) ? entry : {};
                    const id = String(m.id || '');
                    if (!id || !validIds.has(id) || seen.has(id)) return null;
                    seen.add(id);
                    const strength = Number(m.strength);
                    return {
                        id,
                        enabled: m.enabled !== false,
                        strength: Number.isFinite(strength) && strength >= 0 && strength <= 1 ? strength : 0.6,
                    };
                })
                .filter(Boolean);
            return {
                id: String(src.id || `vibegroup-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`),
                name: String(src.name || '').slice(0, 60),
                members,
            };
        })
        .filter(group => group.members.length > 0);
    return { singles, groups };
}

// ── 画师串预设的 Vibe 配置有两种模式 ──
// groupId 非空＝引用某个已保存的 Vibe 组（组更新后预设自动跟随）；
// groupId 为空＝散装 selections（本预设自己的勾选 + 强度快照）。
function normalizePresetVibe(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const seen = new Set();
    const selections = (Array.isArray(source.selections) ? source.selections : [])
        .map((entry) => {
            const src = entry && typeof entry === 'object' && !Array.isArray(entry) ? entry : {};
            const id = String(src.id || '');
            if (!id || seen.has(id)) return null;
            seen.add(id);
            const strength = Number(src.strength);
            return {
                id,
                enabled: src.enabled !== false,
                strength: Number.isFinite(strength) && strength >= 0 && strength <= 1 ? strength : 0.6,
            };
        })
        .filter(Boolean);
    return { groupId: String(source.groupId || ''), selections };
}

function stripDataUrlPrefix(value) {
    const raw = String(value || '').trim();
    const comma = raw.indexOf(',');
    return raw.startsWith('data:') && comma >= 0 ? raw.slice(comma + 1) : raw;
}

function uint8ToBase64(bytes) {
    let binary = '';
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + chunkSize));
    }
    return btoa(binary);
}

function createVibeCacheKey() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return 'vibe-xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
        const random = Math.random() * 16 | 0;
        const value = char === 'x' ? random : (random & 0x3) | 0x8;
        return value.toString(16);
    });
}

// 调用 NovelAI /ai/encode-vibe，返回 base64 编码（浏览器直连，与生成同样的端点与 Key）
async function encodeVibeReference({ apiKey, apiBaseUrl, imageBase64, model, informationExtracted, signal = undefined }) {
    if (!apiKey) throw new NovelDrawError('请先配置 API Key', ErrorType.AUTH);
    const url = resolveNovelAIEncodeVibeApi(apiBaseUrl);
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            image: stripDataUrlPrefix(imageBase64),
            information_extracted: clampVibeInfoExtracted(informationExtracted),
            model,
        }),
        signal,
    });
    if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw parseApiError(response.status, errorText, ErrorType.PROVIDER);
    }
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 100) {
        throw new NovelDrawError(
            'Vibe 编码返回数据异常（内容过短），该端点可能不支持 /ai/encode-vibe',
            ErrorType.PROVIDER,
        );
    }
    return uint8ToBase64(bytes);
}

// 生成前：以 preset.vibe.selections 的实际勾选为准（勾选即带、不勾即不带，即时生效）。
// groupId 仅作旧数据兼容：selections 为空且组仍存在时回退组成员快照。
// 编码只允许用户在设置页手动发起（花点数），这里绝不自动补编：
// 缺当前模型编码的项直接跳过并提示，保证不会在生成时偷偷扣编码费。
// 返回本次实际注入用的 [{ encoding, strength }]（库中已删除 / 未启用 / 未编码的项自动跳过）。
async function ensurePresetVibeReady(settings, preset, { signal } = {}) {
    const model = String(preset?.params?.model || '');
    const modelKey = getVibeModelKey(model);
    const library = settings.vibeLibrary || (settings.vibeLibrary = { singles: [], groups: [] });
    if (!Array.isArray(library.singles)) library.singles = [];
    if (!Array.isArray(library.groups)) library.groups = [];

    const groupId = String(preset?.vibe?.groupId || '');
    const selections = Array.isArray(preset?.vibe?.selections) ? preset.vibe.selections : [];
    let activeSelections = selections.filter(sel => sel && sel.id && sel.enabled !== false);
    // 旧数据兼容：组引用模式下历史版本 selections 恒为空数组，此时才回退组成员。
    // 新数据取消全部勾选后 selections 仍保留 enabled:false 条目（非空），不再回退，确保不勾即不带。
    if (selections.length === 0 && groupId) {
        const group = library.groups.find(g => g.id === groupId);
        const members = Array.isArray(group?.members) ? group.members : [];
        activeSelections = members.filter(sel => sel && sel.id && sel.enabled !== false);
    }
    if (!modelKey || activeSelections.length === 0) return [];

    const byId = new Map(library.singles.map(item => [item.id, item]));

    const result = [];
    const unencoded = [];
    for (const sel of activeSelections) {
        if (signal?.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
        const item = byId.get(sel.id);
        if (!item) continue;
        // 按当前模型+当前信息提取值的组合键取编码；裸键兜底未经迁移的旧数据
        const encoding = item.encodings[vibeEncodingKey(modelKey, item.infoExtracted)] || item.encodings[modelKey];
        if (!encoding) {
            // 该数值下未编码：跳过，不扣编码费
            unencoded.push(item.name || '未命名');
            continue;
        }
        const strength = Number(sel.strength);
        result.push({
            encoding,
            strength: Number.isFinite(strength) && strength >= 0 && strength <= 1 ? strength : 0.6,
            name: String(item.name || '').trim(),
        });
    }
    if (unencoded.length) {
        globalThis.toastr?.warning?.(
            `以下 Vibe 尚未编码，本次未应用（不扣编码费）：${unencoded.join('、')}。请在画图设置中点「点击编码」后再生成`,
            '小白X画图',
        );
    }
    return result;
}

function normalizeParamsPreset(preset, index) {
    const source = preset && typeof preset === 'object' && !Array.isArray(preset) ? preset : {};
    const params = source.params && typeof source.params === 'object' && !Array.isArray(source.params)
        ? source.params
        : {};
    const qualityToggle = params.qualityToggle !== false;
    const ucPreset = [0, 1, 2, 3].includes(Number(params.ucPreset)) ? Number(params.ucPreset) : 0;
    const rawSeed = params.seed;
    const seed = rawSeed == null || String(rawSeed).trim() === '' ? -1 : Number(rawSeed);
    return {
        id: String(source.id || `params-${Date.now()}-${index}`),
        name: String(source.name || `配置-${index + 1}`),
        thumbnail: String(source.thumbnail || ''),
        positivePrefix: String(source.positivePrefix || ''),
        negativePrefix: String(source.negativePrefix || ''),
        vibe: normalizePresetVibe(source.vibe),
        maxImages: source.maxImages == null
            ? 2
            : Math.max(0, Number(source.maxImages) || 0),
        maxCharactersPerImage: Math.max(0, Number(source.maxCharactersPerImage) || 0),
        overrideSize: source.overrideSize === 'auto' ? 'auto' : 'default',
        params: {
            model: String(params.model || DEFAULT_PARAMS_PRESET.params.model).trim(),
            sampler: String(params.sampler || DEFAULT_PARAMS_PRESET.params.sampler),
            scheduler: String(params.scheduler || DEFAULT_PARAMS_PRESET.params.scheduler),
            steps: Number(params.steps) > 0 ? Number(params.steps) : DEFAULT_PARAMS_PRESET.params.steps,
            scale: Number.isFinite(Number(params.scale)) ? Number(params.scale) : DEFAULT_PARAMS_PRESET.params.scale,
            width: Number(params.width) > 0 ? Number(params.width) : DEFAULT_PARAMS_PRESET.params.width,
            height: Number(params.height) > 0 ? Number(params.height) : DEFAULT_PARAMS_PRESET.params.height,
            seed: Number.isFinite(seed) ? seed : -1,
            qualityToggle,
            autoSmea: params.autoSmea === true,
            ucPreset,
            cfg_rescale: Number.isFinite(Number(params.cfg_rescale)) ? Number(params.cfg_rescale) : 0,
            v5QualityPresetId: normalizeV5QualityPresetId(params.v5QualityPresetId, qualityToggle),
            v5UcPresetId: normalizeV5UcPresetId(params.v5UcPresetId, ucPreset),
            transparentBackground: params.transparentBackground === true,
            variety_boost: params.variety_boost === true,
            sm: params.sm === true,
            sm_dyn: params.sm_dyn === true,
            decrisper: params.decrisper === true,
        },
    };
}

// 单套 API 预设：只存“编辑期的一组值”，请求层仍以扁平字段为唯一来源。
function normalizeApiPreset(preset, index) {
    const source = preset && typeof preset === 'object' && !Array.isArray(preset) ? preset : {};
    return {
        id: String(source.id || `api-${Date.now()}-${index}`),
        name: String(source.name || `预设 ${index + 1}`),
        apiKey: String(source.apiKey || ''),
        apiBaseUrl: String(source.apiBaseUrl || '').trim(),
        sendMode: source.sendMode === 'backend' ? 'backend' : 'frontend',
        insecureTLS: source.insecureTLS === true,
        useImageBackendJobs: source.useImageBackendJobs === true,
    };
}

function normalizeSettings(saved = {}) {
    const source = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    const rawWorldbooks = source.worldbooks && typeof source.worldbooks === 'object'
        && !Array.isArray(source.worldbooks)
        ? source.worldbooks
        : {};
    const rawDelay = source.requestDelay && typeof source.requestDelay === 'object'
        ? source.requestDelay
        : {};
    const merged = {
        configVersion: Number(source.configVersion) || 0,
        updatedAt: Number(source.updatedAt) || 0,
        mode: source.mode === 'auto' ? 'auto' : 'manual',
        apiKey: String(source.apiKey || ''),
        apiBaseUrl: String(source.apiBaseUrl || '').trim(),
        sendMode: source.sendMode === 'backend' ? 'backend' : 'frontend',
        useImageBackendJobs: source.useImageBackendJobs === true,
        insecureTLS: source.insecureTLS === true,
        apiPresets: Array.isArray(source.apiPresets)
            ? source.apiPresets.map(normalizeApiPreset)
            : [],
        selectedApiPresetId: source.selectedApiPresetId == null
            ? OFFICIAL_API_PRESET_ID
            : String(source.selectedApiPresetId),
        selectedParamsPresetId: source.selectedParamsPresetId == null
            ? null
            : String(source.selectedParamsPresetId),
        paramsPresets: Array.isArray(source.paramsPresets)
            ? source.paramsPresets.map(normalizeParamsPreset)
            : [],
        vibeLibrary: normalizeVibeLibrary(source.vibeLibrary),
        requestDelay: {
            min: Number(rawDelay.min) > 0 ? Number(rawDelay.min) : DEFAULT_SETTINGS.requestDelay.min,
            max: Number(rawDelay.max) > 0 ? Number(rawDelay.max) : DEFAULT_SETTINGS.requestDelay.max,
        },
        timeout: Number(source.timeout) > 0 ? Number(source.timeout) : DEFAULT_SETTINGS.timeout,
        cacheDays: normalizeSharedCacheDays(source.cacheDays),
        useWorldInfo: source.useWorldInfo === true,
        characterTags: Array.isArray(source.characterTags) ? source.characterTags : [],
        autoLearnCharacters: source.autoLearnCharacters !== false,
        autoLearnMode: source.autoLearnMode,
        continuityEnabled: source.continuityEnabled !== false,
        ...normalizeContinuityLimits(source),
        overrideSize: String(source.overrideSize || 'default'),
        showFloorButton: source.showFloorButton !== false,
        showFloatingButton: source.showFloatingButton === true,
        advancedMode: true,
        promptPresets: Array.isArray(source.promptPresets)
            ? source.promptPresets.filter((preset) => preset && typeof preset === 'object')
            : [],
        selectedPromptPresetId: source.selectedPromptPresetId == null
            ? null
            : String(source.selectedPromptPresetId),
        _promptTemplateVersion: Number(source._promptTemplateVersion) || 0,
        _proPresetVersion: Number(source._proPresetVersion) || 0,
        _builtinPresetVersion: Number(source._builtinPresetVersion) || 0,
        worldbooks: {
            enabled: rawWorldbooks.enabled === true,
            uploadedBooks: Array.isArray(rawWorldbooks.uploadedBooks) ? rawWorldbooks.uploadedBooks : [],
            keywordFilterMode: rawWorldbooks.keywordFilterMode === 'all_active' ? 'all_active' : 'auto',
        },
        danbooruLocalDB: source.danbooruLocalDB === true,
        messageFilterRules: Array.isArray(source.messageFilterRules) ? source.messageFilterRules : [],
    };

    if (!merged.paramsPresets?.length) {
        const id1 = generateSlotId();
        const id2 = generateSlotId();
        merged.paramsPresets = [
            normalizeParamsPreset({ ...cloneSettingsObject(DEFAULT_PARAMS_PRESET), id: id1 }, 0),
            normalizeParamsPreset({ ...cloneSettingsObject(DEFAULT_PARAMS_PRESET_2), id: id2 }, 1),
        ];
        merged.selectedParamsPresetId = id1;
    }
    if (!merged.selectedParamsPresetId) merged.selectedParamsPresetId = merged.paramsPresets[0]?.id;
    if (!Number.isFinite(Number(merged.updatedAt))) merged.updatedAt = 0;

    merged.characterTags = (merged.characterTags || []).map(char => ({
        id: char.id || generateSlotId(),
        enabled: char.enabled !== false,
        name: char.name || '',
        aliases: char.aliases || [],
        type: char.type || 'girl',
        appearance: char.appearance || char.tags || '',
        negativeTags: char.negativeTags || '',
        danbooruTag: char.danbooruTag || '',
        outfits: normalizeNamedTagList(char.outfits || char.costumes || char.clothes || []),
        dynamicStates: normalizeNamedTagList(char.dynamicStates || []),
    }));

    merged.autoLearnCharacters = !!merged.autoLearnCharacters;
    merged.continuityEnabled = merged.continuityEnabled !== false;
    merged.danbooruLocalDB = !!merged.danbooruLocalDB;
    merged.autoLearnMode = ['new_only', 'auto_update'].includes(merged.autoLearnMode)
        ? merged.autoLearnMode : 'new_only';

    // 提示词预设存储实际值，不使用 null-means-default。
    if (!merged.promptPresets.length) {
        merged.promptPresets = createScenePlannerDefaultPresets(DEFAULT_PROMPT_CONFIG);
        merged.selectedPromptPresetId = merged.promptPresets[0].id;
    }
    merged.promptPresets = merged.promptPresets.map((preset, index) => {
        const isPov = isPovPromptPreset(preset.name);
        return {
            id: String(preset.id || `prompt-${Date.now()}-${index}`),
            name: String(preset.name || `提示词预设 ${index + 1}`),
            builtin: preset.builtin === true,
            topSystem: typeof preset.topSystem === 'string'
                ? preset.topSystem
                : (isPov ? DEFAULT_PROMPT_CONFIG.topSystemPov : DEFAULT_PROMPT_CONFIG.topSystem),
            sceneRules: typeof preset.sceneRules === 'string'
                ? preset.sceneRules
                : DEFAULT_PROMPT_CONFIG.sceneRules,
            modelGuideOverrides: normalizeNovelPromptGuideOverrides(preset.modelGuideOverrides),
        };
    });
    if (!merged.selectedPromptPresetId
        || !merged.promptPresets.some(preset => preset.id === merged.selectedPromptPresetId)) {
        // 仅「未选择/选择失效」时兜底：新用户与未选择者默认进阶预设，
        // 已明确选了常规预设的用户不受影响。
        const proPreset = merged.promptPresets.find(preset => preset.name === SCENE_PLANNER_PRESET_NAMES.pro);
        merged.selectedPromptPresetId = proPreset?.id || merged.promptPresets[0]?.id || null;
    }
    // ── 消息过滤规则规范化 ──
    if (!Array.isArray(merged.messageFilterRules)) merged.messageFilterRules = [];
    merged.messageFilterRules = merged.messageFilterRules
        .filter(r => r && typeof r === 'object')
        .map(r => ({ start: String(r.start || ''), end: String(r.end || '') }));

    // 官方预设也持久化在 apiPresets 中：缺失时用当前扁平字段创建它
    // （正好等于旧用户原本的官方值，key 不丢），并置顶渲染。
    if (!merged.apiPresets.some(preset => preset.id === OFFICIAL_API_PRESET_ID)) {
        merged.apiPresets.unshift({
            id: OFFICIAL_API_PRESET_ID,
            name: OFFICIAL_API_PRESET.name,
            apiKey: merged.apiKey,
            apiBaseUrl: merged.apiBaseUrl,
            sendMode: merged.sendMode,
            insecureTLS: merged.insecureTLS,
            useImageBackendJobs: merged.useImageBackendJobs,
        });
    }

    // selectedApiPresetId 必须是现存预设之一，否则回落到官方。
    if (!merged.apiPresets.some(preset => preset.id === merged.selectedApiPresetId)) {
        merged.selectedApiPresetId = OFFICIAL_API_PRESET_ID;
    }

    // 不变式：扁平字段恒等于当前选中预设的值（请求层唯一读取来源）。
    const activeApiPreset = merged.apiPresets.find(preset => preset.id === merged.selectedApiPresetId);
    if (activeApiPreset) applyApiPresetToFlatFields(merged, activeApiPreset);

    return merged;
}

async function loadSettings() {
    if (settingsLoaded && settingsCache) return settingsCache;

    try {
        const saved = await NovelDrawStorage.getStrict(SERVER_FILE_KEY, null);
        console.log('[NovelDraw] loadSettings from server: autoLearn=%s, advMode=%s',
            saved?.autoLearnCharacters, saved?.advancedMode);
        const promptUpgrade = migrateLegacyNovelPromptSettings(saved || {}, DEFAULT_PROMPT_CONFIG, PROMPT_TEMPLATE_VERSION);
        settingsCache = normalizeSettings(promptUpgrade.settings);

        if (!saved
            || saved.configVersion !== CONFIG_VERSION
            || Number(saved._promptTemplateVersion) !== PROMPT_TEMPLATE_VERSION
            || promptUpgrade.migrated
            // 旧数据里官方预设还不是持久化条目：一次性写回，之后再读即命中。
            || !Array.isArray(saved.apiPresets)
            || !saved.apiPresets.some(p => String(p?.id) === OFFICIAL_API_PRESET_ID)) {
            settingsCache.configVersion = CONFIG_VERSION;
            settingsCache.updatedAt = Date.now();
            const storageValue = mergeNovelDrawProviderSettingsIntoStorageRoot(saved, settingsCache);
            const savedMigration = await NovelDrawStorage.setAndSave(SERVER_FILE_KEY, storageValue, { silent: true });
            if (!savedMigration) throw new Error('默认设置保存失败');
        }
        settingsLoaded = true;
        if (saved && promptUpgrade.installed) {
            showToast(SCENE_PLANNER_PRESET_INSTALL_NOTICE, 'info', 8000);
        }
        if (saved && promptUpgrade.proAdded) {
            showToast('提示词预设列表已新增「进阶-构图强化」，可在提示词设置中切换；当前预设保持不变', 'info', 8000);
        }
        if (promptUpgrade.proRefreshed) {
            showToast('「进阶-构图强化」预设的规则已更新为新版', 'info', 8000);
        }
        if (promptUpgrade.proAppended) {
            showToast(`已追加内置新版预设「${PRO_PRESET_BUILTIN_NAME}」，你原来改过的副本保持不变，可在提示词设置中切换`, 'info', 8000);
        }
        if (promptUpgrade.upstreamPresetCount > 0) {
            const customNotice = promptUpgrade.customPresetCount > 0
                ? `；其中 ${promptUpgrade.customPresetCount} 个自定义预设的旧规则已保留，请在提示词设置中检查`
                : '';
            showToast(`已升级 ${promptUpgrade.upstreamPresetCount} 个旧版 NovelAI 提示词预设${customNotice}`, 'info', 7000);
        }
        return settingsCache;
    } catch (e) {
        console.error('[NovelDraw] 加载设置失败:', e);
        settingsCache = null;
        settingsLoaded = false;
        showToast('无法读取 NovelAI 配置，已禁止保存，请稍后重试', 'error', 5000);
        throw e;
    }
}

function getSettings() {
    if (!settingsCache) {
        console.warn('[NovelDraw] 设置未加载，使用默认值');
        settingsCache = normalizeSettings({});
    }
    // 防御性检查：确保提示词预设始终存在
    if (!settingsCache.promptPresets?.length) {
        console.warn('[NovelDraw] promptPresets 为空，重新创建');
        settingsCache.promptPresets = createScenePlannerDefaultPresets(DEFAULT_PROMPT_CONFIG);
        settingsCache.selectedPromptPresetId = settingsCache.promptPresets[0].id;
    }
    return settingsCache;
}

/**
 * NovelAI Provider 设置与共享画图设置共用同一存储根对象，但运行时所有共享字段
 * 必须从 draw-settings 的单一缓存读取，避免其他 Provider 保存后仍使用旧副本。
 */
function getRuntimeSettings() {
    const providerSettings = getSettings();
    const sharedSettings = getSharedDrawSettings();
    return {
        ...providerSettings,
        timeout: sharedSettings.timeout,
        cacheDays: sharedSettings.cacheDays,
        useWorldInfo: sharedSettings.useWorldInfo,
        plannerMaxRetries: sharedSettings.plannerMaxRetries,
        characterTags: sharedSettings.characterTags,
        characterGroups: sharedSettings.characterGroups,
        characterGroupPresets: sharedSettings.characterGroupPresets,
        characterGroupPresetApplied: sharedSettings.characterGroupPresetApplied,
        worldbooks: sharedSettings.worldbooks,
        danbooruLocalDB: sharedSettings.danbooruLocalDB,
        messageFilterRules: sharedSettings.messageFilterRules,
        imageTitleMode: sharedSettings.imageTitleMode,
        maxImages: sharedSettings.maxImages,
        easterEggEnabled: sharedSettings.easterEggEnabled,
        easterEggParamsPresetId: sharedSettings.easterEggParamsPresetId,
    };
}

function getGenerationSnapshot() {
    const settings = getSettings();
    const overrideSize = String(settings.overrideSize || 'default');
    return {
        fingerprint: {
            version: 1,
            overrideSize,
        },
        execution: Object.freeze({ overrideSize }),
    };
}

function cloneSettingsObject(obj) {
    if (typeof structuredClone === 'function') {
        return structuredClone(obj);
    }
    return JSON.parse(JSON.stringify(obj));
}

function saveSettings(s) {
    const next = normalizeSettings(s);
    next.updatedAt = Date.now();
    next.configVersion = CONFIG_VERSION;
    settingsCache = next;
    return next;
}

let settingsUpdateQueue = Promise.resolve();

async function persistSettingsNow(s, okText = '已保存', { notify = true, silent = false, target = '' } = {}) {
    if (!settingsLoaded) {
        console.error('[NovelDraw] 设置尚未成功加载，拒绝保存');
        if (notify) postStatus('error', '配置尚未成功加载，已禁止保存', target);
        return false;
    }
    const next = normalizeSettings(s);
    next.updatedAt = Date.now();
    next.configVersion = CONFIG_VERSION;
    const previous = settingsCache ? cloneSettingsObject(settingsCache) : null;

    console.log(
        '[NovelDraw] persistSettings:',
        okText,
        'autoLearn=%s advMode=%s mode=%s preset=%s size=%s',
        next.autoLearnCharacters,
        next.advancedMode,
        next.mode,
        next.selectedParamsPresetId,
        next.overrideSize,
    );

    try {
        // 先切到最新内存态，避免“刚保存立刻生成”仍读到旧 key / 旧参数。
        settingsCache = next;
        const ok = await NovelDrawStorage.updateAndSave((storageRoot) => {
            const latest = storageRoot[SERVER_FILE_KEY];
            storageRoot[SERVER_FILE_KEY] = mergeNovelDrawProviderSettingsIntoStorageRoot(latest, next);
        }, { silent });
        if (ok !== false) {
            if (notify) {
                postStatus('success', okText, target);
            }
            console.log('[NovelDraw] persistSettings: SUCCESS');
            return true;
        }

        if (notify) {
            postStatus('error', '保存失败', target);
        }
        settingsCache = previous;
        console.warn('[NovelDraw] persistSettings: FAILED without throw');
        return false;
    } catch (e) {
        console.error('[NovelDraw] persistSettings: FAILED', e);
        settingsCache = previous;
        if (notify) {
            postStatus('error', `保存失败：${e?.message || '网络异常'}`, target);
        }
        return false;
    }
}

function persistSettings(s, okText = '已保存', options = {}) {
    const update = () => persistSettingsNow(s, okText, options);
    const result = settingsUpdateQueue.then(update, update);
    settingsUpdateQueue = result.catch(() => {});
    return result;
}

async function runSettingsPersistentUpdate(mutator, okText, options) {
    if (!settingsLoaded) {
        console.error('[NovelDraw] 设置尚未成功加载，拒绝保存');
        if (options.notify !== false) postStatus('error', '配置尚未成功加载，已禁止保存', options.target || '');
        return false;
    }
    const { notify = true, silent = false, target = '' } = options;
    const previous = settingsCache ? cloneSettingsObject(settingsCache) : null;
    try {
        const ok = await NovelDrawStorage.updateAndSave(async (storageRoot) => {
            const latest = storageRoot[SERVER_FILE_KEY];
            const base = normalizeSettings(latest || getSettings());
            const draft = cloneSettingsObject(base);
            if (typeof mutator === 'function') {
                await mutator(draft);
            }
            const next = normalizeSettings(draft);
            next.updatedAt = Date.now();
            next.configVersion = CONFIG_VERSION;
            settingsCache = next;
            storageRoot[SERVER_FILE_KEY] = mergeNovelDrawProviderSettingsIntoStorageRoot(latest, next);
        }, { silent });
        if (ok !== false) {
            if (notify) postStatus('success', okText, target);
            return true;
        }
        settingsCache = previous;
        if (notify) postStatus('error', '保存失败', target);
        return false;
    } catch (error) {
        settingsCache = previous;
        console.error('[NovelDraw] 更新设置失败:', error);
        if (notify) postStatus('error', `保存失败：${error?.message || '配置写入失败'}`, target);
        return false;
    }
}

function updateSettingsPersistent(mutator, okText = '已保存', options = {}) {
    const update = () => runSettingsPersistentUpdate(mutator, okText, options);
    const result = settingsUpdateQueue.then(update, update);
    settingsUpdateQueue = result.catch(() => {});
    return result;
}

async function updateSharedSettingsPersistent(mutator, okText = '已保存', options = {}) {
    const { notify = true, silent = false, target = '' } = options;
    const ok = await updateSharedDrawSettingsPersistent(mutator, okText, {
        notify: false,
        silent,
    });
    if (notify) {
        postStatus(ok ? 'success' : 'error', ok ? okText : '保存失败', target);
    }
    return ok;
}

async function saveSettingsAndToast(s, okText = '已保存') {
    return persistSettings(s, okText);
}

function getActiveParamsPreset() {
    const s = getSettings();
    return s.paramsPresets.find(p => p.id === s.selectedParamsPresetId) || s.paramsPresets[0];
}

function getActivePromptPreset(s = getSettings()) {
    return s.promptPresets.find(p => p.id === s.selectedPromptPresetId) || s.promptPresets[0] || null;
}

function compactPromptGuideOverrides(value) {
    const overrides = normalizeNovelPromptGuideOverrides(value);
    for (const [guideId, content] of Object.entries(overrides)) {
        if (content === getLoadedTagGuideById(guideId)) delete overrides[guideId];
    }
    return overrides;
}

const NOVEL_QUICK_SIZE_OPTIONS = [
    { value: 'default', label: '跟随预设' },
    { value: 'auto', label: 'AI 自动（按构图）' },
    { value: '832x1216', label: '832 x 1216 竖图' },
    { value: '1216x832', label: '1216 x 832 横图' },
    { value: '1024x1024', label: '1024 x 1024 方图' },
    { value: '768x1280', label: '768 x 1280 大竖' },
    { value: '1280x768', label: '1280 x 768 大横' },
];

function getQuickSettings() {
    const settings = getSettings();
    const presets = (settings.paramsPresets || []).map((preset) => ({
        value: String(preset.id || ''),
        label: String(preset.name || '未命名'),
    })).filter((preset) => preset.value);
    return {
        provider: 'novelai',
        providerLabel: 'NovelAI',
        available: moduleInitialized,
        auto: settings.mode === 'auto',
        presets,
        selectedPresetId: String(settings.selectedParamsPresetId || presets[0]?.value || ''),
        sizeOptions: NOVEL_QUICK_SIZE_OPTIONS,
        selectedSize: String(settings.overrideSize || 'default'),
    };
}

async function updateQuickSettings(patch = {}) {
    const ok = await updateSettingsPersistent((settings) => {
        if (Object.prototype.hasOwnProperty.call(patch, 'selectedPresetId')) {
            settings.selectedParamsPresetId = String(patch.selectedPresetId || '');
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'selectedSize')) {
            settings.overrideSize = String(patch.selectedSize || 'default');
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'auto')) {
            settings.mode = patch.auto === true ? 'auto' : 'manual';
        }
    }, '快捷设置已保存', { notify: false, silent: false });
    if (!ok) {
        throw new Error('quick_settings_save_failed');
    }
    await notifySettingsUpdated();
    return getQuickSettings();
}

async function notifySettingsUpdated() {
    try {
        const { refreshPresetSelect, updateAllSizeSelects, updateAutoModeUI } = await import('./floating-panel.js');
        refreshPresetSelect?.();
        updateAllSizeSelects?.();
        updateAutoModeUI?.();
    } catch {}

    if (overlayCreated && frameReady) {
        try { await sendInitData(); } catch {}
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// JSZip
// ═══════════════════════════════════════════════════════════════════════════

async function loadMessagePackDecoder() {
    if (!messagePackDecoderPromise) {
        messagePackDecoderPromise = import('../../../../libs/msgpack.mjs')
            .then(module => {
                if (typeof module.decode !== 'function') {
                    throw new TypeError('MessagePack vendor 未导出 decode');
                }
                return module.decode;
            })
            .catch(error => {
                messagePackDecoderPromise = null;
                throw error;
            });
    }
    return messagePackDecoderPromise;
}

async function loadMessagePackDecoderForResponse(response, controller) {
    try {
        return await loadMessagePackDecoder();
    } catch (error) {
        await response.body?.cancel?.().catch(() => {});
        controller.abort();
        throw error;
    }
}

async function ensureJSZip() {
    if (window.JSZip) return window.JSZip;
    if (jsZipLoaded) {
        // 另一个调用者已发起加载 — 等待完成，但加超时防止无限挂起
        await new Promise((resolve, reject) => {
            let waited = 0;
            const c = setInterval(() => {
                if (window.JSZip) { clearInterval(c); resolve(); return; }
                waited += 50;
                if (waited > 15000) { clearInterval(c); reject(new NovelDrawError('JSZip 加载超时', ErrorType.NETWORK)); }
            }, 50);
        });
        return window.JSZip;
    }
    jsZipLoaded = true;
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
        s.onload = () => resolve(window.JSZip);
        s.onerror = () => { jsZipLoaded = false; reject(new NovelDrawError('JSZip 加载失败', ErrorType.NETWORK)); };
        document.head.appendChild(s);
    });
}

// ═══════════════════════════════════════════════════════════════════════════
// 角色检测与标签组装
// ═══════════════════════════════════════════════════════════════════════════

function normalizeNamedTagList(list = []) {
    return (Array.isArray(list) ? list : [])
        .map(item => ({
            name: String(item?.name || '').trim(),
            tags: String(item?.tags || '').trim(),
        }))
        .filter(item => item.name || item.tags);
}

// ── 角色自动学习 ─────────────────────────────────────────────

/** 通用/匿名角色名过滤：预编译为单一正则，避免每次调用迭代 30+ 个 pattern */
const GENERIC_NAME_REGEX = new RegExp([
    // 中文通用/匿名
    '(?:^未知)', '(?:^路人)', '(?:^路边)', '(?:^陌生)', '(?:^无名)', '(?:^某[个位])',
    '(?:^女[人性孩][A-Za-z0-9]?$)', '(?:^男[人性孩][A-Za-z0-9]?$)',
    '(?:^少[女男年][A-Za-z0-9]?$)', '(?:^大[叔妈姐哥][A-Za-z0-9]?$)',
    '(?:^老[人头大妇][A-Za-z0-9]?$)',
    '(?:^[女男人]$)',
    '(?:^角色[0-9A-Za-z]*$)', '(?:^人物[0-9A-Za-z]*$)',
    '(?:^配角)', '(?:^(?:NPC|mob))',
    '(?:^[男女][0-9]+$)',
    // 中文关系/职业称呼
    '(?:^[哥姐弟妹]$)',
    '(?:^(?:哥哥|姐姐|弟弟|妹妹|老师|学长|学姐|前辈|老板|店员|医生|护士|主人|奴隶|仆人)$)',
    // 日语称呼
    '(?:^(?:お[兄姉]ちゃん|先輩|先生|マスター|お嬢様|ご主人様)$)',
    // 英文通用
    '(?:^(?:faceless|unnamed|unknown|random|stranger|passerby|bystander))',
    '(?:^(?:girl|boy|woman|man|person|male|female)\\s*[A-Za-z0-9]?$)',
    // 英文关系/职业称呼
    '(?:^(?:teacher|master|boss|doctor|nurse|brother|sister|senpai|sensei)$)',
].join('|'), 'i');

// 已有角色补字段的学习规则（auto_update 模式）：从 autoLearnFromTasks 抽出，
// 供学习阶段和“写回时合并到最新角色库”共用。对传入角色就地修改，返回是否有改动。
function fillExistingCharacterFromCandidate(found, char) {
    let updated = false;
    if (!found.appearance && char.appear) {
        found.appearance = char.appear;
        updated = true;
    }
    // 仅在外貌仍为空时更新 type（已有外貌说明角色已配置，不应覆盖 type）
    if (!found.appearance && char.type && found.type !== char.type) {
        found.type = char.type;
        updated = true;
    }
    if (!found.danbooruTag && char.danbooru) {
        found.danbooruTag = char.danbooru;
        updated = true;
    }
    // 本地 DB 自动匹配 danbooruTag（auto_update 模式）
    if (!found.danbooruTag && isDanbooruDBLoaded()) {
        const matches = searchLocalDanbooru(found.name, 1);
        if (matches.length) { found.danbooruTag = matches[0].name; updated = true; }
    }
    return updated;
}

function isGenericCharName(name) {
    if (!name || name.trim().length <= 1) return true;
    return GENERIC_NAME_REGEX.test(name.trim());
}

function autoLearnFromTasks(tasks, settings) {
    const result = { newChars: [], updatedChars: [], ops: [] };
    if (!tasks?.length) return result;

    // 收集所有有 type 或 appear 的角色（LLM 认定的未知角色）
    const charMap = new Map();
    for (const task of tasks) {
        for (const char of (task.chars || [])) {
            if (!char.name || (!char.type && !char.appear)) continue;
            if (isGenericCharName(char.name)) continue; // 跳过通用/匿名名字
            // 自动剔除 faceless 相关 tag，保留其余外貌（用户可手动添加 faceless）
            if (char.appear) char.appear = char.appear.replace(/\b\S*faceless\S*\b/gi, '').replace(/,\s*,/g, ',').replace(/^\s*,|,\s*$/g, '').trim();
            const key = char.name.toLowerCase();
            const existing = charMap.get(key);
            if (!existing || countFields(char) > countFields(existing)) {
                charMap.set(key, char);
            }
        }
    }

    if (!charMap.size) return result;

    const knownTags = settings.characterTags || [];
    const mode = settings.autoLearnMode || 'new_only';

    for (const [, char] of charMap) {
        const match = resolveAutoLearnCharacter(char, knownTags);
        if (match.action === 'skip') continue;
        const found = match.character;

        if (match.action === 'create') {
            const newChar = {
                id: generateSlotId(),
                enabled: true,
                name: char.name,
                aliases: [],
                type: char.type,
                appearance: char.appear || '',
                negativeTags: '',
                danbooruTag: char.danbooru || '',
                outfits: [],
                dynamicStates: [],
            };
            // 本地 DB 自动匹配 danbooruTag
            if (isDanbooruDBLoaded() && !newChar.danbooruTag) {
                const matches = searchLocalDanbooru(char.name, 1);
                if (matches.length) newChar.danbooruTag = matches[0].name;
            }
            knownTags.push(newChar);
            result.newChars.push(char.name);
            result.ops.push(buildAutoLearnCreateOp(newChar, { candidate: char }));
        } else if (mode === 'auto_update') {
            const before = snapshotAutoLearnFields(found);
            if (fillExistingCharacterFromCandidate(found, char)) {
                result.updatedChars.push(found.name);
                const op = buildAutoLearnUpdateOp(found, before);
                if (op) result.ops.push(op);
            }
        }
    }

    settings.characterTags = knownTags;
    return result;
}

function countFields(char) {
    return ['type', 'appear', 'costume', 'action', 'interact', 'danbooru']
        .filter(f => char[f]).length;
}

// ═══════════════════════════════════════════════════════════════════════════
// Danbooru 工具函数
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// NovelAI API
// ═══════════════════════════════════════════════════════════════════════════

// 后端发送：前端负责解析完整端点，ST server plugin 只代发并返回 base64。
async function generateViaBackend({ url, legacyBaseUrl, apiKey, insecure, payload, signal, timeout, attempt }) {
    let res;
    try {
        const request = endpoint => {
            const body = JSON.stringify({ url: endpoint === NAI_BACKEND_GENERATE ? legacyBaseUrl : url,
                key: apiKey, insecure: !!insecure, payload, timeout });
            attempt.submit();
            return fetch(endpoint, {
                method: 'POST',
                headers: getRequestHeaders(),
                signal,
                body,
            });
        };
        res = await request(NAI_BACKEND_GENERATE_V2);
        // Compatibility with the upstream-released v1.0.1 server plugin.
        // Remove this fallback when that public backend API is retired.
        if (res.status === 404) {
            await res.body?.cancel?.().catch(() => {});
            res = await request(NAI_BACKEND_GENERATE);
        }
    } catch (e) {
        if (e?.name === 'AbortError') throw e;
        throw new NovelDrawError('后端代发失败（未安装 littlewhitebox-server 插件或 SillyTavern 未开启 server plugins）', ErrorType.NETWORK);
    }
    if (res.status === 404) {
        throw imageHttpFailure(new NovelDrawError('后端端点不存在：请安装 plugins/littlewhitebox-server 并在 config.yaml 开启 enableServerPlugins 后重启酒馆', ErrorType.NETWORK), 404);
    }
    if (!res.ok) {
        throw parseApiError(res.status, await res.text().catch(() => ''));
    }
    const data = await res.json().catch(() => null);
    if (!data || typeof data !== 'object' || data.ok !== true) {
        const status = data?.status;
        const msg = data?.error || '后端生图失败';
        if (status) throw parseApiError(status, msg);
        if (data?.code === 'timeout') throw new NovelDrawError('请求超时', ErrorType.TIMEOUT);
        throw new NovelDrawError(msg, ErrorType.UNKNOWN);
    }
    if (typeof data.base64 !== 'string' || data.base64.length === 0) {
        throw new NovelDrawError('后端返回的图片格式无效', ErrorType.PARSE);
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(data.mime)) {
        throw new NovelDrawError('后端返回的图片类型无效', ErrorType.PARSE);
    }
    return formatImageBase64(data.base64, data.mime);
}

async function generateV5ViaBackend({ url, apiKey, insecure, payload, signal, timeout, attempt }) {
    let response;
    try {
        const body = JSON.stringify({ url, key: apiKey, insecure: !!insecure, payload, timeout });
        attempt.submit();
        response = await fetch(NAI_BACKEND_GENERATE_STREAM, {
            method: 'POST',
            headers: getRequestHeaders(),
            signal,
            body,
        });
    } catch (error) {
        if (error?.name === 'AbortError') throw error;
        throw new NovelDrawError('V5 后端代发失败，请检查 littlewhitebox-server 插件', ErrorType.NETWORK);
    }
    if (response.status === 404) {
        throw imageHttpFailure(new NovelDrawError(
            `V5 后端端点不存在：请安装当前 littlewhitebox-server（兼容后端最低 v${NAI_BACKEND_V5_MIN_VERSION}）`,
            ErrorType.NETWORK,
        ), 404);
    }
    if (!response.ok) {
        throw parseApiError(response.status, await readNovelV5ErrorText(response), ErrorType.PROVIDER);
    }
    return response;
}

function imageBytesToBase64(bytes, mime = 'image/png') {
    let binary = '';
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    }
    return formatImageBase64(btoa(binary), mime);
}

async function testApiConnection(apiKey, baseUrl, opts = {}) {
    if (!apiKey) throw new NovelDrawError('请填写 API Key', ErrorType.AUTH);
    const settings = getRuntimeSettings();
    const sendMode = opts.sendMode || settings.sendMode || 'frontend';
    const insecure = opts.insecure ?? settings.insecureTLS === true;
    const resolvedBase = baseUrl ?? settings.apiBaseUrl;
    const timeout = (opts.timeout > 0)
        ? opts.timeout
        : (settings.timeout > 0 ? settings.timeout : DEFAULT_SETTINGS.timeout);
    const model = String(
        opts.model || getActiveParamsPreset()?.params?.model || DEFAULT_PARAMS_PRESET.params.model,
    ).trim();
    let probe;
    let apiUrl;
    try {
        probe = buildNovelAIConnectionProbe(resolvedBase, model);
        apiUrl = sendMode === 'backend'
            ? resolveNovelAIBackendImageApi(resolvedBase, probe.transport, globalThis.location?.href)
            : probe.url;
    } catch (error) {
        throw handleFetchError(error);
    }
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), timeout);

    try {
        // 后端发送模式：前端提供最终端点与探针报文，server plugin 只负责传输。
        if (sendMode === 'backend') {
            if (probe.multipart) {
                await assertV5BackendCapability(controller.signal);
            }
            const request = endpoint => fetch(endpoint, {
                method: 'POST',
                headers: getRequestHeaders(),
                signal: controller.signal,
                body: JSON.stringify({
                    url: endpoint === NAI_BACKEND_TEST ? (resolvedBase || '') : apiUrl,
                    key: apiKey,
                    insecure: !!insecure,
                    timeout,
                    payload: probe.payload,
                    multipart: probe.multipart,
                }),
            });
            let res = await request(NAI_BACKEND_TEST_V2);
            // V5 never falls back to the test-line v1.1 protocol. Legacy models retain
            // the released v1.0.1 connection probe until that backend API is retired.
            if (!probe.multipart && res.status === 404) {
                await res.body?.cancel?.().catch(() => {});
                res = await request(NAI_BACKEND_TEST);
            }
            if (res.status === 404) throw new NovelDrawError('后端端点不存在：请安装 plugins/littlewhitebox-server 并开启 enableServerPlugins 后重启酒馆', ErrorType.NETWORK);
            const data = await res.json().catch(() => null);
            if (data?.ok === true) return { success: true };
            if (data?.status === 401) throw new NovelDrawError('API Key 无效', ErrorType.AUTH);
            if (data?.code === 'timeout') throw new NovelDrawError('请求超时', ErrorType.TIMEOUT);
            throw new NovelDrawError(data?.error || `返回: ${res.status}`, ErrorType.NETWORK);
        }

        // 前端直连模式。
        const body = probe.multipart ? new FormData() : JSON.stringify(probe.payload);
        if (probe.multipart) {
            body.append('request', new Blob([JSON.stringify(probe.payload)], { type: 'application/json' }), 'blob');
        }
        const res = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                ...(!probe.multipart ? { 'Content-Type': 'application/json' } : {}),
            },
            body,
            signal: controller.signal,
        });
        if (res.status === 401) throw new NovelDrawError('API Key 无效', ErrorType.AUTH);
        if (res.status === 400 || res.status === 402 || res.ok) {
            await res.body?.cancel?.().catch(() => {});
            return { success: true };
        }
        throw new NovelDrawError(`返回: ${res.status}`, ErrorType.NETWORK);
    } catch (error) {
        throw handleFetchError(error);
    } finally {
        clearTimeout(tid);
    }
}

function createNovelRequestSeed(params = {}) {
    const model = String(params.model ?? DEFAULT_PARAMS_PRESET.params.model).trim();
    const rawSeed = params.seed;
    if (isNovelV5Model(model)) {
        if (rawSeed !== undefined && Number(rawSeed) !== -1) return rawSeed;
    } else if (Number(rawSeed) >= 0) {
        return rawSeed;
    }
    return Math.floor(Math.random() * (MAX_SEED + 1));
}

// ═══════════════════════════════════════════════════════════════════════════
// 彩蛋专用画师串预设：彩蛋任务（kind = easter_egg）改用该预设的画师串/参数/Vibe
// ═══════════════════════════════════════════════════════════════════════════

function resolveEasterEggPreset(settings) {
    const id = String(settings.easterEggParamsPresetId || '').trim();
    if (!id) return null;
    return (settings.paramsPresets || []).find(p => p.id === id) || null;
}

// 返回彩蛋任务的专用预设覆盖（按任务 kind 匹配，不依赖位置，后端 Draw Run 同样生效）；
// 未配置专用预设 / 与正文同预设时返回空壳。tasks 缺省时（如后端模式规划前）仍返回覆盖块，
// 供规划完成后由编译层按 kind 命中；eggIndex 仅用于前端种子定位。
// skipVibes 对应手动槽位模式：与正文预设一样延迟到逐张生成时再取 Vibe。
async function buildEasterEggTaskOverrides({ settings, tasks = null, preset, signal, skipVibes = false }) {
    const empty = { eggIndex: -1, eggOverride: null, eggPreset: null, eggVibeNames: '', eggSeed: null };
    const eggIndex = Array.isArray(tasks)
        ? tasks.findIndex(task => task?.kind === EASTER_EGG_TASK_KIND)
        : -1;
    const eggPreset = resolveEasterEggPreset(settings);
    if (!eggPreset || eggPreset.id === preset?.id) return empty;

    const eggVibeReferences = skipVibes
        ? []
        : await ensurePresetVibeReady(settings, eggPreset, { signal });
    // 尺寸跟随逻辑与正文一致：悬浮窗显式选择优先，否则用彩蛋预设自身的尺寸模式
    const globalSizeOverride = String(settings.overrideSize || 'default');
    return {
        eggIndex,
        eggPreset,
        eggVibeNames: eggVibeReferences.map(v => v.name).filter(Boolean).join('、'),
        eggSeed: (() => {
            const raw = Number(eggPreset.params?.seed);
            return Number.isInteger(raw) && raw >= 0 ? raw : null;
        })(),
        eggOverride: {
            positivePrefix: eggPreset.positivePrefix || '',
            negativePrefix: eggPreset.negativePrefix || '',
            params: { ...DEFAULT_PARAMS_PRESET.params, ...(eggPreset.params || {}) },
            vibeReferences: eggVibeReferences,
            overrideSize: globalSizeOverride !== 'default'
                ? globalSizeOverride
                : (eggPreset.overrideSize === 'auto' ? 'auto' : 'default'),
        },
    };
}

// 把彩蛋覆盖写进 recipe：kind 匹配的覆盖块 + 独立种子（彩蛋预设固定种子时用它，否则随机）
function applyEasterEggOverridesToRecipe(recipe, eggExtras) {
    if (!recipe || eggExtras.eggIndex < 0 || !eggExtras.eggOverride) return recipe;
    recipe.easterEggOverride = eggExtras.eggOverride;
    if (Array.isArray(recipe.seeds) && eggExtras.eggIndex < recipe.seeds.length) {
        recipe.seeds[eggExtras.eggIndex] = eggExtras.eggSeed != null
            ? eggExtras.eggSeed
            : Math.floor(Math.random() * (MAX_SEED + 1));
    }
    return recipe;
}

export function createNovelGenerationRecipe({
    settings = getSettings(),
    preset = getActiveParamsPreset(),
    itemCount = 0,
    vibeReferences = [],
    resolveForBackend,
} = {}) {
    if (typeof resolveForBackend !== 'boolean') {
        throw new TypeError('NovelAI generationRecipe 必须明确指定请求由浏览器还是后端发送');
    }
    const params = { ...DEFAULT_PARAMS_PRESET.params, ...(preset?.params || {}) };
    return {
        apiBaseUrl: String(settings.apiBaseUrl || '').trim(),
        apiKey: String(settings.apiKey || '').trim(),
        insecureTLS: settings.insecureTLS === true,
        timeout: Number(settings.timeout) || DEFAULT_SETTINGS.timeout,
        requestDelay: {
            min: Number(settings.requestDelay?.min) || DEFAULT_SETTINGS.requestDelay.min,
            max: Number(settings.requestDelay?.max) || DEFAULT_SETTINGS.requestDelay.max,
        },
        overrideSize: (() => {
            // 悬浮囊显式选择（含显式 AI 自动）优先；选「跟随预设」时回落预设自身的尺寸模式。
            const globalOverride = String(settings.overrideSize || 'default');
            if (globalOverride !== 'default') return globalOverride;
            return preset?.overrideSize === 'auto' ? 'auto' : 'default';
        })(),
        baseHref: globalThis.location?.href,
        resolveForBackend: resolveForBackend === true,
        params: cloneSettingsObject(params),
        positivePrefix: preset?.positivePrefix || '',
        negativePrefix: preset?.negativePrefix || '',
        vibeReferences: Array.isArray(vibeReferences) ? cloneSettingsObject(vibeReferences) : [],
        knownCharacters: cloneSettingsObject(settings.characterTags || []),
        autoLearnEnabled: settings.autoLearnCharacters === true,
        autoLearnMode: ['new_only', 'auto_update'].includes(settings.autoLearnMode)
            ? settings.autoLearnMode
            : 'new_only',
        continuityEnabled: settings.continuityEnabled !== false,
        seeds: Array.from(
            { length: Math.max(0, Math.floor(Number(itemCount) || 0)) },
            () => createNovelRequestSeed(params),
        ),
    };
}

function prepareNovelImageRequest(
    request,
    requestConfig,
    seed = createNovelRequestSeed(request.params),
    resolveForBackend = requestConfig.sendMode === 'backend',
) {
    try {
        return compileNovelImageRequest(request, {
            apiBaseUrl: requestConfig.apiBaseUrl,
            overrideSize: requestConfig.overrideSize,
            defaultParams: DEFAULT_PARAMS_PRESET.params,
            resolveForBackend,
            baseHref: globalThis.location?.href,
        }, seed);
    } catch (error) {
        throw handleFetchError(error);
    }
}

async function executePreparedNovelRequest(prepared, requestConfig, signal) {
    const attempt = createImageRequestAttempt();
    const controller = new AbortController();
    const forwardAbort = () => controller.abort();
    signal?.addEventListener('abort', forwardAbort, { once: true });
    if (signal?.aborted) forwardAbort();
    const timeoutId = setTimeout(() => controller.abort(), requestConfig.timeout);
    const startedAt = Date.now();

    try {
        if (signal?.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
        if (requestConfig.sendMode === 'backend') {
            if (prepared.isV5) {
                await assertV5BackendCapability(controller.signal);
                const response = await generateV5ViaBackend({
                    attempt,
                    url: prepared.apiUrl,
                    apiKey: requestConfig.apiKey,
                    insecure: requestConfig.insecureTLS,
                    payload: prepared.payload,
                    signal: controller.signal,
                    timeout: requestConfig.timeout,
                });
                const decodeMessagePack = await loadMessagePackDecoderForResponse(response, controller);
                const { bytes: v5Bytes, mime: v5Mime } = await readNovelV5FinalImage(response, {
                    decode: decodeMessagePack,
                    signal: controller.signal,
                });
                console.log(`[NovelDraw] V5 完成(后端) ${Date.now() - startedAt}ms`);
                return imageBytesToBase64(v5Bytes, v5Mime);
            }
            const base64 = await generateViaBackend({
                attempt,
                url: prepared.apiUrl,
                legacyBaseUrl: prepared.legacyBaseUrl,
                apiKey: requestConfig.apiKey,
                insecure: requestConfig.insecureTLS,
                payload: prepared.payload,
                signal: controller.signal,
                timeout: requestConfig.timeout,
            });
            console.log(`[NovelDraw] 完成(后端) ${Date.now() - startedAt}ms`);
            return base64;
        }

        const body = prepared.isV5 ? new FormData() : JSON.stringify(prepared.payload);
        if (prepared.isV5) {
            body.append('request', new Blob([JSON.stringify(prepared.payload)], { type: 'application/json' }), 'blob');
        }
        attempt.submit();
        const response = await fetch(prepared.apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${requestConfig.apiKey}`,
                ...(!prepared.isV5 ? { 'Content-Type': 'application/json' } : {}),
            },
            signal: controller.signal,
            body,
        });
        if (!response.ok) {
            const errorText = prepared.isV5
                ? await readNovelV5ErrorText(response)
                : await response.text().catch(() => '');
            throw parseApiError(response.status, errorText, prepared.isV5 ? ErrorType.PROVIDER : ErrorType.UNKNOWN);
        }
        if (prepared.isV5) {
            const decodeMessagePack = await loadMessagePackDecoderForResponse(response, controller);
            const { bytes: v5Bytes, mime: v5Mime } = await readNovelV5FinalImage(response, {
                decode: decodeMessagePack,
                signal: controller.signal,
            });
            console.log(`[NovelDraw] V5 完成 ${Date.now() - startedAt}ms`);
            return imageBytesToBase64(v5Bytes, v5Mime);
        }
        const responseData = await readImageResponse(response, controller.signal);
        const base64 = await extractImageFromResponse(responseData, ensureJSZip, controller.signal);
        console.log(`[NovelDraw] 完成 ${Date.now() - startedAt}ms`);
        return base64;
    } catch (error) {
        throw attempt.failure(handleFetchError(error));
    } finally {
        clearTimeout(timeoutId);
        signal?.removeEventListener('abort', forwardAbort);
    }
}

export { decodeNovelBackendJobResult };

function backendItemError(item) {
    // alreadyDelivered 的项是成功事实（早先已交付并 ACK 过），必须从画廊恢复而不是报错。
    if (item.alreadyDelivered === true) return null;
    if (item.state === 'cancelled') return new NovelDrawError('已取消', ErrorType.ABORTED);
    if (item.error?.code === 'timeout') return new NovelDrawError('请求超时', ErrorType.TIMEOUT);
    if (Number.isInteger(item.error?.status)) {
        return parseApiError(item.error.status, item.error.message || '');
    }
    return new NovelDrawError(item.error?.message || '后端生图失败', ErrorType.UNKNOWN);
}

async function runNovelImageBatch({
    requests,
    compiledBatch,
    generationConfig,
    signal,
    backendCancelSignal,
    recoverable,
    monitorGeneration,
    queueBatch,
    onStateChange,
    onItemReady,
    onItemSettled,
    onItemStarting,
}) {
    if (!Array.isArray(requests) || requests.length === 0) return { mode: 'empty', outcomes: [] };
    const settings = getRuntimeSettings();
    const requestConfig = snapshotNovelRequestConfig(settings, generationConfig, DEFAULT_SETTINGS.timeout);
    const transportMode = recoverable ? resolveNovelImageTransport(requestConfig) : requestConfig.sendMode;
    if (!requestConfig.apiKey) throw new NovelDrawError('请先配置 API Key', ErrorType.AUTH);
    if (signal?.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
    const prepared = compiledBatch
        ? compiledBatch.items.map(item => ({
            apiUrl: item.request.url,
            legacyBaseUrl: requestConfig.apiBaseUrl,
            payload: item.request.payload,
            transport: item.request.transport,
            isV5: item.request.transport === 'msgpack-stream',
        }))
        : requests.map(request => (
            prepareNovelImageRequest(
                request,
                requestConfig,
                request.seed,
                transportMode !== 'frontend',
            )
        ));
    const outcomes = new Array(prepared.length);
    const signalOwner = generationJobSignals.get(signal);
    const effectiveCancelSignal = backendCancelSignal || signalOwner?.backendCancel.signal || signal;
    const detachScope = transportMode === 'backend-job'
        ? backendJobMonitors.createScope(
            effectiveCancelSignal === signal ? null : signal,
            monitorGeneration ?? backendJobMonitors.captureGeneration(),
        )
        : null;

    if (transportMode !== 'frontend') {
        let backendStatus;
        try {
            backendStatus = await checkBackendPluginStatus({ signal });
        } catch (error) {
            detachScope?.dispose();
            if (signal?.aborted || error?.name === 'AbortError') {
                throw new NovelDrawError('已取消', ErrorType.ABORTED);
            }
            throw handleFetchError(error);
        }
        if (!backendStatus.ready) {
            detachScope?.dispose();
            throw new NovelDrawError('NovelAI 后端插件状态探测失败，请检查插件安装和网络连接', ErrorType.NETWORK);
        }
        if (transportMode === 'backend-job') {
            if (!hasImageBackendJobsCapability(backendStatus)) {
                detachScope.dispose();
                throw new NovelDrawError(
                    '小白X后台批量任务不可用。请安装并启动当前 littlewhitebox-server，或关闭此选项后继续使用逐张后端发送。',
                    ErrorType.NETWORK,
                );
            }
            if (prepared.some(item => item.isV5) && !hasNovelV5FinalImageCapability(backendStatus)) {
                detachScope.dispose();
                throw new NovelDrawError(
                    '当前后端插件仍会把 NovelAI V5 原始流交给浏览器。请安装并启动当前 littlewhitebox-server，或关闭“小白X后台任务”。',
                    ErrorType.NETWORK,
                );
            }
            const backendRequest = compiledBatch
                ? {
                    provider: compiledBatch.provider,
                    context: compiledBatch.context,
                    delay: compiledBatch.delay,
                    items: compiledBatch.items,
                }
                : {
                    provider: 'novelai',
                    context: {
                        key: requestConfig.apiKey,
                        insecure: requestConfig.insecureTLS,
                    },
                    delay: {
                        min: Number(settings.requestDelay?.min) || DEFAULT_SETTINGS.requestDelay.min,
                        max: Number(settings.requestDelay?.max) || DEFAULT_SETTINGS.requestDelay.max,
                    },
                    items: prepared.map(item => ({
                        request: {
                            transport: item.transport,
                            url: item.apiUrl,
                            payload: item.payload,
                        },
                        timeout: requestConfig.timeout,
                    })),
                };
            const backendHandlers = {
                // 只有用户亲手取消才允许传导到后端；前端的其它停手理由都不能删掉
                // 一个已经在跑、已经付过钱的任务。没提供就退回本地信号（画廊等一次性调用）。
                cancelSignal: effectiveCancelSignal,
                detachSignal: detachScope.signal,
                onStateChange: (state, data) => reportImageBackendJobState(onStateChange, state, data),
                onItemReady: async ({ kind, response, ...details }) => {
                    const base64 = await decodeNovelBackendJobResult({ response, kind });
                    await onItemReady?.({ ...details, base64 });
                    outcomes[details.index] = { state: 'ready', base64 };
                },
                onItemSettled: async (item) => {
                    // 早先已交付并 ACK 过的项是成功事实，绝不能触发失败 UI；
                    // 它由恢复流程按记录的 imgId 从画廊还原。
                    if (item.alreadyDelivered === true) {
                        outcomes[item.index] = { state: 'consumed' };
                        return;
                    }
                    const error = item.source === 'frontend' ? item.error : backendItemError(item);
                    outcomes[item.index] = { state: item.state, error };
                    await onItemSettled?.({ ...item, error });
                },
            };
            let runResult;
            try {
                // 提供了恢复计划就走可恢复提交：先落交付日志、再 CAS 持久化占位符、
                // 复核租约、最后才 POST。缺了这套顺序，刷新回来就再也认不回这批图。
                runResult = await submitRecoverableImageJob({
                    client: imageBackendJobsClient,
                    provider: 'novelai',
                    request: backendRequest,
                    plan: recoverable.plan,
                    commitPlacements: recoverable.commitPlacements,
                    settlePlacements: recoverable.settlePlacements,
                    resolveSettlement: recoverable.resolveSettlement,
                    afterForget: recoverable.afterForget,
                    ...backendHandlers,
                });
            } catch (error) {
                if (error?.detached === true || error?.code === 'PENDING_JOB_LEASE_LOST') throw error;
                if (signal?.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
                if (error instanceof ImageBackendJobsError) {
                    const normalized = new NovelDrawError(
                        error.message,
                        error.status === 429 ? ErrorType.BUSY : ErrorType.NETWORK,
                    );
                    normalized.cause = error;
                    normalized.status = error.status;
                    normalized.code = error.code;
                    normalized.detached = error.detached === true;
                    throw normalized;
                }
                throw handleFetchError(error);
            } finally {
                detachScope.dispose();
            }
            return { mode: 'backend-job', outcomes, job: runResult.job, aborted: runResult.abortRequested };
        }

        const message = '当前使用逐张后端发送（后台批量任务未开启）';
        onStateChange?.('backend_legacy', { message });
    }

    for (let index = 0; index < prepared.length; index++) {
        if (signal?.aborted) {
            for (let pending = index; pending < prepared.length; pending++) {
                const error = new NovelDrawError('已取消', ErrorType.ABORTED);
                outcomes[pending] = { state: 'cancelled', error };
                await onItemSettled?.({ index: pending, state: 'cancelled', error, source: 'frontend' });
            }
            break;
        }
        try {
            const base64 = await enqueueImageRequest(
                () => requestNovelImageWithRetry({
                    request: async () => {
                        if (await onItemStarting?.({ index }) === false) return null;
                        return executePreparedNovelRequest(prepared[index], requestConfig, signal);
                    },
                    sendMode: requestConfig.sendMode,
                    signal,
                    // 429 是限速：等一个请求间隔再试，别把队列抖动直接报成失败。
                    retryDelayMs: randomDelay(settings.requestDelay?.min, settings.requestDelay?.max),
                }),
                {
                    signal,
                    batchKey: queueBatch,
                    onQueued: data => onStateChange?.('queued', { current: index + 1, total: prepared.length, ...data }),
                    onStart: () => onStateChange?.('progress', { current: index + 1, total: prepared.length }),
                    onCooldown: data => {
                        if (index + 1 >= prepared.length) return;
                        onStateChange?.('cooldown', {
                            duration: data.duration,
                            cooldownUntil: Date.now() + data.duration,
                            nextIndex: index + 2,
                            total: prepared.length,
                        });
                    },
                },
            );
            if (base64 === null) continue;
            await onItemReady?.({ index, base64 });
            outcomes[index] = { state: 'ready', base64 };
        } catch (error) {
            const normalized = handleFetchError(error);
            const state = signal?.aborted ? 'cancelled' : 'failed';
            outcomes[index] = { state, error: normalized };
            await onItemSettled?.({ index, state, error: normalized, source: 'frontend' });
        }
    }
    return { mode: requestConfig.sendMode, outcomes, aborted: signal?.aborted === true };
}

async function generateNovelImage({ scene, characterPrompts, negativePrompt, params, vibeReferences = [], generationConfig, signal, queueBatch, onQueueStateChange }) {
    let image = null;
    let failure = null;
    const monitorGeneration = backendJobMonitors.captureGeneration();
    await runNovelImageBatch({
        requests: [{ scene, characterPrompts, negativePrompt, params, vibeReferences }],
        generationConfig,
        signal,
        monitorGeneration,
        queueBatch,
        onStateChange: (state, data) => {
            if (state === 'progress') onQueueStateChange?.('start', data);
            else onQueueStateChange?.(state, data);
        },
        onItemReady: ({ base64 }) => { image = base64; },
        onItemSettled: ({ error }) => { failure = error; },
    });
    if (image) return image;
    throw failure || new NovelDrawError('NovelAI 未返回图片', ErrorType.UNKNOWN);
}

// ═══════════════════════════════════════════════════════════════════════════
// 图片渲染
// ═══════════════════════════════════════════════════════════════════════════



function setImageState(container, state) {
    container.dataset.state = state;
    const imgEl = container.querySelector('img');
    const menuWrap = container.querySelector('.xb-nd-menu-wrap');
    const isBusy = state === ImageState.SAVING || state === ImageState.REFRESHING;

    if (imgEl) imgEl.style.opacity = isBusy ? '0.5' : '';
    if (menuWrap) {
        menuWrap.style.pointerEvents = isBusy ? 'none' : '';
        menuWrap.style.opacity = isBusy ? '0.3' : '';
    }
    const dropdown = container.querySelector('.xb-nd-dropdown');
    if (dropdown) {
        const saveItem = dropdown.querySelector('[data-action="save-image"]');
        if (state === ImageState.PREVIEW && !saveItem) {
            dropdown.insertAdjacentHTML('afterbegin', `<button data-action="save-image" title="保存到服务器">💾</button>`);
        } else if (state !== ImageState.PREVIEW && saveItem) {
            saveItem.remove();
        }
    }

    container.querySelector('.xb-nd-indicator')?.remove();
    if (state === ImageState.SAVING) container.insertAdjacentHTML('afterbegin', '<div class="xb-nd-indicator">💾 保存中...</div>');
    else if (state === ImageState.REFRESHING) container.insertAdjacentHTML('afterbegin', '<div class="xb-nd-indicator"><i class="fa-solid fa-rotate" aria-hidden="true"></i> 生成中...</div>');
}

// ═══════════════════════════════════════════════════════════════════════════
// 图片导航
// ═══════════════════════════════════════════════════════════════════════════

async function navigateToImage(container, targetIndex) {
    const slotId = container.dataset.slotId;
    const historyCount = parseInt(container.dataset.historyCount) || 1;
    const currentIndex = parseInt(container.dataset.currentIndex) || 0;

    if (targetIndex < 0 || targetIndex >= historyCount || targetIndex === currentIndex) return;

    const previews = await getPreviewsBySlot(slotId);
    const successPreviews = previews.filter(hasPreviewImage);
    if (targetIndex >= successPreviews.length) return;

    const targetPreview = successPreviews[targetIndex];
    if (!targetPreview) return;

    const imgEl = container.querySelector('.xb-nd-img-wrap > img');
    if (!imgEl) return;

    const direction = targetIndex > currentIndex ? 'left' : 'right';
    imgEl.classList.add(`sliding-${direction}`);
    setTimeout(() => {
        void preloadPreviewDisplayUrl(targetPreview).catch(() => false);
    }, 0);

    await new Promise(r => setTimeout(r, 200));

    const newUrl = getPreviewDisplayUrl(targetPreview);
    imgEl.src = newUrl;
    container.dataset.imgId = targetPreview.imgId;
    container.dataset.tags = escapeHtml(targetPreview.tags || '');
    container.dataset.positive = escapeHtml(targetPreview.positive || '');
    syncImageTitleElements(container, targetPreview.title || '');
    container.dataset.currentIndex = targetIndex;

    setImageState(container, targetPreview.savedUrl ? ImageState.SAVED : ImageState.PREVIEW);
    updateNavControls(container, targetIndex, historyCount);
    void warmSlotPreviewNeighbors(slotId, targetIndex).catch(() => {});
    await setSlotSelection(slotId, targetPreview.imgId);
    if (targetPreview.savedUrl) {
        const messageId = parseInt(container.dataset.mesid);
        void syncNovelDrawSavedFromPreview(messageId, targetPreview, { slotId }).catch(() => {});
    } else {
        const messageId = parseInt(container.dataset.mesid);
        void clearNovelDrawSavedEntry(messageId, slotId).catch(() => {});
    }

    imgEl.classList.remove(`sliding-${direction}`);
    imgEl.classList.add(`sliding-in-${direction === 'left' ? 'left' : 'right'}`);

    await new Promise(r => setTimeout(r, 250));
    imgEl.classList.remove('sliding-in-left', 'sliding-in-right');
}

function updateNavControls(container, currentIndex, total) {
    const pill = container.querySelector('.xb-nd-nav-pill');
    if (pill) {
        pill.dataset.current = currentIndex;
        pill.dataset.total = total;
        const text = pill.querySelector('.xb-nd-nav-text');
        if (text) text.textContent = `${total - currentIndex} / ${total}`;
        const prevBtn = pill.querySelector('[data-action="nav-prev"]');
        const nextBtn = pill.querySelector('[data-action="nav-next"]');
        if (prevBtn) prevBtn.disabled = currentIndex >= total - 1;
        if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.title = currentIndex === 0 ? '重新生成' : '下一版本';
        }
    }
    const wrap = container.querySelector('.xb-nd-img-wrap');
    if (wrap) wrap.dataset.total = total;
}

// ═══════════════════════════════════════════════════════════════════════════
// 触摸滑动
// ═══════════════════════════════════════════════════════════════════════════

function handleTouchStart(e) {
    const wrap = e.target.closest('.xb-nd-img-wrap');
    if (!wrap) return;
    const total = parseInt(wrap.dataset.total) || 1;
    if (total <= 1) return;
    const touch = e.touches[0];
    touchState = {
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: Date.now(),
        wrap,
        container: wrap.closest('.xb-nd-img'),
        moved: false
    };
}

function handleTouchMove(e) {
    if (!touchState) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchState.startX;
    const dy = touch.clientY - touchState.startY;
    // 門檻取 24px：手指點按時的輕微水平抖動常達 10~20px，若在此就 preventDefault，
    // 瀏覽器會取消隨後的 click，導致圖片點不開放大窗（桌面用滑鼠無 touchmove 故不受影響）。
    if (!touchState.moved && Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        touchState.moved = true;
        e.preventDefault();
    }
    if (touchState.moved) e.preventDefault();
}

function handleTouchEnd(e) {
    if (!touchState || !touchState.moved) { touchState = null; return; }
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchState.startX;
    const dt = Date.now() - touchState.startTime;
    const { container } = touchState;
    const currentIndex = parseInt(container.dataset.currentIndex) || 0;
    const historyCount = parseInt(container.dataset.historyCount) || 1;
    const isSwipe = Math.abs(dx) > 50 || (Math.abs(dx) > 30 && dt < 300);
    if (isSwipe) {
        if (dx < 0 && currentIndex < historyCount - 1) navigateToImage(container, currentIndex + 1);
        else if (dx > 0 && currentIndex > 0) navigateToImage(container, currentIndex - 1);
    }
    touchState = null;
}

// ═══════════════════════════════════════════════════════════════════════════
// 事件委托与图片操作
// ═══════════════════════════════════════════════════════════════════════════

async function handleDelegatedClick(e) {
    const container = e.target.closest('.xb-nd-img');
    if (!container) {
        if (!e.target.closest('.xb-nd-error-tip')) {
            document.querySelectorAll('.xb-nd-error-tip.xb-nd-tip-open').forEach(el => el.classList.remove('xb-nd-tip-open'));
        }
        if (document.querySelector('.xb-nd-menu-wrap.open')) {
            const clickedMenuWrap = e.target.closest('.xb-nd-menu-wrap');
            if (!clickedMenuWrap) {
                document.querySelectorAll('.xb-nd-menu-wrap.open').forEach(w => w.classList.remove('open'));
            }
        }
        return;
    }

    const actionEl = e.target.closest('[data-action]');
    const action = actionEl?.dataset?.action;
    if (!action) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    switch (action) {
        case 'toggle-menu': {
            const wrap = container.querySelector('.xb-nd-menu-wrap');
            if (!wrap) break;
            document.querySelectorAll('.xb-nd-menu-wrap.open').forEach(w => {
                if (w !== wrap) w.classList.remove('open');
            });
            wrap.classList.toggle('open');
            break;
        }
        case 'open-gallery':
            if (document.body.classList.contains('xb-nd-tap-controls')) {
                // 觸控裝置：點圖只切換控制列（張數列＋「⋮」），不開彈窗放大。
                const willShow = !container.classList.contains('controls-visible');
                container.classList.toggle('controls-visible', willShow);
                if (!willShow) {
                    document.querySelectorAll('.xb-nd-menu-wrap.open').forEach(w => w.classList.remove('open'));
                }
                break;
            }
            // 滑鼠端維持原樣：點圖開畫廊放大
            await handleImageClick(container);
            break;
        case 'toggle-error-tip': {
            const tip = actionEl.classList.contains('xb-nd-error-tip') ? actionEl : container.querySelector('.xb-nd-error-tip');
            document.querySelectorAll('.xb-nd-error-tip.xb-nd-tip-open').forEach(el => { if (el !== tip) el.classList.remove('xb-nd-tip-open'); });
            tip?.classList.toggle('xb-nd-tip-open');
            break;
        }
        case 'refresh-image':
            container.querySelector('.xb-nd-menu-wrap')?.classList.remove('open');
            await refreshSingleImage(container);
            break;
        case 'save-image':
            container.querySelector('.xb-nd-menu-wrap')?.classList.remove('open');
            await saveSingleImage(container);
            break;
        case 'edit-tags':
            container.querySelector('.xb-nd-menu-wrap')?.classList.remove('open');
            toggleEditPanel(container, true);
            break;
        case 'save-tags':
            await saveEditedTags(container);
            break;
        case 'cancel-edit':
            toggleEditPanel(container, false);
            break;
        case 'retry-image':
            await retryFailedImage(container);
            break;
        case 'restore-image':
            await restoreImageCard(container);
            break;
        case 'save-tags-retry':
            await saveTagsAndRetry(container);
            break;
        case 'remove-placeholder':
            await removePlaceholder(container);
            break;
        case 'delete-image':
            container.querySelector('.xb-nd-menu-wrap')?.classList.remove('open');
            await deleteCurrentImage(container);
            break;
        case 'nav-prev': {
            const i = parseInt(container.dataset.currentIndex) || 0;
            const t = parseInt(container.dataset.historyCount) || 1;
            if (i < t - 1) await navigateToImage(container, i + 1);
            break;
        }
        case 'nav-next': {
            const i = parseInt(container.dataset.currentIndex) || 0;
            if (i > 0) await navigateToImage(container, i - 1);
            else await refreshSingleImage(container);
            break;
        }
    }
}

function setupEventDelegation() {
    if (window._xbNovelEventsBound) return;
    window._xbNovelEventsBound = true;

    // 僅觸控裝置啟用「點圖才顯示控制列」；滑鼠端維持原樣（點圖即開畫廊放大）。
    if (window.matchMedia?.('(hover: none), (pointer: coarse)')?.matches) {
        document.body.classList.add('xb-nd-tap-controls');
    }

    document.addEventListener('click', handleDelegatedClick, { capture: true });
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
}

async function handleImageClick(container) {
    const slotId = container.dataset.slotId;
    const messageId = parseInt(container.dataset.mesid);
    await openGallery(slotId, messageId, {
        onUse: (sid, msgId, selected, historyCount) => {
            const cont = document.querySelector(`.xb-nd-img[data-slot-id="${sid}"]`);
            if (cont) {
                cont.querySelector('img').src = getPreviewDisplayUrl(selected);
                cont.dataset.imgId = selected.imgId;
                cont.dataset.tags = escapeHtml(selected.tags || '');
                cont.dataset.positive = escapeHtml(selected.positive || '');
                setImageState(cont, selected.savedUrl ? ImageState.SAVED : ImageState.PREVIEW);
                updateNavControls(cont, 0, historyCount);
                cont.dataset.currentIndex = '0';
                cont.dataset.historyCount = String(historyCount);
            }
            if (selected?.savedUrl) {
                void syncNovelDrawSavedFromPreview(msgId, selected, { slotId: sid }).catch(() => {});
            } else {
                void clearNovelDrawSavedEntry(msgId, sid).catch(() => {});
            }
        },
        onSave: (imgId, url) => {
            const cont = document.querySelector(`.xb-nd-img[data-img-id="${imgId}"]`);
            if (cont) {
                setImageState(cont, ImageState.SAVED);
            }
            void getPreview(imgId)
                .then(preview => {
                    if (!preview) return;
                    if (cont) cont.querySelector('img').src = getPreviewDisplayUrl(preview);
                    return syncNovelDrawSavedFromPreview(messageId, preview, { savedUrl: url });
                })
                .catch(e => {
                    console.warn('[NovelDraw] 保存后的楼层持久化失败:', e);
                });
        },
        onDelete: async (sid, deletedImgId, remainingPreviews) => {
            const cont = document.querySelector(`.xb-nd-img[data-slot-id="${sid}"]`);
            if (cont && cont.dataset.imgId === deletedImgId && remainingPreviews.length > 0) {
                const latest = remainingPreviews[0];
                cont.querySelector('img').src = getPreviewDisplayUrl(latest);
                cont.dataset.imgId = latest.imgId;
                setImageState(cont, latest.savedUrl ? ImageState.SAVED : ImageState.PREVIEW);
            }
            if (cont) {
                cont.dataset.historyCount = String(remainingPreviews.length);
                updateNavControls(cont, 0, remainingPreviews.length);
            }
            void syncNovelDrawSavedAfterDeletion(messageId, sid, deletedImgId, remainingPreviews).catch(() => {});
        },
        onBecameEmpty: (sid, msgId, lastImageInfo) => {
            const cont = document.querySelector(`.xb-nd-img[data-slot-id="${sid}"]`);
            if (!cont) return;
            const failedHtml = buildFailedPlaceholderHtml({
                slotId: sid,
                messageId: msgId,
                tags: lastImageInfo.tags || '',
                positive: lastImageInfo.positive || '',
                errorType: '图片已删除',
                errorMessage: '点击重试可重新生成'
            });
            // Template-only UI markup built locally.
            // eslint-disable-next-line no-unsanitized/property
            cont.outerHTML = failedHtml;
            void clearNovelDrawSavedEntry(msgId, sid).catch(() => {});
        },
    });
}

async function toggleEditPanel(container, show) {
    const editPanel = container.querySelector('.xb-nd-edit');
    const btnsPanel = container.querySelector('.xb-nd-btns') || container.querySelector('.xb-nd-failed-btns');

    if (!editPanel) return;

    const origLabel = editPanel.querySelector('[data-draw-edit-label]');
    const origTextarea = Array.from(editPanel.children).find(el =>
        el.tagName === 'TEXTAREA' && !el.dataset.type
    );

    if (show) {
        const preview = await getCardPreview({ imgId: container.dataset.imgId, slotId: container.dataset.slotId });
        const currentTags = preview?.tags ?? container.dataset.tags ?? '';

        if (origLabel) origLabel.style.display = 'none';
        if (origTextarea) origTextarea.style.display = 'none';

        let scrollWrap = editPanel.querySelector('.xb-nd-edit-scroll');
        if (!scrollWrap) {
            scrollWrap = document.createElement('div');
            scrollWrap.className = 'xb-nd-edit-scroll';
            editPanel.insertBefore(scrollWrap, editPanel.firstChild);
        }

        let html = `
            <div class="xb-nd-edit-group">
                <div class="xb-nd-edit-group-label">🎬 场景</div>
                <textarea class="xb-nd-edit-input" data-type="scene">${escapeHtml(currentTags)}</textarea>
            </div>`;

        if (preview?.characterPrompts?.length > 0) {
            preview.characterPrompts.forEach((char, i) => {
                const name = char.name || `角色 ${i + 1}`;
                html += `
                <div class="xb-nd-edit-group">
                    <div class="xb-nd-edit-group-label">👤 ${escapeHtml(name)}</div>
                    <textarea class="xb-nd-edit-input" data-type="char" data-index="${i}">${escapeHtml(char.prompt || '')}</textarea>
                </div>`;
            });
        }

        // Escaped data used in template.
        // eslint-disable-next-line no-unsanitized/property
        scrollWrap.innerHTML = html;
        editPanel.style.display = 'block';

        if (btnsPanel) {
            btnsPanel.style.opacity = '0.3';
            btnsPanel.style.pointerEvents = 'none';
        }

        scrollWrap.querySelector('[data-type="scene"]')?.focus();

    } else {
        const scrollWrap = editPanel.querySelector('.xb-nd-edit-scroll');
        if (scrollWrap) scrollWrap.remove();

        if (origLabel) origLabel.style.display = '';
        if (origTextarea) {
            origTextarea.style.display = '';
            origTextarea.value = container.dataset.tags || '';
        }

        editPanel.style.display = 'none';
        if (btnsPanel) {
            btnsPanel.style.opacity = '';
            btnsPanel.style.pointerEvents = '';
        }
    }
}

async function saveEditedTags(container) {
    try {
        await persistCardTagEdits(container, (tags, characters, record) => {
            const preset = getActiveParamsPreset();
            return { positive: joinTags(preset?.positivePrefix, tags),
                negativePrompt: record?.negativePrompt ?? preset?.negativePrefix ?? '' };
        });
        toggleEditPanel(container, false);
        showToast(DRAW_SLOT_COPY.tagSaved);
        return true;
    } catch (error) {
        console.error(DRAW_SLOT_COPY.tagSaveFailed, error);
        showToast(error.message, 'error');
        return false;
    }
}

async function refreshSingleImage(container) {
    try { await redrawImageCard("novelai", container); }
    catch (error) { console.error(DRAW_SLOT_COPY.redrawFailed, error); globalThis.toastr?.error(error.message); }
}

async function saveSingleImage(container) {
    const imgId = container.dataset.imgId;
    const slotId = container.dataset.slotId;
    const currentState = container.dataset.state;
    if (currentState !== ImageState.PREVIEW) return;
    const messageId = parseInt(container.dataset.mesid);
    const preview = await getPreview(imgId);
    if (!preview?.base64) { alert('图片数据丢失，请刷新'); return; }
    setImageState(container, ImageState.SAVING);
    try {
        const charName = preview.characterName || getChatCharacterName();
        const image = getBase64ImagePayload(preview.base64);
        const url = await saveBase64AsFile(image.base64, charName, `novel_${imgId}`, image.format);
        preview.savedUrl = url;
        await updatePreviewSavedUrl(imgId, url);
        await setSlotSelection(slotId, imgId);
        await syncNovelDrawSavedFromPreview(messageId, preview, { slotId, savedUrl: url });
        container.querySelector('img').src = getPreviewDisplayUrl(preview);
        setImageState(container, ImageState.SAVED);
        container.dataset.imgId = preview.imgId;
        showToast(`已保存到: ${url}`, 'success', 5000);
    } catch (e) {
        console.error('[NovelDraw] 保存失败:', e);
        alert('保存失败: ' + e.message);
        setImageState(container, ImageState.PREVIEW);
    }
}

async function deleteCurrentImage(container) {
    const imgId = container.dataset.imgId;
    const slotId = container.dataset.slotId;
    const messageId = parseInt(container.dataset.mesid);
    const tags = container.dataset.tags || '';
    const positive = container.dataset.positive || '';

    if (!confirm('确定删除这张图片吗？')) return;

    try {
        const deletingPreview = await getPreview(imgId).catch(() => null);
        const deletedTitle = deletingPreview?.title || '';
        await deletePreview(imgId);
        const previews = await getPreviewsBySlot(slotId);
        const successPreviews = previews.filter(hasPreviewImage);

        if (successPreviews.length > 0) {
            const latest = successPreviews[0];
            await setSlotSelection(slotId, latest.imgId);
            container.querySelector('img').src = getPreviewDisplayUrl(latest);
            container.dataset.imgId = latest.imgId;
            container.dataset.tags = escapeHtml(latest.tags || '');
            container.dataset.positive = escapeHtml(latest.positive || '');
            syncImageTitleElements(container, latest.title || '');
            container.dataset.currentIndex = '0';
            container.dataset.historyCount = String(successPreviews.length);
            setImageState(container, latest.savedUrl ? ImageState.SAVED : ImageState.PREVIEW);
            updateNavControls(container, 0, successPreviews.length);
            await syncNovelDrawSavedAfterDeletion(messageId, slotId, imgId, successPreviews);
            showToast(`已删除（剩余 ${successPreviews.length} 张）`);
        } else {
            await clearSlotSelection(slotId);
            await clearNovelDrawSavedEntry(messageId, slotId);
            const failedHtml = buildFailedPlaceholderHtml({
                slotId,
                messageId,
                tags,
                title: deletedTitle,
                positive,
                errorType: '图片已删除',
                errorMessage: '点击重试可重新生成'
            });
            // Template-only UI markup built locally.
            // eslint-disable-next-line no-unsanitized/property
            container.outerHTML = failedHtml;
            showToast('图片已删除，占位符已保留');
        }
    } catch (e) {
        console.error('[NovelDraw] 删除失败:', e);
        showToast('删除失败: ' + e.message, 'error');
    }
}

async function retryFailedImage(container) {
    await refreshSingleImage(container);
}

async function saveTagsAndRetry(container) {
    if (await saveEditedTags(container)) await retryFailedImage(container);
}

async function removePlaceholder(container) {
    if (!confirm(DRAW_SLOT_COPY.removeConfirm)) return;
    try { await removeChatImageSlot(container); }
    catch (error) { console.error(DRAW_SLOT_COPY.removeFailed, error); globalThis.toastr?.error(error.message); }
}

function notifyNovelDrawAfterAi(data, source) {
    const context = getContext();
    const chatId = String(context?.chatId || '');
    const chat = context?.chat || [];
    if (!chatId || !chat.length) return;

    const messageId = source === 'generation_ended'
        ? (chat.length - 1)
        : (typeof data === 'number' ? data : data?.messageId ?? data?.mesId);
    if (!Number.isFinite(messageId) || messageId < 0) return;

    const message = chat[messageId];
    if (!message || message.is_user) return;

    notifyAfterAiHint({
        chatId,
        messageId,
        source,
        kind: MODULE_KEY,
    });
}

// ═══════════════════════════════════════════════════════════════════════════
// 多图生成
// ═══════════════════════════════════════════════════════════════════════════

function buildTextSourceGalleryMeta(options = {}) {
    const source = String(options.source || '').trim();
    if (source === 'ebook') {
        const bookId = String(options.bookId || '').trim();
        const bookTitle = String(options.bookTitle || options.title || '未命名书稿').trim() || '未命名书稿';
        const chapterPath = String(options.chapterPath || '').trim();
        const chapterTitle = String(options.chapterTitle || options.title || chapterPath || '章节').trim() || '章节';
        return {
            source,
            bookId,
            bookTitle,
            chapterPath,
            chapterTitle,
            chatId: bookId ? `ebook:${bookId}` : 'ebook',
            characterName: `电纸书 / ${bookTitle}`,
            messageId: `ebook:${bookId || 'unknown'}:${chapterPath || chapterTitle}`,
        };
    }
    if (source === 'tavern') {
        const sessionId = String(options.sessionId || '').trim();
        const messageOrder = Number.isFinite(Number(options.messageOrder))
            ? Math.max(0, Math.floor(Number(options.messageOrder)))
            : null;
        const role = String(options.role || options.title || 'assistant').trim() || 'assistant';
        return {
            source,
            chatId: sessionId || 'tavern',
            characterName: String(options.characterName || '小白酒馆').trim() || '小白酒馆',
            messageId: sessionId
                ? `tavern:${sessionId}:${messageOrder ?? role}`
                : `tavern:${messageOrder ?? role}`,
        };
    }
    const context = getContext();
    return {
        chatId: String(options.chatId || context.chatId || context.characterId || 'unknown'),
        characterName: String(options.characterName || getChatCharacterName()),
    };
}

async function maybeAutoLearnFromTasks(tasks = [], settings = {}) {
    if (!settings.autoLearnCharacters) return;
    try {
        const tagsCopy = JSON.parse(JSON.stringify(settings.characterTags || []));
        const settingsCopy = { ...settings, characterTags: tagsCopy };
        const learnResult = autoLearnFromTasks(tasks, settingsCopy);
        if (!learnResult.ops.length) return;
        // 学习用的是任务开始时的快照；写回时把操作列表合并到保存时最新的角色库，
        // 任务期间用户的整理（分组、移动、复制、删除、导入、启停）原样保留。
        const mergeOptions = {
            mode: settings.autoLearnMode || 'new_only',
            resolve: resolveAutoLearnCharacter,
            fillExisting: fillExistingCharacterFromCandidate,
        };
        const probe = mergeAutoLearnOps(
            characterLibraryFromSettings(getSharedDrawSettings()),
            learnResult.ops,
            mergeOptions,
        );
        if (!probe.changed) return;
        const parts = [];
        if (probe.created.length) parts.push(`新角色: ${probe.created.join(', ')}`);
        if (probe.updated.length) parts.push(`更新: ${probe.updated.join(', ')}`);
        const msg = `已学习 ${parts.join(' | ')}`;
        const ok = await updateSharedSettingsPersistent((draft) => {
            const merged = mergeAutoLearnOps(characterLibraryFromSettings(draft), learnResult.ops, mergeOptions);
            if (merged.changed) draft.characterTags = merged.characters;
        }, msg);
        if (ok && overlayCreated && frameReady) sendInitData();
    } catch (e) {
        console.warn('[NovelDraw] 自动学习角色失败:', e);
    }
}

// 后台 Planner 的角色事实随 handoff 进入短生命周期 journal。接管转 active 前
// 在浏览器侧复用原有学习逻辑；该逻辑只新增角色/补空字段，重复执行保持幂等。
export async function applyNovelDrawRunAutoLearn(record = {}) {
    const items = Array.isArray(record.items) ? record.items : [];
    const charsFrom = (item, key) => JSON.parse(JSON.stringify(
        Array.isArray(item.previewMetadata?.providerMetadata?.[key])
            ? item.previewMetadata.providerMetadata[key]
            : [],
    ));
    const autoLearnMeta = items
        .map(item => item.previewMetadata?.providerMetadata)
        .find(value => Array.isArray(value?.autoLearnCharacters)
            && value.autoLearnCharacters.length > 0);
    const autoLearnTasks = items
        .map(item => ({ chars: charsFrom(item, 'autoLearnCharacters') }))
        .filter(task => task.chars.length > 0);
    if (!autoLearnMeta || autoLearnTasks.length === 0) return;
    try {
        await loadSettings();
        await loadSharedDrawSettings();
        await maybeAutoLearnFromTasks(autoLearnTasks, {
            ...getRuntimeSettings(),
            autoLearnCharacters: true,
            autoLearnMode: autoLearnMeta.autoLearnMode,
        });
    } catch (error) {
        // 自动学习是已有的 best-effort 辅助行为，不能阻断已付费图片的接管。
        console.warn('[NovelDraw] 后台规划角色自动学习失败:', error);
    }
}


// 彩蛋防撞车：读取本聊天最近的彩蛋标题喂给规划器（未开彩蛋或读取失败都返回空数组，不挡主流程）。
async function collectEasterEggHistory({ chatId, beforeMessageId = null } = {}) {
    if (!chatId || getSharedDrawSettings()?.easterEggEnabled !== true) return [];
    try {
        return await getRecentEasterEggTitles({ chatId, beforeMessageId, limit: 10 });
    } catch (e) {
        console.warn('[NovelDraw] 读取彩蛋历史失败:', e);
        return [];
    }
}

async function buildNovelScenePlannerOptions({
    sceneSource,
    presentCharacters,
    settings,
    preset,
    signal,
    useWorldbook = true,
    onStateChange,
    continuityText = '',
    continuityRecords = null,
    easterEggHistory = null,
}) {
    let worldbookEntries = null;
    const customPrompts = getActivePromptPreset(settings) || DEFAULT_PROMPT_CONFIG;
    const model = preset.params?.model || DEFAULT_PARAMS_PRESET.params.model;
    const capability = getNovelModelCapability(model);
    if (useWorldbook && settings.worldbooks?.enabled && settings.worldbooks.uploadedBooks?.length) {
        const processor = new WorldbookProcessor();
        const charNames = presentCharacters.map(c => c.name).join(' ');
        const allEntries = settings.worldbooks.uploadedBooks.flatMap(b => b.entries || []);
        worldbookEntries = processor.processFromEntries({
            entries: allEntries,
            contextText: `${sceneSource.content} ${charNames}`,
            keywordFilterMode: settings.worldbooks.keywordFilterMode || 'auto',
        });
    }

    return {
        sceneSource,
        presentCharacters,
        continuityText,
        // 规划解析完之后的收尾（补没写的衣着、去重）：随规划数据送出，浏览器和后台 Draw Run 都在共用的执行函数里做。
        refine: {
            dedupe: true,
            ...(continuityRecords ? {
                continuity: {
                    entries: buildContinuityEntries({ records: continuityRecords, presentCharacters, maxEntries: settings.continuityMaxEntries }),
                    maxEntries: settings.continuityMaxEntries,
                },
            } : {}),
        },
        useWorldInfo: useWorldbook && settings.useWorldInfo,
        customPrompts,
        promptDefaults: DEFAULT_PROMPT_CONFIG,
        worldbookEntries,
        maxImages: settings.maxImages || 0,
        easterEgg: settings.easterEggEnabled === true,
        easterEggHistory: Array.isArray(easterEggHistory) ? easterEggHistory : [],
        maxCharactersPerImage: preset.maxCharactersPerImage || 0,
        absoluteMaxCharactersPerImage: capability.maxCharactersPerImage,
        modelGuide: getEffectiveNovelModelGuide(model, customPrompts),
        plannerProfile: getNovelPlannerProfile(model),
        plannerRetry: { maxRetries: settings.plannerMaxRetries },
        onDiagnosticUpdate: diagnostic => onStateChange?.('llm', toScenePlannerProgress(diagnostic)),
        signal,
    };
}

async function buildTextSourceTasks(options) {
    const easterEggHistory = await collectEasterEggHistory({ chatId: buildTextSourceGalleryMeta(options).chatId });
    return generateAndParseScenePlan(await buildNovelScenePlannerOptions({ ...options, easterEggHistory }));
}

async function generateImagesFromText(options = {}) {
    const monitorGeneration = backendJobMonitors.captureGeneration();
    const text = String(options.text || '');
    if (!text.trim()) throw new NovelDrawError('正文内容为空，无法配图', ErrorType.PARSE);
    const galleryMeta = buildTextSourceGalleryMeta(options);
    const messageId = String(options.messageId || galleryMeta.messageId || `text:${Date.now()}`);
    const job = createGenerationJob(messageId, { scope: 'text' });
    const forwardExternalAbort = () => {
        job.abortReason ||= 'user';
        job.backendCancel.abort();
        job.controller.abort();
    };
    options.signal?.addEventListener('abort', forwardExternalAbort, { once: true });
    if (options.signal?.aborted) forwardExternalAbort();

    try {
        await loadSettings();
        await loadSharedDrawSettings();
        ensureStyles();
        await openDB();

        const signal = job.controller.signal;
        const settings = cloneSettingsObject(getRuntimeSettings());
        const preset = cloneSettingsObject(getActiveParamsPreset());
        if (!preset) throw new NovelDrawError('无可用的 NovelAI 参数预设', ErrorType.PARSE);

        const filterRules = settings.messageFilterRules?.length
            ? settings.messageFilterRules
            : DEFAULT_MESSAGE_FILTER_RULES;
        const sceneSource = createSceneSource(text, { filterRules });
        if (!sceneSource.content) throw new NovelDrawError('正文内容为空（可能被过滤规则清空）', ErrorType.PARSE);

        const presentCharacters = detectPresentCharacters(sceneSource.content, characterLibraryFromSettings(settings));
        // 文本配图（书库/小白X 等入口）没有聊天归属，不读写酒馆聊天的上镜锚点，避免多来源记忆互相污染
        const continuityText = '';
        job.phase = 'llm';
        options.onStateChange?.('llm', toScenePlannerProgress());
        if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);

        let tasks = [];
        try {
            tasks = await buildTextSourceTasks({
                sceneSource,
                presentCharacters,
                settings,
                preset,
                signal,
                useWorldbook: !!options.useWorldbook,
                onStateChange: options.onStateChange,
                continuityText,
            });
        } catch (e) {
            console.error('[NovelDraw] 文本配图场景分析失败:', e);
            if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
            throw e;
        }

        if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
        await maybeAutoLearnFromTasks(tasks, settings);

        const images = new Array(tasks.length);
        let successCount = 0;
        job.phase = 'gen';
        options.onStateChange?.('gen', { current: 0, total: tasks.length });

        const vibeReferences = await ensurePresetVibeReady(settings, preset, { signal });
        const vibeNamesForStore = vibeReferences.map(v => v.name).filter(Boolean).join('、');
        const eggExtras = await buildEasterEggTaskOverrides({ settings, tasks, preset, signal });
        const compiledBatch = compileNovelScenePlan(
            tasks,
            applyEasterEggOverridesToRecipe(createNovelGenerationRecipe({
                settings,
                preset,
                itemCount: tasks.length,
                resolveForBackend: settings.sendMode === 'backend',
                vibeReferences,
            }), eggExtras),
        );
        const batchItems = compiledBatch.artifacts.map(({ task, promptData }) => {
            const { scene, characterPrompts, negativePrompt } = promptData;
            const isEgg = task?.kind === EASTER_EGG_TASK_KIND && eggExtras.eggPreset;
            const itemPreset = isEgg ? eggExtras.eggPreset : preset;
            return {
                task,
                slotId: generateSlotId(),
                scene,
                characterPrompts,
                tagsForStore: task.scene || '',
                titleForStore: task.title || '',
                negativePrompt,
                presetId: itemPreset.id,
                presetName: itemPreset.name,
                vibeNames: isEgg ? eggExtras.eggVibeNames : vibeNamesForStore,
                isEasterEgg: isEgg,
                request: {
                    scene,
                    characterPrompts,
                    negativePrompt,
                    params: itemPreset.params || {},
                },
            };
        });
        const batchResult = await runNovelImageBatch({
            requests: batchItems.map(item => item.request),
            compiledBatch,
            signal,
            monitorGeneration,
            queueBatch: job,
            onStateChange: options.onStateChange,
            onItemReady: async ({ index, base64 }) => {
                const item = batchItems[index];
                const imgId = generateImgId();
                // storePreview 回傳最終存儲格式（開啟 JPEG 時已轉換），聊天卡展示需與快取一致。
                const storedBase64 = await storePreview({
                    ...galleryMeta,
                    imgId,
                    slotId: item.slotId,
                    messageId,
                    base64,
                    tags: item.tagsForStore,
                    title: item.titleForStore,
                    positive: item.scene,
                    characterPrompts: item.characterPrompts,
                    negativePrompt: item.negativePrompt,
                    presetId: item.presetId,
                    presetName: item.presetName,
                    vibeNames: item.vibeNames,
                    easterEgg: item.isEasterEgg === true,
                });
                await setSlotSelection(item.slotId, imgId);
                // 开了「自动保存新生成的图片」就在送达后存进酒馆；后台执行，不阻塞出图
                autoSaveDeliveredImage({ imgId, slotId: item.slotId, filePrefix: imageFilePrefix('novelai') })
                    .catch(error => console.warn('[ImageAutoSave] 调度失败:', error));
                successCount++;
                images[index] = {
                    slotId: item.slotId,
                    imgId,
                    placement: item.task.placement,
                    tags: item.tagsForStore,
                    title: item.titleForStore,
                    positive: item.scene,
                    negativePrompt: item.negativePrompt,
                    displayUrl: getPreviewDisplayUrl({ imgId, base64: storedBase64 || base64 }),
                    success: true,
                };
            },
            onItemSettled: async ({ index, state, error }) => {
                if (state === 'cancelled') return;
                const item = batchItems[index];
                console.error(`[NovelDraw] 文本配图 ${index + 1} 失败:`, error);
                const errorType = classifyError(error);
                await storeFailedPlaceholder({
                    ...galleryMeta,
                    slotId: item.slotId,
                    messageId,
                    tags: item.tagsForStore,
                    title: item.titleForStore,
                    positive: item.scene,
                    errorType: errorType.code,
                    errorMessage: errorType.desc,
                    characterPrompts: item.characterPrompts,
                    negativePrompt: item.negativePrompt,
                    presetId: item.presetId,
                    presetName: item.presetName,
                    vibeNames: item.vibeNames,
                    easterEgg: item.isEasterEgg === true,
                });
                images[index] = {
                    slotId: item.slotId,
                    placement: item.task.placement,
                    tags: item.tagsForStore,
                    title: item.titleForStore,
                    positive: item.scene,
                    negativePrompt: item.negativePrompt,
                    success: false,
                    error: errorType,
                };
            },
        });

        const aborted = signal.aborted || batchResult.aborted === true;
        options.onStateChange?.('success', { success: successCount, total: tasks.length, aborted });
        return {
            ok: true,
            source: options.source || 'text',
            success: successCount,
            total: tasks.length,
            images: images.filter(Boolean),
            sourceHash: sceneSource.sourceHash,
            aborted,
        };
    } finally {
        options.signal?.removeEventListener('abort', forwardExternalAbort);
        releaseGenerationJob(job);
    }
}

let preparedImageDispose = null;

async function runPreparedNovelSlots(input) {
    const { ctx, message, messageId, sourceText, tasks, onStateChange } = input;
    const job = input.job || createGenerationJob(messageId);
    try {
        const settings = input.settings || cloneSettingsObject(getRuntimeSettings());
        const preset = input.preset || cloneSettingsObject(getActiveParamsPreset());
        // 手动模式不立即出图，跳过 Vibe 预编码，等用户点该槽位「生成」时再走正常流程
        const vibeReferences = input.manual ? [] : await ensurePresetVibeReady(settings, preset, {
            signal: job.controller.signal,
        });
        const vibeNames = vibeReferences.map(v => v.name).filter(Boolean).join('、');
        const eggExtras = await buildEasterEggTaskOverrides({
            settings, tasks, preset, skipVibes: input.manual === true,
            signal: job.controller.signal,
        });
        const recipe = applyEasterEggOverridesToRecipe(createNovelGenerationRecipe({
            settings,
            preset,
            itemCount: tasks.length,
            vibeReferences,
            resolveForBackend: resolveNovelImageTransport(settings) !== 'frontend',
        }), eggExtras);
        const prepared = prepareImageInput('novelai', tasks, recipe);
        const compiledBatch = prepared.compiledBatch;
        const requests = prepared.requests;
        // 原始角色快照随每张图入库：锚点只在图片成功后回写（含手动槽位逐张生成），
        // 失败/被丢弃的计划不进锚点
        const metadata = prepared.metadata.map((data, index) => ({
            ...data,
            continuityChars: tasks[index]?.kind === EASTER_EGG_TASK_KIND || !Array.isArray(tasks[index]?.chars)
                ? []
                : tasks[index].chars,
            ...(index === eggExtras.eggIndex && eggExtras.eggPreset ? {
                presetId: eggExtras.eggPreset.id,
                presetName: eggExtras.eggPreset.name,
                vibeNames: eggExtras.eggVibeNames,
            } : {}),
        }));
        job.phase = 'gen';
        const monitorGeneration = backendJobMonitors.captureGeneration();
        const output = await submitPreparedChatImages({
            ctx, message, messageId, sourceText, tasks, metadata, swipeIndex: input.swipeIndex,
            presetId: preset.id, presetName: preset.name, vibeNames, manual: input.manual === true,
            nativeMessage: input.nativeMessage, onPrepared: input.onPrepared, placementSource: input.placementSource,
            backend: resolveNovelImageTransport(settings) === 'backend-job',
            autoSaveFilePrefix: imageFilePrefix('novelai'),
            signal: job.controller.signal, onStateChange, onPlacement: input.onPlacement,
            run: handlers => runNovelImageBatch({
                ...handlers, requests, compiledBatch, generationConfig: settings,
                backendCancelSignal: job.backendCancel.signal, monitorGeneration, queueBatch: job,
            }),
        });
        return output;
    } finally {
        if (!input.job) releaseGenerationJob(job);
    }
}

async function generateAndInsertImages({
    messageId,
    onStateChange,
    automatic = false,
}) {

    const job = createGenerationJob(messageId);
    onStateChange = observeFloorImageJob(job, { getCurrentContext: getContext, onStateChange, classifyError });

    try {
        await loadSettings();
        await loadSharedDrawSettings();
        const { ctx, message, messageId: liveId } = resolveFloorImageJobTarget(job, getContext());
        messageId = liveId;
        if (!message) throw new NovelDrawError('消息不存在', ErrorType.PARSE);

        const signal = job.controller.signal;
        const settings = cloneSettingsObject(getRuntimeSettings());
        const preset = cloneSettingsObject(getActiveParamsPreset());

        const filterRules = settings.messageFilterRules?.length
            ? settings.messageFilterRules
            : DEFAULT_MESSAGE_FILTER_RULES;
        const sceneSource = createSceneSource(
            normalizeMessageSceneSourceText(message.mes),
            { filterRules },
        );
        if (!sceneSource.content) throw new NovelDrawError('消息内容为空（可能被过滤规则清空）', ErrorType.PARSE);

        const presentCharacters = detectPresentCharacters(sceneSource.content, characterLibraryFromSettings(settings));

        // 上镜锚点：从图片记录重建——只取本聊天、目标楼层之前、当前分支上成功生成的图，
        // 删楼/切分支/删图后锚点自然失效，不再单独维护历史账本。
        const continuityRecords = settings.continuityEnabled === false ? null : await getContinuityImageRecords({
            chatId: getContext().chatId,
            beforeMessageId: messageId,
            swipeIndex: message.swipe_id ?? 0,
        });
        // 彩蛋防撞车：本楼层之前的彩蛋标题，规划时要求避开重复题材。
        const easterEggHistory = await collectEasterEggHistory({ chatId: getContext().chatId, beforeMessageId: messageId });
        const continuityText = buildContinuityBlockForRequest({
            records: continuityRecords || [],
            presentCharacters,
            bodyText: sceneSource.content,
        });

        // 手动生图：即使开了后端任务模式，规划也走浏览器侧，只落槽位不提交；
        // 后端 Draw Run 无法只规划不执行。
        const manualSlots = getSharedDrawSettings().autoGenerateImages === false;

        if (!manualSlots && isNovelImageBackendJobEnabled(settings)) {
            job.phase = 'submitting';
            // Vibe 编码在浏览器侧完成（/ai/encode-vibe 直连），编码结果随 recipe 一起提交给后端
            const vibeReferences = await ensurePresetVibeReady(settings, preset, { signal });
            // 彩蛋专用预设的 Vibe 同样在提交前备好；覆盖块随 recipe 提交，后端编译层按 kind 命中
            const eggExtras = await buildEasterEggTaskOverrides({ settings, preset, signal });
            return await submitProviderDrawRun({
                ctx,
                message,
                messageId,
                provider: DRAW_RUN_PROVIDER,
                signal,
                preparePlanner: async ({ maxPlanImages }) => {
                    job.phase = 'llm';
                    return prepareScenePlannerInput({
                        ...await buildNovelScenePlannerOptions({
                            sceneSource,
                            presentCharacters,
                            settings,
                            preset,
                            signal,
                            onStateChange,
                            continuityText,
                            continuityRecords,
                            easterEggHistory,
                        }),
                        maxPlanImages,
                    });
                },
                createGenerationRecipe: prepared => applyEasterEggOverridesToRecipe(createNovelGenerationRecipe({
                    settings,
                    preset,
                    itemCount: prepared.planner.validationContext.maxPlanImages,
                    resolveForBackend: true,
                    vibeReferences,
                }), eggExtras),
                automatic,
                getCurrentContext: getContext,
                syncActiveSwipe: syncMesToSwipe,
                isMessageBeingEdited,
                onStateChange,
            });
        }

        job.phase = 'llm';
        onStateChange?.('llm', toScenePlannerProgress());

        if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);

        let tasks = [];
        try {
            tasks = await generateAndParseScenePlan(await buildNovelScenePlannerOptions({
                sceneSource,
                presentCharacters,
                settings,
                preset,
                signal,
                onStateChange,
                continuityText,
                easterEggHistory,
            }));
        } catch (e) {
            console.error('[NovelDraw] 场景分析原始错误:', e);
            console.error('[NovelDraw] 错误详情:', { message: e?.message, code: e?.code, name: e?.name, stack: e?.stack });
            if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
            throw e;
        }

        if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);

        await maybeAutoLearnFromTasks(tasks, settings);
        // 上镜锚点不在规划后立即写入：失败/被丢弃的计划不能成为后续参考，
        // 改由 runPreparedNovelSlots 在图片实际生成成功后按成功子集回写
        assertSceneSourceUnchanged(normalizeMessageSceneSourceText(message.mes), sceneSource.sourceHash);
        if (manualSlots) {
            // 只把规划好的槽位和 TAG 落入正文与图库，不提交 NAI；每张由用户点击生成
            return await runPreparedNovelSlots({ ctx, message, messageId, sourceText: message.mes,
                tasks, settings, preset, job, onStateChange, manual: true });
        }
        return await runPreparedNovelSlots({ ctx, message, messageId, sourceText: message.mes,
            tasks, settings, preset, job, onStateChange });
    } catch (error) {
        failFloorImageJob(job, error);
        throw error;
    } finally {
        releaseGenerationJob(job);
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// 选段生图：选中一段文字 → 场景规划器扩写成单张 → 定点插入该段之后
// ═══════════════════════════════════════════════════════════════════════════

// DOM 选中文本与正文纯文本之间常有空白/Markdown 修饰差异，先用原文精确匹配，
// 失败再退到「去空白与装饰符」投影匹配，通过投影索引数组映射回原偏移。
function stripSelectionNoise(text) {
    return String(text || '').replace(/[\s*_~`]+/g, '');
}

function locateSelectionInContent(content, selectionText) {
    const needle = String(selectionText || '').trim();
    if (!needle) return -1;
    const exact = content.indexOf(needle);
    if (exact >= 0) return exact + needle.length;

    const projected = stripSelectionNoise(content);
    const projectedNeedle = stripSelectionNoise(needle);
    if (!projectedNeedle) return -1;
    const offsets = [];
    for (let index = 0; index < content.length; index += 1) {
        if (!/[\s*_~`]/.test(content[index])) offsets.push(index);
    }
    const projectedStart = projected.indexOf(projectedNeedle);
    if (projectedStart < 0) return -1;
    const startOffset = offsets[Math.min(projectedStart, offsets.length - 1)] ?? 0;
    const endOffset = offsets[Math.min(projectedStart + projectedNeedle.length - 1, offsets.length - 1)] ?? startOffset;
    return endOffset + 1;
}

// 插图点锚定选段结尾：取第一个位于选段末尾之后（含）的插图点，没有则退到最后一个点
function resolveSelectionAnchorPoint(points, selectionEnd) {
    if (!points.length) return null;
    return points.find(point => point.offset >= selectionEnd) || points[points.length - 1];
}

async function generateSelectionImages({
    messageId,
    selectionText,
    onStateChange,
}) {
    const job = createGenerationJob(messageId);
    onStateChange = observeFloorImageJob(job, { getCurrentContext: getContext, onStateChange, classifyError });

    try {
        await loadSettings();
        await loadSharedDrawSettings();
        const { ctx, message, messageId: liveId } = resolveFloorImageJobTarget(job, getContext());
        messageId = liveId;
        if (!message) throw new NovelDrawError('消息不存在', ErrorType.PARSE);
        if (message.is_user) throw new NovelDrawError('只能为 AI 消息生成选段配图', ErrorType.PARSE);

        const signal = job.controller.signal;
        const settings = cloneSettingsObject(getRuntimeSettings());
        const preset = cloneSettingsObject(getActiveParamsPreset());
        if (!preset) throw new NovelDrawError('无可用的 NovelAI 参数预设', ErrorType.PARSE);

        const fullText = normalizeMessageSceneSourceText(message.mes);
        const filterRules = settings.messageFilterRules?.length
            ? settings.messageFilterRules
            : DEFAULT_MESSAGE_FILTER_RULES;
        const fullSource = createSceneSource(fullText, { filterRules });
        if (!fullSource.content) throw new NovelDrawError('消息内容为空（可能被过滤规则清空）', ErrorType.PARSE);

        const selectionEnd = locateSelectionInContent(fullSource.content, selectionText);
        if (selectionEnd < 0) throw new NovelDrawError('无法在正文中定位所选段落', ErrorType.PARSE);
        const anchor = resolveSelectionAnchorPoint(fullSource.points, selectionEnd);
        if (!anchor) throw new NovelDrawError('正文中没有可用的插图点', ErrorType.PARSE);

        // 规划输入只用所选段落：正好 1 张、关闭彩蛋（末项彩蛋规则会把唯一一张标记为彩蛋）
        const selectionSource = createSceneSource(String(selectionText || '').trim(), { filterRules });
        if (!selectionSource.content) throw new NovelDrawError('所选段落内容为空', ErrorType.PARSE);

        const presentCharacters = detectPresentCharacters(fullSource.content, characterLibraryFromSettings(settings));
        const continuityRecords = settings.continuityEnabled === false ? null : await getContinuityImageRecords({
            chatId: getContext().chatId,
            beforeMessageId: messageId,
            swipeIndex: message.swipe_id ?? 0,
        });
        const continuityText = buildContinuityBlockForRequest({
            records: continuityRecords || [],
            presentCharacters,
            bodyText: fullSource.content,
        });

        job.phase = 'llm';
        onStateChange?.('llm', toScenePlannerProgress());
        if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);

        let tasks = [];
        try {
            const plannerOptions = await buildNovelScenePlannerOptions({
                sceneSource: selectionSource,
                presentCharacters,
                settings,
                preset,
                signal,
                onStateChange,
                continuityText,
                continuityRecords,
            });
            plannerOptions.maxImages = 1;
            plannerOptions.easterEgg = false;
            tasks = await generateAndParseScenePlan(plannerOptions);
        } catch (e) {
            console.error('[NovelDraw] 选段配图场景分析失败:', e);
            if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
            throw e;
        }

        if (signal.aborted) throw new NovelDrawError('已取消', ErrorType.ABORTED);
        await maybeAutoLearnFromTasks(tasks, settings);
        // 规划期间正文可能变化：placement 哈希基于全消息正文，插入前统一校验
        assertSceneSourceUnchanged(fullText, fullSource.sourceHash);
        // 规划用的是选段文本，placement 要重锚到全消息正文的插图点上
        tasks = tasks.map(task => ({
            ...task,
            placement: {
                mode: 'source',
                insertAfter: anchor.number,
                offset: anchor.offset,
                sourceHash: fullSource.sourceHash,
            },
        }));

        return await runPreparedNovelSlots({ ctx, message, messageId, sourceText: message.mes,
            tasks, settings, preset, job, onStateChange });
    } catch (error) {
        failFloorImageJob(job, error);
        throw error;
    } finally {
        releaseGenerationJob(job);
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// 自动模式
// ═══════════════════════════════════════════════════════════════════════════

async function autoGenerateForLastAI() {
    const s = getSettings();
    // 关闭「自动生图」只影响 NAI 提交阶段：自动模式下回复结束仍照常 call LLM
    // 规划并摆好槽位（generateAndInsertImages 内的 manual 分支），逐张由用户点击。
    if (!isModuleEnabled() || s.mode !== 'auto') return;

    const ctx = getContext();
    const chat = ctx.chat || [];
    const lastIdx = chat.length - 1;
    if (lastIdx < 0) return;

    const lastMessage = chat[lastIdx];
    if (!lastMessage || lastMessage.is_user) return;

    const content = stripDrawImageSlots(lastMessage.mes).trim();
    if (content.length < 50) return;

    if (lastMessage.extra?.xb_novel_auto_done) return;

    if (autoBusy || hasGenerationJob(lastIdx)) {
        console.log('[NovelDraw] 自动模式：当前楼层已有任务进行中，跳过');
        return;
    }

    autoBusy = true;

    try {
        const { setStateForMessage, ensureNovelDrawPanel } = await import('./floating-panel.js');
        const floatingOn = s.showFloatingButton === true;
        const floorOn = s.showFloorButton !== false;
        const useFloatingOnly = floatingOn && floorOn;


        if (floorOn && !useFloatingOnly) {
            const messageEl = document.querySelector(`.mes[mesid="${lastIdx}"]`);
            if (messageEl) {
                ensureNovelDrawPanel(messageEl, lastIdx, { force: true });
            }
        }

        const result = await generateAndInsertImages({
            messageId: lastIdx,
            skipLock: true,
            automatic: true,
            onStateChange: (state, data, liveId) => {
                setStateForMessage(liveId, state, data);
            }
        });

        // 后台流程由 automatic marker 在成功 handoff 时原子转成 auto_done；
        // 浏览器流程仍沿用原有完成标记。
        if (!['accepted', 'uncertain'].includes(result?.status)) {
            lastMessage.extra ||= {};
            lastMessage.extra.xb_novel_auto_done = true;
        }

    } catch (error) {
        if (!error.drawTaskReported) {
            console.error(error);
            globalThis.toastr?.error(error.message);
        }
    } finally {
        autoBusy = false;
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// Overlay 设置面板
// ═══════════════════════════════════════════════════════════════════════════

function createOverlay() {
    if (overlayCreated) return;
    overlayCreated = true;
    ensureStyles();

    const overlay = document.createElement('div');
    overlay.id = 'xiaobaix-novel-draw-overlay';

    const offsetTop = window.visualViewport?.offsetTop || 0;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    // 这里同样减去了顶部和底部的安全距离
    overlay.style.cssText = `position:fixed!important;top:calc(${offsetTop}px + env(safe-area-inset-top, 0px))!important;left:0!important;width:100vw!important;height:calc(${vh}px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))!important;z-index:100002!important;display:none;overflow:hidden!important;`;

    const updateHeight = () => {
        if (overlay.style.display !== 'none') {
            syncOverlayHeight();
        }
    };
    overlayResizeHandler = updateHeight;
    window.addEventListener('resize', updateHeight);
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', updateHeight);
    }

    const backdrop = document.createElement('div');
    backdrop.className = 'nd-backdrop';
    backdrop.addEventListener('click', hideOverlay);

    const frameWrap = document.createElement('div');
    frameWrap.className = 'nd-frame-wrap';
    frameWrap.style.cssText = 'position:absolute;z-index:1;top:12px;left:12px;right:12px;bottom:12px;';

    const iframe = document.createElement('iframe');
    iframe.id = 'xiaobaix-novel-draw-iframe';
    iframe.src = `${HTML_PATH}?v=${Date.now()}`;
    iframe.style.cssText = 'width:100%;height:100%;border:none;background:#0d1117;display:block;';

    frameWrap.appendChild(iframe);
    overlay.appendChild(backdrop);
    overlay.appendChild(frameWrap);
    document.body.appendChild(overlay);
    syncOverlayFrameLayout();
    // Guarded by isTrustedMessage (origin + source).
    // eslint-disable-next-line no-restricted-syntax
    window.addEventListener('message', handleFrameMessage);
    subscribeGroupPresetRefresh();
}

function showOverlay() {
    if (!overlayCreated) createOverlay();
    const overlay = document.getElementById('xiaobaix-novel-draw-overlay');
    if (overlay) {
        overlay.style.display = 'block';
        syncOverlayHeight();
    }
    console.log('[NovelDraw] showOverlay: frameReady=%s', frameReady);
    if (frameReady) sendInitData();
}

function hideOverlay() {
    agentSettingsSurface?.destroy();
    agentSettingsSurface = null;
    const overlay = document.getElementById('xiaobaix-novel-draw-overlay');
    if (overlay) overlay.remove();
    overlayCreated = false;
    frameReady = false;

    if (overlayResizeHandler) {
        window.removeEventListener('resize', overlayResizeHandler);
        window.visualViewport?.removeEventListener('resize', overlayResizeHandler);
        overlayResizeHandler = null;
    }

    window.removeEventListener('message', handleFrameMessage);
    unsubscribeGroupPresetRefresh();
}

let _sendInitDataTimer = null;
async function sendInitData() {
    // Debounce: Termux/WebView 類環境會在設置 form 值時錯誤觸發 change 事件，
    // 多個 SAVE_* 處理器同時調 sendInitData 造成無限循環 + 配置文件瘋狂上傳。
    if (_sendInitDataTimer) { clearTimeout(_sendInitDataTimer); }
    _sendInitDataTimer = setTimeout(async () => {
        _sendInitDataTimer = null;
        await _doSendInitData();
    }, 300);
}

async function _doSendInitData() {
    console.log('[NovelDraw] sendInitData called');
    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
    if (!iframe?.contentWindow) { console.warn('[NovelDraw] sendInitData: no iframe'); return; }
    // Send the usable settings first; cache/gallery IndexedDB work can be slow for upgraded installs.
    const settings = getRuntimeSettings();
    console.log('[NovelDraw] sendInitData: autoLearn=%s, advancedMode=%s, promptPresets=%d',
        settings.autoLearnCharacters, settings.advancedMode, settings.promptPresets?.length);
    const buildPayload = (stats = { count: 0, sizeMB: 0 }, gallerySummary = {}) => ({
        type: 'INIT_DATA',
        settings: {
            enabled: moduleInitialized,
            mode: settings.mode,
            apiKey: settings.apiKey,
            apiBaseUrl: settings.apiBaseUrl || '',
            sendMode: settings.sendMode || 'frontend',
            useImageBackendJobs: settings.useImageBackendJobs === true,
            insecureTLS: settings.insecureTLS === true,
            apiPresets: settings.apiPresets || [],
            selectedApiPresetId: settings.selectedApiPresetId || OFFICIAL_API_PRESET_ID,
            officialApiPreset: OFFICIAL_API_PRESET,
            timeout: settings.timeout,
            requestDelay: settings.requestDelay,
            cacheDays: getSharedDrawSettings().cacheDays,
            imageTitleMode: getSharedDrawSettings().imageTitleMode,
            autoGenerateImages: getSharedDrawSettings().autoGenerateImages !== false,
            maxImages: getSharedDrawSettings().maxImages,
            easterEggEnabled: getSharedDrawSettings().easterEggEnabled === true,
            easterEggParamsPresetId: getSharedDrawSettings().easterEggParamsPresetId || null,
            saveAsJpeg: getSharedDrawSettings().saveAsJpeg === true,
            jpegQuality: getSharedDrawSettings().jpegQuality,
            autoSaveImages: getSharedDrawSettings().autoSaveImages === true,
            selectedParamsPresetId: settings.selectedParamsPresetId,
            paramsPresets: settings.paramsPresets,
            vibeLibrary: settings.vibeLibrary || { singles: [], groups: [] },
            useWorldInfo: settings.useWorldInfo,
            plannerMaxRetries: settings.plannerMaxRetries,
            characterTags: settings.characterTags,
            characterGroups: settings.characterGroups || [],
            characterGroupPresets: settings.characterGroupPresets || [],
            characterGroupPresetApplied: settings.characterGroupPresetApplied || null,
            hostCharacters: listHostCharacters(),
            activeAvatars: getActiveCharacterAvatars(),
            autoLearnCharacters: !!settings.autoLearnCharacters,
            autoLearnMode: settings.autoLearnMode || 'new_only',
            continuityEnabled: settings.continuityEnabled !== false,
            ...normalizeContinuityLimits(settings),
            danbooruLocalDB: !!settings.danbooruLocalDB,
            overrideSize: settings.overrideSize,
            showFloorButton: settings.showFloorButton !== false,
            showFloatingButton: settings.showFloatingButton === true,
            advancedMode: !!settings.advancedMode,
            promptPresets: settings.promptPresets || [],
            selectedPromptPresetId: settings.selectedPromptPresetId || null,
            modelGuideDefaults: Object.fromEntries(
                Object.values(NOVEL_PROMPT_GUIDES)
                    .map(guideId => [guideId, getLoadedTagGuideById(guideId)]),
            ),
            modelCapabilities: getNovelModelCapabilitiesForUi(),
            worldbooks: settings.worldbooks || DEFAULT_SETTINGS.worldbooks,
            messageFilterRules: settings.messageFilterRules || [],
        },
        defaultPrompts: { ...DEFAULT_PROMPT_CONFIG },
        cacheStats: stats,
        gallerySummary,
    });
    postToIframe(iframe, buildPayload(), 'LittleWhiteBox-NovelDraw');

    let stats = { count: 0, sizeMB: 0 };
    let gallerySummary = {};
    try { stats = await getCacheStats(); } catch (e) { console.warn('[NovelDraw] getCacheStats failed:', e); }
    try { gallerySummary = await getGallerySummary(); } catch (e) { console.warn('[NovelDraw] getGallerySummary failed:', e); }
    const currentIframe = document.getElementById('xiaobaix-novel-draw-iframe');
    if (currentIframe?.contentWindow === iframe.contentWindow) {
        postToIframe(currentIframe, {
            type: 'CACHE_DATA',
            cacheStats: stats,
            gallerySummary,
        }, 'LittleWhiteBox-NovelDraw');
    }
}

function postStatus(state, text, target = '', extra = {}) {
    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
    if (iframe) postToIframe(iframe, { type: 'STATUS', state, text, target, ...extra }, 'LittleWhiteBox-NovelDraw');
}

// ── 沿用角色着装：记忆清单与手动修改（修改按聊天存在 chatMetadata.LittleWhiteBox.continuityEdits）──
// 只在本次运行内排队，读图、写入和回传完成后才处理下一次操作（包括移除和重置）。
let continuityEditQueue = Promise.resolve();

function readContinuityEdits(ctx) {
    return normalizeContinuityEdits(ctx?.chatMetadata?.LittleWhiteBox?.continuityEdits);
}

async function writeContinuityEdits(ctx, edits) {
    const metadata = ctx?.chatMetadata;
    if (!metadata || typeof metadata !== 'object') return;
    const store = metadata.LittleWhiteBox && typeof metadata.LittleWhiteBox === 'object'
        ? metadata.LittleWhiteBox
        : (metadata.LittleWhiteBox = {});
    if (edits.length) store.continuityEdits = edits;
    else delete store.continuityEdits;
    await ctx.saveMetadata?.();
}

const hasChatFloorContext = ctx => Array.isArray(ctx?.chat) && Boolean(ctx?.chatId);

// 服装记忆的读取范围（设置里的数字；没设或写错就用默认）。
function continuityLimits() {
    const { continuityMaxFloors, continuityMaxEntries } = normalizeContinuityLimits(getRuntimeSettings());
    return { maxFloors: continuityMaxFloors, maxEntries: continuityMaxEntries };
}

async function loadContinuityMemoryRecords(ctx, stats = null) {
    return getContinuityImageRecords({ chat: ctx.chat, beforeMessageId: ctx.chat.length, maxFloors: continuityLimits().maxFloors, stats });
}

function allContinuityCharacters() {
    return expandCharacterForms(selectEnabledCharacters(characterLibraryFromSettings(getRuntimeSettings())));
}

// scanned：编辑记忆时刚读过的 { records, scan, characters }（编辑只改聊天元数据，记录仍有效），带上就不用再读一遍。
async function postContinuityMemory(scanned = null) {
    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
    if (!iframe) return;
    const ctx = getContext();
    const withChat = hasChatFloorContext(ctx);
    const limits = continuityLimits();
    const scan = scanned?.scan ?? {};
    const entries = withChat
        ? buildContinuityMemoryView(scanned?.records ?? await loadContinuityMemoryRecords(ctx, scan), readContinuityEdits(ctx), {
            characters: scanned?.characters ?? allContinuityCharacters(),
            beforeMessageId: ctx.chat.length,
            maxEntries: limits.maxEntries,
        })
        : [];
    postToIframe(iframe, { type: 'CONTINUITY_MEMORY', hasChat: withChat, entries, scan: withChat ? { ...scan, maxFloors: limits.maxFloors } : null }, 'LittleWhiteBox-NovelDraw');
}

function enqueueContinuityMemoryEdit(ctx, data) {
    const chatId = ctx?.chatId;
    const chat = ctx?.chat;
    const isCurrentChat = () => {
        const current = getContext();
        return current?.chatId === chatId && current?.chat === chat;
    };
    continuityEditQueue = continuityEditQueue.then(async () => {
        try {
            let scanned = null;
            if (hasChatFloorContext(ctx) && isCurrentChat()) {
                const characters = allContinuityCharacters();
                const resolver = createContinuityNameResolver(characters);
                const scan = {};
                const records = await loadContinuityMemoryRecords(ctx, scan);
                // 排队或读图期间已离开这份聊天，就只刷新当前聊天，不转移未完成的修改。
                if (isCurrentChat()) {
                    scanned = { records, scan, characters };
                    const next = updateContinuityEdits(readContinuityEdits(ctx), {
                        op: data.op,
                        name: data.name,
                        form: data.form,
                        appear: data.appear,
                        costume: stripEmptyCostumeText(data.costume),
                        afterSlotId: getContinuityEditAnchor(records),
                    }, { resolver });
                    await writeContinuityEdits(ctx, next);
                }
            }
            await postContinuityMemory(isCurrentChat() ? scanned : null);
        } catch (error) {
            console.warn('[NovelDraw] 修改沿用角色着装记忆失败:', error);
            postStatus('error', `修改服装记忆失败：${error.message || error}`);
        }
    });
    return continuityEditQueue;
}

function postGroupPresetContext() {
    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
    if (!iframe?.contentWindow || !frameReady) return;
    postToIframe(iframe, {
        type: 'GROUP_PRESET_CONTEXT',
        activeAvatars: getActiveCharacterAvatars(),
        hostCharacters: listHostCharacters(),
    }, 'LittleWhiteBox-NovelDraw');
}

let groupPresetUnsubscribers = [];
function subscribeGroupPresetRefresh() {
    unsubscribeGroupPresetRefresh();
    groupPresetUnsubscribers = [
        onGroupPresetApplied(() => { if (frameReady) void sendInitData(); }),
        onGroupPresetContextChanged(() => postGroupPresetContext()),
    ];
}

function unsubscribeGroupPresetRefresh() {
    groupPresetUnsubscribers.splice(0).forEach((off) => { try { off(); } catch { /* 忽略 */ } });
}

function describeGroupPresetApply(result) {
    if (result?.status === 'applied') {
        return result.changed ? `已应用“${result.presetName}”：${result.changedCount} 个分组开关变化` : `“${result.presetName}”的分组开关已是目标状态，无变化`;
    }
    if (result?.status === 'preset-missing') return '预设不存在，请刷新后重试';
    if (result?.status === 'no-presets') return '还没有可应用的预设';
    return `应用分组预设失败${result?.message ? `：${result.message}` : ''}`;
}

function getAgentSettingsSurfaceRoot() {
    return document.getElementById('xiaobaix-novel-draw-iframe')
        ?.contentDocument
        ?.getElementById('nd-agent-settings-surface') || null;
}

function ensureAgentSettingsSurface() {
    agentSettingsSurface = attachDrawAgentSettingsSurface({
        surface: agentSettingsSurface,
        getRoot: getAgentSettingsSurfaceRoot,
        showToast: (message) => toastr.info(String(message || ''), 'Agent API'),
        source: 'draw-novelai',
        logPrefix: 'NovelDraw',
    });
    return agentSettingsSurface;
}

const TEST_SLOT_ID = 'novelai-quick-test';

async function pushTestHistory() {
    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
    if (!iframe) return;
    const previews = await getPreviewsBySlot(TEST_SLOT_ID);
    const items = previews
        .filter(p => p.base64)
        .map(p => ({ imgId: p.imgId, url: getPreviewDisplayUrl(p) }));
    postToIframe(iframe, { type: 'TEST_RESULT', items }, 'LittleWhiteBox-NovelDraw');
}

// 把画廊记录压成小体积 JPEG dataURL，作为画师串预设缩略图候选项。
// 优先复用记录里已存的 thumbBase64（256px data URL），避免解码整张原图：
// 批次生成时全尺寸 base64 blob 在行动端 WebView 常解碼失败，缩图会被静默丢弃。
// 远程 savedUrl 跨域会污染画布导致导出失败，失败时返回空串由调用方跳过。
function createThumbnailDataUrlFromPreview(record, maxDim = 160) {
    return new Promise((resolve) => {
        const thumbBase64 = typeof record?.thumbBase64 === 'string' ? record.thumbBase64.trim() : '';
        const url = thumbBase64
            ? (thumbBase64.startsWith('data:') ? thumbBase64 : `data:image/jpeg;base64,${thumbBase64}`)
            : getPreviewDisplayUrl(record);
        if (!url || typeof Image === 'undefined') { resolve(''); return; }
        const img = new Image();
        let settled = false;
        const finish = (value) => { if (!settled) { settled = true; resolve(value); } };
        img.onload = () => {
            try {
                const w0 = img.naturalWidth || img.width;
                const h0 = img.naturalHeight || img.height;
                if (!w0 || !h0) return finish('');
                const scale = Math.min(1, maxDim / Math.max(w0, h0));
                const w = Math.max(1, Math.round(w0 * scale));
                const h = Math.max(1, Math.round(h0 * scale));
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                // JPEG 无 alpha 通道，先铺白底防止透明 PNG 变黑
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, w, h);
                ctx.drawImage(img, 0, 0, w, h);
                finish(canvas.toDataURL('image/jpeg', 0.82));
            } catch {
                finish('');
            }
        };
        img.onerror = () => finish('');
        img.src = url;
    });
}

async function pushPresetThumbCandidates(iframe, { requestId, presetId, all }) {
    const { matched, others } = await getThumbnailCandidates(presetId);
    const limit = 60;
    // 「显示全部」按时间合并 matched+others，避免本预设记录过多时把其他图挤出 60 张上限
    const pool = (all
        ? [...matched, ...others].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
        : matched).slice(0, limit);
    const images = [];
    for (const record of pool) {
        const thumb = await createThumbnailDataUrlFromPreview(record);
        if (!thumb) continue;
        images.push({
            imgId: record.imgId,
            thumb,
            matched: Boolean(presetId) && record.presetId === String(presetId),
            timestamp: record.timestamp || 0,
            title: String(record.title || '').slice(0, 60),
            tags: String(record.tags || record.positive || '').slice(0, 120),
        });
    }
    postToIframe(iframe, {
        type: 'PRESET_THUMB_CANDIDATES_DATA',
        requestId,
        presetId: String(presetId || ''),
        images,
    }, 'LittleWhiteBox-NovelDraw');
}

async function handleFrameMessage(event) {
    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
    if (!isTrustedMessage(event, iframe, 'NovelDraw-Frame')) return;
    const data = event.data;
    console.log('[NovelDraw] handleFrameMessage:', data.type);

    switch (data.type) {
        case 'FRAME_READY':
            frameReady = true;
            sendInitData();
            ensureAgentSettingsSurface();
            // 若本地 Danbooru DB 已启用，预加载（失败只警告，不修改用户设置）
            if (getSharedDrawSettings().danbooruLocalDB) {
                const datUrl = `${extensionFolderPath}/modules/draw/shared/data/danbooru-chars.dat`;
                loadLocalDanbooruDB(datUrl).catch(e => {
                    console.warn('[NovelDraw] Eager load of local Danbooru DB failed:', e);
                });
            }
            break;

        case 'CLOSE':
            hideOverlay();
            break;

        case 'SAVE_MODE': {
            await updateSettingsPersistent((settings) => {
                settings.mode = data.mode || settings.mode;
            }, '已保存');
            import('./floating-panel.js').then(m => m.updateAutoModeUI?.());
            break;
        }

        case 'SAVE_BUTTON_MODE': {
            const ok = await updateSettingsPersistent((settings) => {
                if (typeof data.showFloorButton === 'boolean') settings.showFloorButton = data.showFloorButton;
                if (typeof data.showFloatingButton === 'boolean') settings.showFloatingButton = data.showFloatingButton;
            }, '已保存');
            if (ok) {
                const s = getSettings();
                try {
                    const fp = await import('./floating-panel.js');
                    fp.updateButtonVisibility?.(s.showFloorButton !== false, s.showFloatingButton === true);
                } catch {}
                if (s.showFloorButton !== false && typeof ensureNovelDrawPanelRef === 'function') {
                    const context = getContext();
                    const chat = context.chat || [];
                    chat.forEach((message, messageId) => {
                        if (!message || message.is_user) return;
                        const messageEl = document.querySelector(`.mes[mesid="${messageId}"]`);
                        if (!messageEl) return;
                        ensureNovelDrawPanelRef?.(messageEl, messageId);
                    });
                }
                sendInitData();
            }
            break;
        }

        case 'SAVE_API_KEY': {
            await updateSettingsPersistent((settings) => {
                settings.apiKey = typeof data.apiKey === 'string' ? data.apiKey : settings.apiKey;
                const active = settings.apiPresets.find(p => p.id === settings.selectedApiPresetId);
                if (active) commitFlatFieldsToApiPreset(settings, active);
            }, '已保存', { target: 'api' });
            break;
        }

        case 'SAVE_API_CONFIG': {
            const nextTimeout = typeof data.timeout === 'number' && data.timeout > 0
                ? data.timeout
                : null;
            const providerOk = await updateSettingsPersistent((settings) => {
                if (typeof data.apiKey === 'string') {
                    settings.apiKey = data.apiKey.trim();
                }
                if (typeof data.apiBaseUrl === 'string') {
                    settings.apiBaseUrl = data.apiBaseUrl.trim();
                }
                if (data.sendMode === 'frontend' || data.sendMode === 'backend') {
                    settings.sendMode = data.sendMode;
                }
                if (typeof data.useImageBackendJobs === 'boolean') {
                    settings.useImageBackendJobs = data.useImageBackendJobs;
                }
                if (typeof data.insecureTLS === 'boolean') {
                    settings.insecureTLS = data.insecureTLS;
                }
                // 扁平字段恒等于当前选中预设：同步回该条预设，避免切换时丢失本次编辑。
                const active = settings.apiPresets.find(p => p.id === settings.selectedApiPresetId);
                if (active) commitFlatFieldsToApiPreset(settings, active);
                if (data.requestDelay?.min > 0 && data.requestDelay?.max > 0) {
                    settings.requestDelay = data.requestDelay;
                }
            }, '已保存', { notify: false, silent: false });
            const sharedOk = nextTimeout == null || await updateSharedSettingsPersistent((settings) => {
                settings.timeout = nextTimeout;
            }, '已保存', { notify: false, silent: false });
            postStatus(providerOk && sharedOk ? 'success' : 'error', providerOk && sharedOk ? '已保存' : '保存失败', 'api');
            break;
        }

        // ── 多套 API 预设：切换 / 保存 / 新增 / 删除 ──
        // 预设只是「编辑期的一组值」，靠这些操作同步扁平字段（请求层唯一来源）生效。
        case 'SWITCH_API_PRESET': {
            const targetId = String(data.id || OFFICIAL_API_PRESET_ID);
            if (!getSettings().apiPresets.some(p => p.id === targetId)) {
                postStatus('error', '预设不存在', 'api-preset');
                break;
            }
            // 同一次 mutation 内完成：先提交出方（当前选中条的扁平字段值），再载入入方。
            const ok = await updateSettingsPersistent((settings) => {
                const outgoingId = settings.selectedApiPresetId;
                const outgoing = settings.apiPresets.find(p => p.id === outgoingId);
                if (outgoing && outgoingId !== targetId) commitFlatFieldsToApiPreset(settings, outgoing);
                const incoming = settings.apiPresets.find(p => p.id === targetId);
                if (!incoming) return;
                applyApiPresetToFlatFields(settings, incoming);
                settings.selectedApiPresetId = targetId;
            }, '已切换预设', { target: 'api-preset' });
            if (ok) sendInitData();
            break;
        }

        case 'SAVE_API_PRESET': {
            const targetId = String(data.id || getSettings().selectedApiPresetId || OFFICIAL_API_PRESET_ID);
            const fields = {
                apiKey: typeof data.apiKey === 'string' ? data.apiKey.trim() : undefined,
                apiBaseUrl: typeof data.apiBaseUrl === 'string' ? data.apiBaseUrl.trim() : undefined,
                sendMode: (data.sendMode === 'frontend' || data.sendMode === 'backend') ? data.sendMode : undefined,
                insecureTLS: typeof data.insecureTLS === 'boolean' ? data.insecureTLS : undefined,
                useImageBackendJobs: typeof data.useImageBackendJobs === 'boolean' ? data.useImageBackendJobs : undefined,
            };
            const ok = await updateSettingsPersistent((settings) => {
                settings.selectedApiPresetId = targetId;
                // 扁平字段同步为该组值（请求层唯一来源）。
                if (fields.apiKey !== undefined) settings.apiKey = fields.apiKey;
                if (fields.apiBaseUrl !== undefined) settings.apiBaseUrl = fields.apiBaseUrl;
                if (fields.sendMode !== undefined) settings.sendMode = fields.sendMode;
                if (fields.insecureTLS !== undefined) settings.insecureTLS = fields.insecureTLS;
                if (fields.useImageBackendJobs !== undefined) settings.useImageBackendJobs = fields.useImageBackendJobs;
                // 写进当前选中的那条（官方或自订皆同）；找不到条目时只保留扁平字段。
                const item = settings.apiPresets.find(p => p.id === targetId);
                if (item) {
                    if (fields.apiKey !== undefined) item.apiKey = fields.apiKey;
                    if (fields.apiBaseUrl !== undefined) item.apiBaseUrl = fields.apiBaseUrl;
                    if (fields.sendMode !== undefined) item.sendMode = fields.sendMode;
                    if (fields.insecureTLS !== undefined) item.insecureTLS = fields.insecureTLS;
                    if (fields.useImageBackendJobs !== undefined) item.useImageBackendJobs = fields.useImageBackendJobs;
                }
            }, '已保存', { target: 'api-preset' });
            if (ok) sendInitData();
            break;
        }

        case 'ADD_API_PRESET': {
            const name = typeof data.name === 'string' ? data.name.trim() : '';
            if (!name) {
                postStatus('error', '请输入预设名称', 'api-preset');
                break;
            }
            if (getSettings().apiPresets.some(p => p.name === name)) {
                postStatus('error', '预设名称已存在', 'api-preset');
                break;
            }
            const id = generateSlotId();
            const ok = await updateSettingsPersistent((settings) => {
                const preset = { id, name };
                // 新条目复制当前扁平字段的值，建立后选中它。
                commitFlatFieldsToApiPreset(settings, preset);
                settings.apiPresets.push(preset);
                settings.selectedApiPresetId = id;
            }, '已创建', { target: 'api-preset' });
            if (ok) sendInitData();
            break;
        }

        case 'DEL_API_PRESET': {
            const targetId = String(data.id || '');
            if (!targetId || targetId === OFFICIAL_API_PRESET_ID) {
                postStatus('error', '官方预设不可删除', 'api-preset');
                break;
            }
            const ok = await updateSettingsPersistent((settings) => {
                const idx = settings.apiPresets.findIndex(p => p.id === targetId);
                if (idx < 0) return;
                settings.apiPresets.splice(idx, 1);
                if (settings.selectedApiPresetId === targetId) {
                    // 删除的是当前选中项：回落到官方并载入官方自己的那组值。
                    settings.selectedApiPresetId = OFFICIAL_API_PRESET_ID;
                    const official = settings.apiPresets.find(p => p.id === OFFICIAL_API_PRESET_ID);
                    if (official) applyApiPresetToFlatFields(settings, official);
                }
            }, '已删除', { target: 'api-preset' });
            if (ok) sendInitData();
            break;
        }

        case 'SAVE_TIMEOUT': {
            const nextTimeout = typeof data.timeout === 'number' && data.timeout > 0
                ? data.timeout
                : null;
            const providerOk = await updateSettingsPersistent((settings) => {
                if (data.requestDelay?.min > 0 && data.requestDelay?.max > 0) settings.requestDelay = data.requestDelay;
            }, '已保存', { notify: false, silent: false });
            const sharedOk = nextTimeout == null || await updateSharedSettingsPersistent((settings) => {
                settings.timeout = nextTimeout;
            }, '已保存', { notify: false, silent: false });
            postStatus(providerOk && sharedOk ? 'success' : 'error', providerOk && sharedOk ? '已保存' : '保存失败', 'api');
            break;
        }

        case 'SAVE_CACHE_DAYS': {
            const nextDays = normalizeSharedCacheDays(data.cacheDays, getSharedDrawSettings().cacheDays);
            const ok = await updateSharedDrawSettingsPersistent((settings) => {
                settings.cacheDays = nextDays;
            }, '已保存', { notify: false, silent: false });
            postStatus(ok ? 'success' : 'error', ok ? '已保存' : '保存失败', 'gallery');
            if (ok) sendInitData();
            break;
        }

        case 'SAVE_JPEG': {
            const nextJpeg = data.saveAsJpeg === true;
            const nextQuality = Math.max(0.1, Math.min(1, Number(data.jpegQuality) || 0.8));
            const ok = await updateSharedDrawSettingsPersistent((settings) => {
                settings.saveAsJpeg = nextJpeg;
                settings.jpegQuality = nextQuality;
            }, '已保存', { notify: false, silent: false });
            postStatus(ok ? 'success' : 'error',
                ok ? (nextJpeg ? `已启用 JPEG（品質 ${nextQuality}）` : '已关闭 JPEG 转换') : '保存失败',
                'gallery');
            if (ok) sendInitData();
            break;
        }

        case 'SAVE_AUTO_SAVE_IMAGES': {
            const nextAutoSave = data.autoSaveImages === true;
            const ok = await updateSharedDrawSettingsPersistent((settings) => {
                // 记录开启时刻：开关打开之前生成的图不算「新图」，不会被自动保存；关闭则清零
                settings.autoSaveImages = nextAutoSave;
                settings.autoSaveImagesSince = nextAutoSave ? Date.now() : 0;
            }, '已保存', { notify: false, silent: false });
            postStatus(ok ? 'success' : 'error',
                ok ? (nextAutoSave ? '已开启自动保存新图' : '已关闭自动保存新图') : '保存失败',
                'gallery');
            if (ok) sendInitData();
            break;
        }

        case 'BATCH_LOAD_PREVIEWS': {
            const { getAllPreviewsLight } = await import('../../shared/gallery-cache.js');
            try {
                const previews = await getAllPreviewsLight();
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'BATCH_PREVIEWS_LOADED', previews }, 'LittleWhiteBox-NovelDraw');
            } catch (e) {
                console.error('[NovelDraw] batch load failed:', e);
            }
            break;
        }

        case 'BATCH_DELETE': {
            const { deletePreview } = await import('../../shared/gallery-cache.js');
            const ids = Array.isArray(data.ids) ? data.ids : [];
            try {
                for (const id of ids) await deletePreview(id);
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'BATCH_DELETED', ok: true, count: ids.length }, 'LittleWhiteBox-NovelDraw');
            } catch (e) {
                console.error('[NovelDraw] batch delete failed:', e);
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'BATCH_DELETED', ok: false, message: e?.message || String(e) }, 'LittleWhiteBox-NovelDraw');
            }
            break;
        }

        case 'BATCH_DOWNLOAD': {
            // iOS WebView 會吞掉連續的多張 <a download>，改打包成單一 ZIP 導出，一次彈窗全部保存。
            const { getPreview, getBase64ImagePayload } = await import('../../shared/gallery-cache.js');
            const { zipSync } = await import('../../../../libs/fflate.mjs');
            const ids = Array.isArray(data.ids) ? data.ids : [];
            try {
                const files = {};
                let saved = 0, failed = 0;
                const usedNames = new Set();
                for (const id of ids) {
                    const p = await getPreview(id);
                    if (!p?.base64) { failed++; continue; }
                    const payload = getBase64ImagePayload(p.base64);
                    if (!payload.base64) { failed++; continue; }
                    const ts = new Date(p.timestamp || Date.now()).toISOString().replace(/[:.]/g, '-');
                    let name = `${p.characterName || 'image'}-${p.imgId}-${ts}.${payload.format}`;
                    // 同名衝突防覆蓋（imgId 相同但多選的罕見情況）
                    let seq = 2;
                    while (usedNames.has(name)) name = `${p.characterName || 'image'}-${p.imgId}-${ts}-${seq++}.${payload.format}`;
                    usedNames.add(name);
                    const binary = atob(payload.base64);
                    const bytes = new Uint8Array(binary.length);
                    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                    // PNG/JPEG 本身已壓縮，ZIP 用 store 模式（level 0）省 CPU 和內存
                    files[name] = [bytes, { level: 0 }];
                    saved++;
                }
                if (!saved) throw new Error('沒有可導出的圖片');
                const zipped = zipSync(files, { level: 0 });
                const blob = new Blob([zipped], { type: 'application/zip' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `gallery-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.zip`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 10000);
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'BATCH_DOWNLOADED', ok: true, saved, failed }, 'LittleWhiteBox-NovelDraw');
            } catch (e) {
                console.error('[NovelDraw] batch download failed:', e);
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'BATCH_DOWNLOADED', ok: false, message: e?.message || String(e) }, 'LittleWhiteBox-NovelDraw');
            }
            break;
        }

        case 'CONVERT_LEGACY_JPEG': {
            const { convertLegacyPreviewsToJpeg } = await import('../../shared/gallery-cache.js');
            const settings = getSharedDrawSettings();
            try {
                const stats = await convertLegacyPreviewsToJpeg({
                    quality: settings.jpegQuality,
                    onProgress: (done, total) => {
                        if (total > 10 && (done % 10 === 0 || done === total)) {
                            postStatus('info', `舊圖轉換中… ${done}/${total}`, 'gallery');
                        }
                    },
                });
                const savedMB = (stats.savedBytes / 1024 / 1024).toFixed(1);
                postStatus('success',
                    `已轉換 ${stats.converted} 張，節省 ${savedMB} MB${stats.failed ? `，失敗 ${stats.failed} 張` : ''}`,
                    'gallery');
                sendInitData();
            } catch (e) {
                console.error('[NovelDraw] legacy JPEG conversion failed:', e);
                postStatus('error', `轉換失敗：${e?.message || e}`, 'gallery');
            } finally {
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'CONVERT_LEGACY_DONE' }, 'LittleWhiteBox-NovelDraw');
            }
            break;
        }


        case 'SAVE_IMAGE_TITLE_MODE': {
            const nextMode = normalizeImageTitleMode(data.imageTitleMode, getSharedDrawSettings().imageTitleMode);
            const ok = await updateSharedDrawSettingsPersistent((settings) => {
                settings.imageTitleMode = nextMode;
            }, '已保存', { notify: false, silent: false });
            if (ok) renderAllDrawPreviews?.({ force: true });
            break;
        }

        case 'SAVE_AUTO_GENERATE_IMAGES': {
            const nextAuto = data.autoGenerateImages === true;
            const ok = await updateSharedDrawSettingsPersistent((settings) => {
                settings.autoGenerateImages = nextAuto;
            }, '已保存', { notify: false, silent: false });
            const message = !ok ? '保存失败' : nextAuto ? '已开启自动排队' : '已关闭自动排队，需逐张手动生成';
            postStatus(ok ? 'success' : 'error', message, 'api');
            break;
        }

        case 'SAVE_MAX_IMAGES': {
            const nextMax = Math.max(0, Math.min(20, Math.floor(Number(data.maxImages) || 0)));
            const ok = await updateSharedDrawSettingsPersistent((settings) => {
                settings.maxImages = nextMax;
            }, '已保存', { notify: false, silent: false });
            if (ok) {
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'STATE_PATCH', patch: { maxImages: nextMax } }, 'LittleWhiteBox-NovelDraw');
            }
            postStatus(ok ? 'success' : 'error', ok ? '已保存要求出图数' : '保存失败', 'api');
            break;
        }

        case 'SAVE_EASTER_EGG': {
            const nextEnabled = data.easterEggEnabled === true;
            const ok = await updateSharedDrawSettingsPersistent((settings) => {
                settings.easterEggEnabled = nextEnabled;
            }, '已保存', { notify: false, silent: false });
            if (ok) {
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'STATE_PATCH', patch: { easterEggEnabled: nextEnabled } }, 'LittleWhiteBox-NovelDraw');
            }
            postStatus(ok ? 'success' : 'error', ok ? (nextEnabled ? '已开启彩蛋图' : '已关闭彩蛋图') : '保存失败', 'api');
            break;
        }

        case 'SAVE_EASTER_EGG_PRESET': {
            const rawId = data.easterEggParamsPresetId;
            const nextId = rawId == null || String(rawId).trim() === '' ? null : String(rawId);
            const ok = await updateSharedDrawSettingsPersistent((settings) => {
                settings.easterEggParamsPresetId = nextId;
            }, '已保存', { notify: false, silent: false });
            if (ok) {
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, { type: 'STATE_PATCH', patch: { easterEggParamsPresetId: nextId } }, 'LittleWhiteBox-NovelDraw');
            }
            postStatus(ok ? 'success' : 'error', ok ? '已保存彩蛋画师串预设' : '保存失败', 'api');
            break;
        }

        case 'TEST_API': {
            try {
                postStatus('loading', '测试中...', 'api');
                await testApiConnection(data.apiKey, data.apiBaseUrl, {
                    sendMode: data.sendMode,
                    insecure: data.insecureTLS,
                    timeout: data.timeout,
                    model: data.model,
                });
                postStatus('success', '连接成功', 'api');
            } catch (e) {
                postStatus('error', e?.message, 'api');
            }
            break;
        }

        case 'CHECK_BACKEND_PLUGIN': {
            const status = await checkBackendPluginStatus();
            const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
            if (iframe) postToIframe(iframe, { type: 'BACKEND_PLUGIN_STATUS', status }, 'LittleWhiteBox-NovelDraw');
            break;
        }

        // Vibe：设置页上传参考图后请求 /ai/encode-vibe 编码（浏览器直连，用当前 API Key / 端点）
        case 'ENCODE_VIBE': {
            try {
                const s = getSettings();
                const encoding = await encodeVibeReference({
                    apiKey: String(s.apiKey || '').trim(),
                    apiBaseUrl: String(s.apiBaseUrl || '').trim(),
                    imageBase64: String(data.image || ''),
                    model: String(data.model || ''),
                    informationExtracted: Number(data.informationExtracted),
                });
                if (iframe) postToIframe(iframe, {
                    type: 'ENCODE_VIBE_RESULT',
                    requestId: data.requestId,
                    ok: true,
                    encoding,
                }, 'LittleWhiteBox-NovelDraw');
            } catch (error) {
                console.error('[NovelDraw] ENCODE_VIBE 失败:', error);
                if (iframe) postToIframe(iframe, {
                    type: 'ENCODE_VIBE_RESULT',
                    requestId: data.requestId,
                    ok: false,
                    message: error?.message || 'Vibe 编码失败',
                }, 'LittleWhiteBox-NovelDraw');
            }
            break;
        }

        case 'SAVE_PARAMS_PRESET': {
            const silent = data.silent === true;
            const ok = await updateSettingsPersistent((settings) => {
                if (data.selectedParamsPresetId) settings.selectedParamsPresetId = data.selectedParamsPresetId;
                if (Array.isArray(data.paramsPresets) && data.paramsPresets.length > 0) {
                    settings.paramsPresets = data.paramsPresets;
                }
            }, silent ? '' : '已保存', { target: 'params', notify: !silent, silent });
            if (ok && !silent) {
                sendInitData();
                try {
                    const { refreshPresetSelect } = await import('./floating-panel.js');
                    refreshPresetSelect?.();
                } catch {}
            }
            break;
        }

        // Vibe 库是全局资源（编码花点数），UI 端在上传/编码完成/删除/导入/存组后整体回存。
        // 静默保存且不回推 INIT_DATA：编码是异步多步流程，回推会替换 UI 持有的对象引用导致丢编码。
        case 'SAVE_VIBE_LIBRARY': {
            await updateSettingsPersistent((settings) => {
                if (data.vibeLibrary && typeof data.vibeLibrary === 'object') {
                    settings.vibeLibrary = normalizeVibeLibrary(data.vibeLibrary);
                }
            }, '', { notify: false, silent: true });
            break;
        }

        case 'ADD_PARAMS_PRESET': {
            const id = generateSlotId();
            const base = getActiveParamsPreset() || DEFAULT_PARAMS_PRESET;
            const ok = await updateSettingsPersistent((settings) => {
                const copy = cloneSettingsObject(base);
                copy.id = id;
                copy.name = (typeof data.name === 'string' && data.name.trim()) ? data.name.trim() : `配置-${settings.paramsPresets.length + 1}`;
                settings.paramsPresets.push(copy);
                settings.selectedParamsPresetId = id;
            }, '已创建', { target: 'params' });
            if (ok) {
                sendInitData();
                try {
                    const { refreshPresetSelect } = await import('./floating-panel.js');
                    refreshPresetSelect?.();
                } catch {}
            }
            break;
        }

        case 'DEL_PARAMS_PRESET': {
            const s = getSettings();
            if (s.paramsPresets.length <= 1) {
                postStatus('error', '至少保留一个预设', 'params');
                break;
            }
            const targetId = data.id ? String(data.id) : null;
            const ok = await updateSettingsPersistent((settings) => {
                const idx = settings.paramsPresets.findIndex(p => p.id === (targetId || settings.selectedParamsPresetId));
                if (idx < 0) return;
                const removedId = settings.paramsPresets[idx].id;
                settings.paramsPresets.splice(idx, 1);
                settings.selectedParamsPresetId = removedId === settings.selectedParamsPresetId
                    ? (settings.paramsPresets[0]?.id || null)
                    : settings.selectedParamsPresetId;
            }, '已删除', { target: 'params' });
            if (ok) {
                sendInitData();
                try {
                    const { refreshPresetSelect } = await import('./floating-panel.js');
                    refreshPresetSelect?.();
                } catch {}
            }
            break;
        }

        // ═══════════════════════════════════════════════════════════════
        // 新增：云端预设
        // ═══════════════════════════════════════════════════════════════
        case 'OPEN_CLOUD_PRESETS': {
            openCloudPresetsModal(async (presetData) => {
                const generateVibeLibId = () => `vibe-${createVibeCacheKey()}`;
                const {
                    preset: newPreset,
                    warnings: importWarnings,
                    vibeImports = [],
                    vibeGroup = null,
                } = parsePresetData(presetData, generateSlotId, generateVibeLibId);
                let overwritten = false;
                const ok = await updateSettingsPersistent((settings) => {
                    // 随云端预设内联的 Vibe 单项合入全局库：
                    // 同原图去重复用已有项并补齐其缺失的模型编码，引用 id 重写到合库结果
                    const library = settings.vibeLibrary || (settings.vibeLibrary = { singles: [], groups: [] });
                    if (!Array.isArray(library.singles)) library.singles = [];
                    if (!Array.isArray(library.groups)) library.groups = [];
                    const resolvedIdMap = new Map();
                    vibeImports.forEach((imported) => {
                        const existing = imported.image
                            ? library.singles.find(s => s.image === imported.image)
                            : null;
                        if (existing) {
                            if (!existing.encodings || typeof existing.encodings !== 'object') {
                                existing.encodings = {};
                            }
                            Object.entries(imported.encodings || {}).forEach(([key, value]) => {
                                if (!existing.encodings[key]) existing.encodings[key] = value;
                            });
                            resolvedIdMap.set(imported.id, existing.id);
                        } else {
                            library.singles.push(imported);
                            resolvedIdMap.set(imported.id, imported.id);
                        }
                    });

                    if (vibeGroup) {
                        // 组模式：成员 id 按去重结果重写，组随预设一起重建入库
                        vibeGroup.members = vibeGroup.members
                            .map(m => resolvedIdMap.has(m.id) ? { ...m, id: resolvedIdMap.get(m.id) } : m)
                            .filter(m => library.singles.some(s => s.id === m.id));
                        if (vibeGroup.members.length) {
                            library.groups.push(vibeGroup);
                        } else {
                            // 成员全部失效时退回无 Vibe（newPreset.vibe.groupId 指向的组不存在，
                            // ensurePresetVibeReady 会静默回退空 selections）
                            newPreset.vibe = { groupId: '', selections: [] };
                        }
                    } else if (Array.isArray(newPreset.vibe?.selections) && resolvedIdMap.size) {
                        newPreset.vibe.selections = newPreset.vibe.selections
                            .map(sel => resolvedIdMap.has(sel.id) ? { ...sel, id: resolvedIdMap.get(sel.id) } : sel)
                            .filter(sel => library.singles.some(s => s.id === sel.id));
                    }

                    // 同名预设直接覆盖（保留原 id），不产生重复项
                    const existingIdx = settings.paramsPresets.findIndex(p => p.name === newPreset.name);
                    if (existingIdx >= 0) {
                        newPreset.id = settings.paramsPresets[existingIdx].id;
                        settings.paramsPresets[existingIdx] = newPreset;
                        overwritten = true;
                    } else {
                        settings.paramsPresets.push(newPreset);
                    }
                    settings.selectedParamsPresetId = newPreset.id;
                }, overwritten ? `已覆盖同名预设: ${newPreset.name}` : `已导入: ${newPreset.name}`, { target: 'params' });
                if (ok) {
                    await notifySettingsUpdated();
                    sendInitData();
                    if (importWarnings.length) showToast(importWarnings.join('；'), 'info', 5000);
                }
            });
            break;
        }
        case 'IMPORT_CHATU8_PRESETS': {
            const dataObj = data.payload;
            // 检查是不是符合 chatu8 的格式 { "presets": { "名字": { "fixedPrompt": "..." } } }
            if (!dataObj || !dataObj.presets || typeof dataObj.presets !== 'object') {
                postStatus('error', '导入失败：不是有效的 ChatU8 格式', 'params');
                break;
            }

            // 提取数据并保存到小白X设置中
            const importedImages = (dataObj.images && typeof dataObj.images === 'object') ? dataObj.images : {};
            const importedVibes = (dataObj.vibes && typeof dataObj.vibes === 'object') ? dataObj.vibes : null;
            // 提前统计新增 / 覆盖数量，用于顶部卡片绿色状态文案
            const importEntries = Object.entries(dataObj.presets)
                .filter(([, presetData]) => presetData && typeof presetData === 'object');
            if (!importEntries.length) {
                postStatus('error', '文件中没有找到可导入的预设', 'params');
                break;
            }
            const existingPresetNames = new Set((getSettings().paramsPresets || []).map(p => p.name));
            let importNewCount = 0;
            let importOverwriteCount = 0;
            for (const [presetName] of importEntries) {
                if (existingPresetNames.has(presetName)) importOverwriteCount++;
                else importNewCount++;
            }
            updateSettingsPersistent(async (settings) => {
                // ── 先合入文件携带的 Vibe 库（单项/组），全部重发新 id，避免与本地冲突 ──
                const vibeSingleIdMap = new Map();
                const vibeGroupIdMap = new Map();
                if (importedVibes) {
                    const library = settings.vibeLibrary || (settings.vibeLibrary = { singles: [], groups: [] });
                    if (!Array.isArray(library.singles)) library.singles = [];
                    if (!Array.isArray(library.groups)) library.groups = [];
                    (Array.isArray(importedVibes.singles) ? importedVibes.singles : []).forEach((raw) => {
                        if (!raw || typeof raw !== 'object') return;
                        const encodings = raw.encodings && typeof raw.encodings === 'object' ? raw.encodings : {};
                        const image = String(raw.image || '');
                        const hasEncoding = Object.values(encodings).some(v => typeof v === 'string' && v);
                        if (!image && !hasEncoding) return;
                        // 同原图去重：复用本地/本批次已有的单项，只补齐缺失编码
                        const newId = `vibe-${createVibeCacheKey()}`;
                        const prior = image ? library.singles.find(s => s.image === image) : null;
                        if (prior) {
                            Object.entries(encodings).forEach(([key, value]) => {
                                if (typeof value === 'string' && value && !prior.encodings[key]) prior.encodings[key] = value;
                            });
                            vibeSingleIdMap.set(raw.id, prior.id);
                        } else {
                            const item = {
                                id: newId, name: String(raw.name || '').slice(0, 60), image,
                                thumbnail: String(raw.thumbnail || image || ''),
                                infoExtracted: clampVibeInfoExtracted(raw.infoExtracted), encodings: {},
                            };
                            Object.entries(encodings).forEach(([key, value]) => {
                                if (typeof value === 'string' && value) item.encodings[key] = value;
                            });
                            library.singles.push(item);
                            vibeSingleIdMap.set(raw.id, newId);
                        }
                    });
                    (Array.isArray(importedVibes.groups) ? importedVibes.groups : []).forEach((raw) => {
                        if (!raw || typeof raw !== 'object') return;
                        const members = (Array.isArray(raw.members) ? raw.members : [])
                            .map(m => m && vibeSingleIdMap.has(m.id) ? {
                                id: vibeSingleIdMap.get(m.id), enabled: m.enabled !== false,
                                strength: Number.isFinite(Number(m.strength)) ? Number(m.strength) : 0.6,
                            } : null)
                            .filter(Boolean);
                        if (!members.length) return;
                        const groupName = String(raw.name || '').slice(0, 60);
                        const sameName = groupName ? library.groups.find(g => g.name === groupName) : null;
                        if (sameName) {
                            vibeGroupIdMap.set(raw.id, sameName.id);
                        } else {
                            const newId = `vibegroup-${createVibeCacheKey()}`;
                            library.groups.push({ id: newId, name: groupName, members });
                            vibeGroupIdMap.set(raw.id, newId);
                        }
                    });
                }
                // 遍历 chatu8 的 presets 对象
                for (const [presetName, presetData] of importEntries) {

                    // 构建一个小白X能看懂的新预设
                    const newPreset = {
                        id: generateSlotId(),
                        name: presetName,
                        positivePrefix: presetData.fixedPrompt || '',
                        negativePrefix: presetData.negativePrompt || '',
                        // 缩略图优先取内嵌 thumbnail（旧版小白X 文件），
                        // 否则按智绘姬格式用 previewImageId 到顶层 images 取回 dataURL
                        thumbnail: (() => {
                            if (typeof presetData.thumbnail === 'string' && presetData.thumbnail) {
                                return presetData.thumbnail;
                            }
                            const refId = presetData.previewImageId;
                            if (refId && typeof importedImages[refId] === 'string') {
                                return importedImages[refId];
                            }
                            return '';
                        })(),
                        maxImages: 0,
                        maxCharactersPerImage: 0,
                        // 补齐其余默认参数
                        params: {
                            model: (typeof presetData.model === 'string' && presetData.model.trim())
                                ? presetData.model.trim()
                                : DEFAULT_PARAMS_PRESET.params.model,
                            sampler: 'k_euler_ancestral',
                            scheduler: 'karras',
                            steps: 28,
                            scale: 6,
                            width: 832,
                            height: 1216,
                            seed: -1,
                            qualityToggle: true,
                            autoSmea: false,
                            ucPreset: 0,
                            cfg_rescale: 0,
                            v5QualityPresetId: 'standard',
                            v5UcPresetId: 'heavy',
                            transparentBackground: false,
                            variety_boost: false,
                            sm: false,
                            sm_dyn: false,
                            decrisper: false
                        },
                        // 随文件携带的 vibe 配置（id 已重映射；enabled 原样保留）
                        vibe: (() => {
                            const v = presetData.vibe;
                            if (!importedVibes || !v || typeof v !== 'object') {
                                return { groupId: '', selections: [] };
                            }
                            const groupId = v.groupId && vibeGroupIdMap.has(v.groupId)
                                ? vibeGroupIdMap.get(v.groupId) : '';
                            const selections = (Array.isArray(v.selections) ? v.selections : [])
                                .map(sel => (sel && vibeSingleIdMap.has(sel.id)) ? {
                                    id: vibeSingleIdMap.get(sel.id),
                                    enabled: sel.enabled !== false,
                                    strength: Number.isFinite(Number(sel.strength)) ? Number(sel.strength) : 0.6,
                                } : null)
                                .filter(Boolean);
                            return { groupId, selections };
                        })(),
                    };
                    // 同名预设直接覆盖（保留原 id，避免重复导入产生重复项）
                    const existingIdx = settings.paramsPresets.findIndex(p => p.name === presetName);
                    if (existingIdx >= 0) {
                        newPreset.id = settings.paramsPresets[existingIdx].id;
                        settings.paramsPresets[existingIdx] = newPreset;
                    } else {
                        settings.paramsPresets.push(newPreset);
                    }
                    // 如果是最后导入的一个，就让界面选中它
                    settings.selectedParamsPresetId = newPreset.id;
                }

                // 刷新 UI 的下拉菜单
                const { refreshPresetSelect } = await import('./floating-panel.js');
                refreshPresetSelect?.(settings, 'params');

            }, `导入${importNewCount}个新预设，覆盖同名${importOverwriteCount}个预设`, { target: 'params' }).then((ok) => {
                if (ok) {
                    notifySettingsUpdated();
                    sendInitData();
                }
            });
            break;
        }

        case 'EXPORT_CURRENT_PRESET': {
            const s = getSettings();
            if (!s.paramsPresets || s.paramsPresets.length === 0) {
                postStatus('error', '没有可导出的预设', 'params');
                break;
            }

            // 智绘姬原生格式：图片放顶层 images（dataURL），预设用 previewImageId 引用。
            // 智绘姬导入时会自动转存图片并重写 id，卡片即可显示预览；
            // 图片只存一份（不内嵌 thumbnail），避免文件体积翻倍。
            const chatu8Format = { presets: {}, images: {} };
            // 额外顶层 vibes 段携带预设引用到的 Vibe 单项/组（智绘姬会忽略未知字段）
            const vibeLib = s.vibeLibrary || { singles: [], groups: [] };
            const vibeSinglesById = new Map((vibeLib.singles || []).map(item => [item.id, item]));
            const vibeGroupsById = new Map((vibeLib.groups || []).map(group => [group.id, group]));
            const neededSingleIds = new Set();
            const neededGroupIds = new Set();
            s.paramsPresets.forEach((p) => {
                if (p.vibe?.groupId && vibeGroupsById.has(p.vibe.groupId)) {
                    neededGroupIds.add(p.vibe.groupId);
                    vibeGroupsById.get(p.vibe.groupId).members?.forEach(m => neededSingleIds.add(m.id));
                }
                p.vibe?.selections?.forEach(sel => { if (sel && vibeSinglesById.has(sel.id)) neededSingleIds.add(sel.id); });
            });
            s.paramsPresets.forEach((p, i) => {
                const name = p.name || '未命名';
                const preset = {
                    fixedPrompt: p.positivePrefix || "",
                    fixedPrompt_end: "",
                    negativePrompt: p.negativePrefix || "",
                    // 预设关联的模型（智绘姬会忽略该未知字段）
                    model: p.params?.model || DEFAULT_PARAMS_PRESET.params.model
                };
                if (p.thumbnail) {
                    const imageId = `lwb-thumb-${i + 1}`;
                    chatu8Format.images[imageId] = p.thumbnail;
                    preset.previewImageId = imageId;
                }
                if (p.vibe && (p.vibe.groupId || p.vibe.selections?.length)) {
                    preset.vibe = {
                        groupId: p.vibe.groupId && neededGroupIds.has(p.vibe.groupId) ? p.vibe.groupId : '',
                        selections: (p.vibe.selections || [])
                            .filter(sel => sel && neededSingleIds.has(sel.id))
                            .map(sel => ({ id: sel.id, enabled: sel.enabled !== false, strength: sel.strength })),
                    };
                }
                chatu8Format.presets[name] = preset;
            });
            if (neededSingleIds.size || neededGroupIds.size) {
                chatu8Format.vibes = {
                    singles: [...neededSingleIds].map(id => vibeSinglesById.get(id)).filter(Boolean).map(item => ({
                        id: item.id, name: item.name || '', image: item.image || '',
                        thumbnail: item.thumbnail || '', infoExtracted: item.infoExtracted, encodings: item.encodings || {},
                    })),
                    groups: [...neededGroupIds].map(id => vibeGroupsById.get(id)).filter(Boolean).map(group => ({
                        id: group.id, name: group.name || '',
                        members: (group.members || []).map(m => ({ id: m.id, enabled: m.enabled !== false, strength: m.strength })),
                    })),
                };
            }
            // 没有任何缩略图时不输出空 images，保持与智绘姬导出文件结构一致
            if (!Object.keys(chatu8Format.images).length) delete chatu8Format.images;

            const blob = new Blob([JSON.stringify(chatu8Format, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            // 文件名格式：xiaobaiX_artists_(数量)_(日期 YYYYMMDD)
            const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
            a.download = `xiaobaiX_artists_${s.paramsPresets.length}_${dateStamp}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            postStatus('success', `已导出 ${s.paramsPresets.length} 个预设`, 'params');
            break;
        }

        // ═══════════════════════════════════════════════════════════════
        // 提示词预设管理
        // ═══════════════════════════════════════════════════════════════

        case 'SELECT_PROMPT_PRESET': {
            if (data.id) {
                // 仅持久化，不回传 INIT_DATA — iframe 已在 change handler 中完成 UI 更新
                // 避免 sendInitData 的异步延迟导致下拉框 innerHTML 全量重建引起状态闪烁
                let presetFound = false;
                const ok = await updateSettingsPersistent((settings) => {
                    if (!settings.promptPresets.some(p => p.id === data.id)) return;
                    presetFound = true;
                    settings.selectedPromptPresetId = data.id;
                }, '已切换预设', { target: 'prompt-preset', notify: false });
                const selected = ok && presetFound;
                postStatus(
                    selected ? 'success' : 'error',
                    selected ? '已切换预设' : ok ? '目标提示词预设已不存在' : '保存失败',
                    'prompt-preset',
                );
                if (!selected) {
                    sendInitData();
                }
            }
            break;
        }

        case 'ADD_PROMPT_PRESET': {
            const id = generateSlotId();
            const sourcePresetId = String(data.sourcePresetId || getSettings().selectedPromptPresetId || '');
            let sourceFound = false;
            const ok = await updateSettingsPersistent((settings) => {
                const current = settings.promptPresets.find(p => p.id === sourcePresetId);
                if (!current) return;
                sourceFound = true;
                const newPreset = {
                    id,
                    name: (typeof data.name === 'string' && data.name.trim()) ? data.name.trim() : `提示词-${settings.promptPresets.length + 1}`,
                    builtin: false,
                    topSystem: current?.topSystem ?? DEFAULT_PROMPT_CONFIG.topSystem,
                    sceneRules: current?.sceneRules ?? DEFAULT_PROMPT_CONFIG.sceneRules,
                    modelGuideOverrides: normalizeNovelPromptGuideOverrides(current?.modelGuideOverrides),
                };
                settings.promptPresets.push(newPreset);
                settings.selectedPromptPresetId = id;
            }, '已创建', { target: 'prompt-preset', notify: false });
            postStatus(
                ok && sourceFound ? 'success' : 'error',
                ok && sourceFound ? '已创建' : ok ? '源提示词预设已不存在' : '保存失败',
                'prompt-preset',
            );
            if (ok && sourceFound) sendInitData();
            break;
        }

        case 'IMPORT_PROMPT_PRESET': {
            let imported;
            try {
                imported = parseNovelPromptPresetImport(data.payload, {
                    fallbackName: data.fallbackName,
                });
            } catch (error) {
                postStatus('error', `导入失败：${error?.message || '模板格式无效'}`, 'prompt-preset');
                break;
            }
            const id = generateSlotId();
            const ok = await updateSettingsPersistent((settings) => {
                settings.promptPresets.push({
                    id,
                    ...imported,
                    modelGuideOverrides: compactPromptGuideOverrides(imported.modelGuideOverrides),
                });
                settings.selectedPromptPresetId = id;
            }, '已导入为新预设', { target: 'prompt-preset' });
            if (ok) sendInitData();
            break;
        }

        case 'DEL_PROMPT_PRESET': {
            const s = getSettings();
            const presetId = String(data.id || s.selectedPromptPresetId || '');
            const target = s.promptPresets.find(p => p.id === presetId);
            if (target?.builtin) {
                postStatus('error', '内置模板不可删除，请先新建副本', 'prompt-preset');
                break;
            }
            let deleteResult = 'missing';
            const ok = await updateSettingsPersistent((settings) => {
                if (settings.promptPresets.length <= 1) {
                    deleteResult = 'last';
                    return;
                }
                const idx = settings.promptPresets.findIndex(p => p.id === presetId);
                if (idx < 0) return;
                settings.promptPresets.splice(idx, 1);
                settings.selectedPromptPresetId = settings.promptPresets[0]?.id || null;
                deleteResult = 'deleted';
            }, '已删除', { target: 'prompt-preset', notify: false });
            if (!ok) {
                postStatus('error', '保存失败', 'prompt-preset');
            } else if (deleteResult === 'last') {
                postStatus('error', '至少保留一个预设', 'prompt-preset');
            } else if (deleteResult === 'missing') {
                postStatus('error', '要删除的预设已不存在', 'prompt-preset');
            } else {
                postStatus('success', '已删除', 'prompt-preset');
            }
            if (ok) sendInitData();
            break;
        }

        case 'RENAME_PROMPT_PRESET': {
            const presetId = String(data.id || getSettings().selectedPromptPresetId || '');
            const active = getSettings().promptPresets.find(p => p.id === presetId);
            if (active?.builtin) {
                postStatus('error', '内置模板不可重命名，请先新建副本', 'prompt-preset');
                break;
            }
            if (active && typeof data.name === 'string' && data.name.trim()) {
                let presetFound = false;
                const ok = await updateSettingsPersistent((settings) => {
                    const preset = settings.promptPresets.find(p => p.id === presetId);
                    if (!preset) return;
                    presetFound = true;
                    preset.name = data.name.trim();
                }, '已重命名', { target: 'prompt-preset', notify: false });
                postStatus(
                    ok && presetFound ? 'success' : 'error',
                    ok && presetFound ? '已重命名' : ok ? '目标提示词预设已不存在' : '保存失败',
                    'prompt-preset',
                );
                sendInitData();
            }
            break;
        }

        case 'SAVE_PROMPT_PRESET': {
            const presetId = String(data.selectedPromptPresetId || getSettings().selectedPromptPresetId || '');
            if (data.promptDraft && typeof data.promptDraft === 'object') {
                const statusTarget = data.statusTarget === 'prompt-preset' ? 'prompt-preset' : 'prompts';
                const target = getSettings().promptPresets.find(p => p.id === presetId);
                // 内置模板不可就地修改：保存等同「另存为」一个可编辑副本。
                if (target?.builtin) {
                    const newId = generateSlotId();
                    let created = false;
                    const ok = await updateSettingsPersistent((settings) => {
                        const current = settings.promptPresets.find(p => p.id === presetId);
                        if (!current) return;
                        created = true;
                        const cp = data.promptDraft;
                        settings.promptPresets.push({
                            id: newId,
                            name: `${current.name} 副本`,
                            builtin: false,
                            topSystem: 'topSystem' in cp ? cp.topSystem : current.topSystem,
                            sceneRules: 'sceneRules' in cp ? cp.sceneRules : current.sceneRules,
                            modelGuideOverrides: compactPromptGuideOverrides(
                                'modelGuideOverrides' in cp
                                    ? cp.modelGuideOverrides
                                    : current.modelGuideOverrides,
                            ),
                        });
                        settings.selectedPromptPresetId = newId;
                    }, '已另存为新预设', { target: statusTarget, notify: false });
                    postStatus(
                        ok && created ? 'success' : 'error',
                        ok && created ? '内置模板已另存为可编辑副本' : ok ? '目标提示词预设已不存在' : '保存失败',
                        statusTarget,
                    );
                    if (ok && created) sendInitData();
                    break;
                }
                let presetFound = false;
                const ok = await updateSettingsPersistent((settings) => {
                    const current = settings.promptPresets.find(p => p.id === presetId);
                    if (!current) return;
                    presetFound = true;
                    settings.selectedPromptPresetId = presetId;
                    const cp = data.promptDraft;
                    if ('topSystem' in cp) current.topSystem = cp.topSystem;
                    if ('sceneRules' in cp) current.sceneRules = cp.sceneRules;
                    if ('modelGuideOverrides' in cp) {
                        current.modelGuideOverrides = compactPromptGuideOverrides(cp.modelGuideOverrides);
                    }
                }, '提示词预设已保存', { target: statusTarget, notify: false });
                const saved = ok && presetFound;
                postStatus(
                    saved ? 'success' : 'error',
                    saved ? '提示词预设已保存' : ok ? '目标提示词预设已不存在' : '保存失败',
                    statusTarget,
                );
            }
            sendInitData();
            break;
        }

        case 'SAVE_WORLDBOOK_CONFIG': {
            const ok = await updateSharedSettingsPersistent((settings) => {
                if (typeof data.useWorldInfo === 'boolean') {
                    settings.useWorldInfo = data.useWorldInfo;
                }
                if (data.worldbooks && typeof data.worldbooks === 'object') {
                    const allowed = ['enabled', 'uploadedBooks', 'keywordFilterMode'];
                    const clean = Object.fromEntries(allowed.filter(k => k in data.worldbooks).map(k => [k, data.worldbooks[k]]));
                    settings.worldbooks = { ...settings.worldbooks, ...clean };
                    if (!Array.isArray(settings.worldbooks.uploadedBooks)) settings.worldbooks.uploadedBooks = [];
                }
            }, '世界书配置已保存', { notify: false });
            postStatus(ok ? 'success' : 'error', ok ? '世界书配置已保存' : '世界书配置保存失败', 'worldbook');
            sendInitData();
            break;
        }

        case 'ENSURE_AGENT_SETTINGS': {
            ensureAgentSettingsSurface();
            break;
        }

        case 'SAVE_CHARACTER_TAGS': {
            const ok = await updateSharedSettingsPersistent((settings) => {
                if (Array.isArray(data.characterTags)) settings.characterTags = data.characterTags;
                if (Array.isArray(data.characterGroups)) settings.characterGroups = data.characterGroups;
                if (Array.isArray(data.characterGroupPresets)) settings.characterGroupPresets = data.characterGroupPresets;
                if (data.characterGroupPresetApplied !== undefined) settings.characterGroupPresetApplied = data.characterGroupPresetApplied || null;
            }, '角色标签已保存');
            if (!ok) await sendInitData();
            break;
        }

        case 'SAVE_AUTO_LEARN': {
            console.log('[NovelDraw] SAVE_AUTO_LEARN received:', data.autoLearnCharacters, data.autoLearnMode);
            const nextAutoLearnCharacters = !!data.autoLearnCharacters;
            await updateSettingsPersistent((settings) => {
                settings.autoLearnCharacters = nextAutoLearnCharacters;
                settings.autoLearnMode = ['new_only', 'auto_update'].includes(data.autoLearnMode)
                    ? data.autoLearnMode : 'new_only';
            }, nextAutoLearnCharacters ? '自动学习已开启' : '自动学习已关闭');
            sendInitData();
            break;
        }

        case 'SAVE_CONTINUITY': {
            const enabled = !!data.enabled;
            await updateSettingsPersistent((settings) => {
                settings.continuityEnabled = enabled;
            }, enabled ? '上镜锚点已开启' : '上镜锚点已关闭');
            sendInitData();
            break;
        }

        case 'SAVE_CONTINUITY_LIMITS': {
            const limits = normalizeContinuityLimits({ continuityMaxFloors: data.maxFloors, continuityMaxEntries: data.maxEntries });
            await updateSettingsPersistent((settings) => {
                Object.assign(settings, limits);
            }, '服装记忆的读取范围已保存');
            sendInitData();
            await postContinuityMemory();
            break;
        }

        case 'CONTINUITY_MEMORY_REQUEST': {
            try { await postContinuityMemory(); } catch (error) {
                console.warn('[NovelDraw] 读取沿用角色着装记忆失败:', error);
                postStatus('error', `读取服装记忆失败：${error.message || error}`);
            }
            break;
        }

        case 'CONTINUITY_MEMORY_EDIT': {
            await enqueueContinuityMemoryEdit(getContext(), data);
            break;
        }

        case 'SAVE_GROUP_PRESETS': {
            const seq = Number(data.seq) || 0;
            const result = await saveGroupPresets(data.presets);
            if (result.saved) {
                postStatus('success', '分组预设已保存', 'group-presets', { seq, presets: result.presets });
            } else {
                const reason = result.message || (result.status === 'invalid' ? '预设数据格式不正确' : '保存失败');
                postStatus('error', `分组预设保存失败：${reason}`, 'group-presets', { seq });
                await sendInitData();
            }
            break;
        }

        case 'APPLY_GROUP_PRESET': {
            const requestId = typeof data.requestId === 'string' ? data.requestId : '';
            const result = await applyGroupPresetForCurrentChat({ force: true, presetId: String(data.presetId || '') });
            const applied = result?.status === 'applied';
            const text = describeGroupPresetApply(result);
            postStatus(applied ? 'success' : 'error', text, 'group-presets', {
                requestId,
                result: applied
                    ? { status: 'applied', changed: Boolean(result.changed), changedCount: result.changedCount || 0 }
                    : { status: 'error', message: result?.status === 'save-failed' || result?.status === 'error' ? (result.message || '') : text },
            });
            break;
        }

        case 'SAVE_DANBOORU_LOCAL_DB': {
            const enabled = !!data.enabled;
            if (enabled) {
                try {
                    const datUrl = `${extensionFolderPath}/modules/draw/shared/data/danbooru-chars.dat`;
                    const db = await loadLocalDanbooruDB(datUrl);
                    if (!db) break; // 被并发 OFF toggle 取消
                    const ok = await updateSharedSettingsPersistent((settings) => {
                        settings.danbooruLocalDB = true;
                    }, `Danbooru 本地库已加载 (${db.length} 条)`);
                    if (!ok) {
                        unloadLocalDanbooruDB();
                    }
                } catch (e) {
                    unloadLocalDanbooruDB();
                    await updateSharedSettingsPersistent((settings) => {
                        settings.danbooruLocalDB = false;
                    }, 'Danbooru 本地库加载失败');
                    console.warn('[NovelDraw] Failed to load local Danbooru DB:', e);
                }
            } else {
                unloadLocalDanbooruDB();
                await updateSharedSettingsPersistent((settings) => {
                    settings.danbooruLocalDB = false;
                }, 'Danbooru 本地库已关闭');
            }
            sendInitData();
            break;
        }

        case 'DANBOORU_LOCAL_SEARCH': {
            const results = searchLocalDanbooru(data.query || '', 10);
            const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
            if (iframe) postToIframe(iframe, {
                type: 'DANBOORU_LOCAL_SEARCH_RESULTS',
                query: data.query,
                charId: data.charId,
                results,
            }, 'LittleWhiteBox-NovelDraw');
            break;
        }

        case 'DANBOORU_SEARCH_CHARACTER':
        case 'DANBOORU_FETCH_TAGS':
            // 在线 CORS 代理搜索已移除，角色搜索统一使用本地 DB (DANBOORU_LOCAL_SEARCH)
            break;

        case 'SAVE_MESSAGE_FILTER_RULES': {
            await updateSharedSettingsPersistent((settings) => {
                settings.messageFilterRules = Array.isArray(data.rules) ? data.rules : [];
            }, '过滤规则已保存', { target: 'filter' });
            break;
        }

        case 'SYNC_SUMMARY_FILTER_RULES': {
            const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
            if (!iframe) break;
            let summaryRules = [];
            try {
                const raw = localStorage.getItem('summary_panel_config');
                if (raw) {
                    const cfg = JSON.parse(raw);
                    summaryRules = cfg?.textFilterRules || cfg?.vector?.textFilterRules || [];
                }
            } catch { /* ignore */ }
            postToIframe(iframe, {
                type: 'SYNC_SUMMARY_FILTER_RESULT',
                rules: Array.isArray(summaryRules) ? summaryRules : [],
            }, 'LittleWhiteBox-NovelDraw');
            break;
        }

        case 'CLEAR_EXPIRED_CACHE': {
            const n = await clearExpiredCache(getSharedDrawSettings().cacheDays);
            sendInitData();
            postStatus('success', `已清理/瘦身 ${n} 条`, 'gallery');
            break;
        }

        case 'CLEAR_ALL_CACHE':
            await clearAllCache();
            sendInitData();
            postStatus('success', '已清空', 'gallery');
            break;

        case 'GET_PROMPT_CHAIN': {
            const currentPrompts = getActivePromptPreset() || {};
            const model = String(data.model || getActiveParamsPreset()?.params?.model || '');
            const promptDraft = {
                modelGuideOverrides: normalizeNovelPromptGuideOverrides(
                    data.promptDraft?.modelGuideOverrides ?? currentPrompts.modelGuideOverrides,
                ),
            };
            if (iframe?.isConnected) postToIframe(iframe, {
                type: 'PROMPT_CHAIN_DATA',
                requestId: data.requestId,
                chain: getPromptChainPreview(promptDraft, model),
            }, 'LittleWhiteBox-NovelDraw');
            break;
        }

        case 'GET_LAST_LLM_REQUEST': {
            if (iframe) {
                postToIframe(iframe, {
                    type: 'LAST_LLM_REQUEST_DATA',
                    snapshot: getLastDrawAgentDiagnostic(),
                }, 'LittleWhiteBox-NovelDraw');
            }
            break;
        }

        case 'REFRESH_CACHE_STATS':
            sendInitData();
            break;

        case 'USE_GALLERY_IMAGE':
            sendInitData();
            postStatus('success', '已选择', 'gallery');
            break;

        case 'SAVE_GALLERY_IMAGE': {
            try {
                const preview = await getPreview(data.imgId);
                if (!preview?.base64) {
                    postStatus('error', '图片数据不存在');
                    break;
                }
                const charName = preview.characterName || getChatCharacterName();
                const image = getBase64ImagePayload(preview.base64);
                const url = await saveBase64AsFile(image.base64, charName, `novel_${data.imgId}`, image.format);
                preview.savedUrl = url;
                await updatePreviewSavedUrl(data.imgId, url);
                if (Number.isFinite(preview.messageId)) await syncNovelDrawSavedFromPreview(preview.messageId, preview, { savedUrl: url });
                {
                    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                    if (iframe) postToIframe(iframe, { type: 'GALLERY_IMAGE_SAVED', imgId: data.imgId, savedUrl: url }, 'LittleWhiteBox-NovelDraw');
                }
                sendInitData();
                showToast(`已保存: ${url}`, 'success', 5000);
            } catch (e) {
                console.error('[NovelDraw] 保存失败:', e);
                postStatus('error', '保存失败: ' + e.message);
            }
            break;
        }

        case 'LOAD_CHARACTER_PREVIEWS': {
            try {
                const charName = data.charName;
                if (!charName) break;
                // 只回每個 slot 的最新一張＋張數，完整歷史改由 LOAD_SLOT_PREVIEWS 按需取，
                // 避免圖多時一次性把整個角色的原圖 base64 塞進 iframe 撐爆內存。
                const slots = await getCharacterGalleryIndex(charName);
                {
                    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                    if (iframe) postToIframe(iframe, { type: 'CHARACTER_PREVIEWS_LOADED', charName, slots }, 'LittleWhiteBox-NovelDraw');
                }
            } catch (e) {
                console.error('[NovelDraw] 加载预览失败:', e);
            }
            break;
        }

        case 'LOAD_SLOT_PREVIEWS': {
            try {
                const slotId = String(data.slotId || '');
                if (!slotId) break;
                // 分页返回：一次把上百张原图 base64 经 postMessage 克隆进 iframe 会产生内存峰值
                const all = await getPreviewsBySlot(slotId);
                const offset = Math.max(0, Number(data.offset) || 0);
                const limit = Math.min(60, Math.max(1, Number(data.limit) || 24));
                const images = all.slice(offset, offset + limit);
                const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                if (iframe) postToIframe(iframe, {
                    type: 'SLOT_PREVIEWS_LOADED',
                    slotId,
                    images,
                    offset,
                    limit,
                    total: all.length,
                    hasMore: offset + images.length < all.length,
                    append: data.append === true,
                }, 'LittleWhiteBox-NovelDraw');
            } catch (e) {
                console.error('[NovelDraw] 加载 slot 历史失败:', e);
            }
            break;
        }

        case 'DELETE_GALLERY_IMAGE': {
            try {
                await deletePreview(data.imgId);
                {
                    const iframe = document.getElementById('xiaobaix-novel-draw-iframe');
                    if (iframe) postToIframe(iframe, { type: 'GALLERY_IMAGE_DELETED', imgId: data.imgId }, 'LittleWhiteBox-NovelDraw');
                }
                sendInitData();
                showToast('已删除');
            } catch (e) {
                console.error('[NovelDraw] 删除失败:', e);
                postStatus('error', '删除失败: ' + e.message);
            }
            break;
        }

        case 'GENERATE_IMAGES': {
            try {
                const messageId = typeof data.messageId === 'number' ? data.messageId : findLastAIMessageId();
                if (messageId < 0) {
                    postStatus('error', '无AI消息');
                    break;
                }
                const result = await generateAndInsertImages({
                    messageId,
                    onStateChange: (state, d) => {
                        if (state === 'submitting') postStatus('loading', '提交后台...');
                        if (state === 'accepted') postStatus('loading', '提交后台完成，可关闭页面');
                        if (state === 'uncertain') postStatus('loading', '后台任务确认中...');
                        if (state === 'progress') postStatus('loading', `${d.current}/${d.total}`);
                        if (state === 'queued') postStatus('loading', d.ahead > 0 ? `排队中·前方 ${d.ahead}` : '排队中');
                        if (state === 'cooldown') postStatus('loading', `冷却中 ${Math.max(0, (Number(d.cooldownUntil) - Date.now()) / 1000).toFixed(1)}s`);
                        if (state === 'reconnecting') postStatus('loading', '后端重连中...');
                        if (state === 'cancelling') postStatus('loading', '取消中...');
                        if (state === 'backend_legacy') postStatus('loading', '后端兼容模式');
                    }
                });
                if (result?.status === 'accepted') {
                    postStatus('success', '提交后台完成，可关闭页面');
                } else if (result?.status === 'uncertain') {
                    postStatus('loading', '后台任务确认中，请勿重复提交');
                } else if (result?.manual) {
                    postStatus('success', `已规划 ${result.total} 张，逐张点击「生成」出图`);
                } else {
                    postStatus('success', `完成! ${result.success} 张`);
                }
            } catch (e) {
                postStatus('error', e?.message);
            }
            break;
        }

        case 'TEST_SINGLE': {
            try {
                postStatus('loading', '生成中...');
                const t0 = Date.now();
                const preset = getActiveParamsPreset();
                const tags = (typeof data.tags === 'string' && data.tags.trim()) ? data.tags.trim() : '1girl, smile';
                const scene = joinTags(preset?.positivePrefix, tags);
                // 快速测试同样带当前预设勾选的 Vibe（与正式出图一致）
                const vibeReferences = await ensurePresetVibeReady(getRuntimeSettings(), preset);
                const vibeNames = vibeReferences.map(v => v.name).filter(Boolean).join('、');
                const base64 = await generateNovelImage({ scene, characterPrompts: [], negativePrompt: preset?.negativePrefix || '', params: preset?.params || {}, vibeReferences });
                await storePreview({
                    imgId: `test-${Date.now()}`,
                    slotId: TEST_SLOT_ID,
                    base64,
                    tags,
                    title: '快速测试',
                    positive: scene,
                    negativePrompt: preset?.negativePrefix || '',
                    source: 'quick-test',
                    presetId: preset?.id || '',
                    presetName: preset?.name || '',
                    vibeNames,
                });
                await pushTestHistory();
                postStatus('success', `完成 ${((Date.now() - t0) / 1000).toFixed(1)}s`);
            } catch (e) {
                postStatus('error', e?.message);
            }
            break;
        }

        case 'TEST_HISTORY':
            await pushTestHistory();
            break;

        case 'OPEN_TEST_GALLERY':
            try {
                await openGallery(TEST_SLOT_ID, null);
            } catch (e) {
                console.error('[NovelDraw] 打开画廊失败:', e);
                postStatus('error', '打开画廊失败: ' + (e?.message || ''));
            }
            break;

        case 'PRESET_THUMB_CANDIDATES': {
            if (!iframe?.isConnected) break;
            try {
                await pushPresetThumbCandidates(iframe, {
                    requestId: data.requestId,
                    presetId: String(data.presetId || ''),
                    all: data.all === true,
                });
            } catch (e) {
                console.error('[NovelDraw] 读取缩略图候选失败:', e);
                postToIframe(iframe, {
                    type: 'PRESET_THUMB_CANDIDATES_DATA',
                    requestId: data.requestId,
                    presetId: String(data.presetId || ''),
                    images: [],
                    error: e?.message || '读取画廊失败',
                }, 'LittleWhiteBox-NovelDraw');
            }
            break;
        }
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// 初始化与清理
// ═══════════════════════════════════════════════════════════════════════════

export async function openNovelDrawSettings() {
    try {
        await loadSettings();
        await loadSharedDrawSettings();
    } catch {
        return false;
    }
    showOverlay();
    return true;
}

export async function initNovelDraw() {
    if (window?.isXiaobaixEnabled === false) return;
    if (moduleInitialized) return true;
    const initGeneration = ++moduleLifecycleGeneration;

    const [templatesOk, guidesOk] = await Promise.all([
        loadPromptTemplates(),
        loadTagGuide(),
    ]);
    if (initGeneration !== moduleLifecycleGeneration || window?.isXiaobaixEnabled === false) return false;
    if (!templatesOk || !guidesOk) {
        showToast('NovelAI 提示词资源加载失败，已停止初始化', 'error', 5000);
        return false;
    }
    let sharedDrawSettings;
    try {
        await loadSettings();
        sharedDrawSettings = await loadSharedDrawSettings();
    } catch {
        return false;
    }
    const [floatingPanel] = await Promise.all([
        import('./floating-panel.js'),
        openDB().then(() => clearExpiredCache(sharedDrawSettings.cacheDays)).catch(() => {}),
    ]);
    if (initGeneration !== moduleLifecycleGeneration || window?.isXiaobaixEnabled === false) return false;

    moduleInitialized = true;
    backendJobMonitors.activate();
    // gallery-cache（shared 層）的轉換診斷提示：TT 沒有全局 toastr，靠這裡轉發到自家 toast
    if (!window.__xbDrawToastListener) {
        window.__xbDrawToastListener = (e) => {
            const { message, type } = e.detail || {};
            if (message) showToast(message, type === 'warning' ? 'error' : 'info', 5000);
        };
        window.addEventListener('xb-draw-toast', window.__xbDrawToastListener);
    }
    initAfterAiGate();
    afterAiGateDispose?.();
    afterAiGateDispose = registerAfterAiHandler(MODULE_KEY, ({ chatId, messageId }) => {
        if (String(getContext()?.chatId || '') !== String(chatId || '')) return;
        void renderSharedPreviewsForMessage(messageId);
    });
    ensureStyles();

    setupEventDelegation();
    startSharedDrawPreviewRuntime();
    startGroupPresetWatcher({ immediate: false });
    // 恢复上次未完成的取消意图（IndexedDB 持久化，刷新/崩溃后补发取消）。
    void resumeDrawCancellations(cancellationRunClient, getCancellationOwner())
        .catch((error) => console.warn('[NovelDraw] 恢复取消意图失败:', error));

    // ════════════════════════════════════════════════════════════════════
    // 动态导入 floating-panel（避免循环依赖）
    // ════════════════════════════════════════════════════════════════════

    ensureNovelDrawPanelRef = floatingPanel.ensureNovelDrawPanel;
    floatingPanel.initFloatingPanel?.();

    // 为现有消息创建画图面板
    const renderExistingPanels = () => {
        const context = getContext();
        const chat = context.chat || [];

        chat.forEach((message, messageId) => {
            if (!message || message.is_user) return;

            const messageEl = document.querySelector(`.mes[mesid="${messageId}"]`);
            if (!messageEl) return;

            ensureNovelDrawPanelRef?.(messageEl, messageId);
        });
    };

    // ════════════════════════════════════════════════════════════════════
    // 事件监听
    // ════════════════════════════════════════════════════════════════════

    // AI 消息渲染时创建画图按钮
    events.on(event_types.CHARACTER_MESSAGE_RENDERED, (data) => {
        const messageId = typeof data === 'number' ? data : data?.messageId ?? data?.mesId;
        if (messageId === undefined) return;

        // 悬浮按钮的目标是当前最后一条 AI 消息，不能依赖楼层按钮顺带刷新；
        // 用户关闭楼层按钮时，新消息也必须独立重读自己的 Draw Run 事实。
        if (Number(messageId) === findLastAIMessageId()) {
            floatingPanel.refreshDrawRunUiState?.();
        }

        const messageEl = document.querySelector(`.mes[mesid="${messageId}"]`);
        if (!messageEl) return;

        const context = getContext();
        const message = context.chat?.[messageId];
        if (message?.is_user) return;

        ensureNovelDrawPanelRef?.(messageEl, messageId);
    });

    events.on(event_types.CHARACTER_MESSAGE_RENDERED, (data) => {
        notifyNovelDrawAfterAi(data, 'character_message_rendered');
    });
    events.on(event_types.GENERATION_ENDED, async () => {
        notifyNovelDrawAfterAi(null, 'generation_ended');
        try {
            await autoGenerateForLastAI();
        } catch (e) {
            console.error('[NovelDraw]', e);
        }
    });

    // ST 停止键 / Escape → 同时中止 novel-draw 生成
    events.on(event_types.GENERATION_STOPPED, () => {
        console.log('[NovelDraw] ST 停止信号，中止图片生成');
        abortGeneration();
    });

    // 聊天切换时重新创建面板
    events.on(event_types.CHAT_CHANGED, () => {
        floatingPanel.refreshDrawRunUiState?.();
        setTimeout(renderExistingPanels, 200);
    });
    events.on(event_types.MESSAGE_SWIPED, () => {
        floatingPanel.refreshDrawRunUiState?.();
    });
    events.on(event_types.MESSAGE_SWIPE_DELETED, detail => {
        rebaseFloorImageJobsAfterSwipeDeletion(generationJobs, getContext(), detail);
        floatingPanel.refreshDrawRunUiState?.();
    });

    // ════════════════════════════════════════════════════════════════════
    // 初始渲染
    // ════════════════════════════════════════════════════════════════════

    renderExistingPanels();

    // ════════════════════════════════════════════════════════════════════
    // 全局 API
    // ════════════════════════════════════════════════════════════════════

    preparedImageDispose?.();
    preparedImageDispose = registerPreparedImageProvider("novelai", createImageCardRedrawProvider({
        execute: runPreparedNovelSlots,
        createJob: createGenerationJob,
        releaseJob: releaseGenerationJob,
        getCurrentContext: getContext,
        setStateForMessage: floatingPanel.setStateForMessage,
        classifyError,
    }));
    window.xiaobaixNovelDraw = {
        mountMessagePanel: floatingPanel.ensureNovelDrawPanel,
        releaseMessagePanel: floatingPanel.releaseNovelDrawPanel,
        getSettings,
        getGenerationSnapshot,
        saveSettings,
        getQuickSettings,
        updateQuickSettings,
        generateNovelImage,
        generateImagesFromText,
        generateAndInsertImages,
        generateSelectionImages,
        refreshSingleImage,
        saveSingleImage,
        testApiConnection,
        openSettings: openNovelDrawSettings,
        createPlaceholder,
        extractSlotIds,
        PLACEHOLDER_REGEX,
        renderAllPreviews: renderAllDrawPreviews,
        renderPreviewsForMessage: renderSharedPreviewsForMessage,
        getCacheStats,
        clearExpiredCache,
        clearAllCache,
        detectPresentCharacters,
        getPreviewsBySlot,
        getDisplayPreviewForSlot,
        openGallery,
        closeGallery,
        isEnabled: () => moduleInitialized,
        loadSettings,
    };

    window.registerModuleCleanup?.(MODULE_KEY, cleanupNovelDraw);
    console.log('[NovelDraw] 模块已初始化');
    return true;
}

export async function cleanupNovelDraw() {
    preparedImageDispose?.();
    preparedImageDispose = null;
    const cleanupGeneration = ++moduleLifecycleGeneration;
    moduleInitialized = false;
    settingsCache = null;
    settingsLoaded = false;
    events.cleanup();
    stopSharedDrawPreviewRuntime();
    afterAiGateDispose?.();
    afterAiGateDispose = null;
    hideOverlay();
    destroyGalleryCache();
    destroyCloudPresets();
    overlayCreated = false;
    frameReady = false;

    backendJobMonitors.deactivate();
    abortGeneration(null, { reason: 'teardown' });
    clearFloorImageJobs(generationJobs);
    novelImageRequestQueue.clear();

    window.removeEventListener('message', handleFrameMessage);
    // 移除事件委托监听器（防止累积泄漏）
    document.removeEventListener('click', handleDelegatedClick, { capture: true });
    document.removeEventListener('touchstart', handleTouchStart, { passive: true });
    document.removeEventListener('touchmove', handleTouchMove, { passive: false });
    document.removeEventListener('touchend', handleTouchEnd, { passive: true });
    // 移除 overlay resize 监听器
    if (overlayResizeHandler) {
        window.removeEventListener('resize', overlayResizeHandler);
        window.visualViewport?.removeEventListener('resize', overlayResizeHandler);
        overlayResizeHandler = null;
    }
    document.getElementById('xiaobaix-novel-draw-overlay')?.remove();
    delete window.xiaobaixNovelDraw;
    delete window._xbNovelEventsBound;
    // 触控样式只属于 NovelAI 生图；不清掉会连带隐藏其他供应商的图片操作按钮
    document.body.classList.remove('xb-nd-tap-controls');

    // 动态导入并清理
    try {
        const { destroyFloatingPanel } = await import('./floating-panel.js');
        if (cleanupGeneration === moduleLifecycleGeneration) destroyFloatingPanel();
    } catch {}
}

// ═══════════════════════════════════════════════════════════════════════════
// 导出
// ═══════════════════════════════════════════════════════════════════════════

export {
    getSettings,
    saveSettings,
    saveSettingsAndToast,
    persistSettings,
    updateSettingsPersistent,
    getQuickSettings,
    updateQuickSettings,
    loadSettings,
    getActiveParamsPreset,
    getActivePromptPreset,
    isModuleEnabled,
    findLastAIMessageId,
    generateImagesFromText,
    generateAndInsertImages,
    generateNovelImage,
    createPlaceholder,
    renderSharedPreviewsForMessage as renderPreviewsForMessage,
    buildImageHtml,
    insertPreviewIntoRenderedMessage,
    detectPresentCharacters,
    joinTags,
    ensureStyles as ensureNovelDrawStyles,
    classifyError,
    ErrorType,
    abortGeneration,
    isGenerating,
};

// ═══ 对外公共生图适配器（供 plugin-entry 的 createDrawPublicApi 使用，随上游 3.2.x 引入）
export const novelPublicGeneration = {
    presetsKey: 'paramsPresets', selectedKey: 'selectedParamsPresetId',
    snapshot() {
        return settingsLoaded && settingsCache ? structuredClone(getRuntimeSettings())
            : NovelDrawStorage.getStrict(SERVER_FILE_KEY, null).then(saved => ({ ...normalizeSettings(saved || {}), timeout: getSharedDrawSettings().timeout }));
    },
    async generate(request, settings, { signal, onProgress, onPrepared }) {
        const preset = settings.paramsPresets.find(item => item.id === settings.selectedParamsPresetId) || settings.paramsPresets[0];
        if (!preset || !settings.apiKey) throw new MediaApiError('not_configured');
        const defaults = normalizeParamsPreset(DEFAULT_PARAMS_PRESET, 0).params;
        validateDrawInput(request, defaults, { isFixedSizeSupported: isNovelFixedDrawSize });
        const params = { ...DEFAULT_PARAMS_PRESET.params, ...preset.params, ...request.params };
        const model = String(params.model);
        const isV5 = isNovelV5Model(model);
        for (const [field, allowedIds] of [['v5QualityPresetId', V5_QUALITY_IDS], ['v5UcPresetId', V5_UC_IDS]]) {
            if (request.params?.[field] !== undefined && !allowedIds.includes(request.params[field])) throw new MediaApiError('invalid_request', { field: `params.${field}` });
        }
        const isV3 = model.includes('nai-diffusion-3') || model.includes('furry-3');
        const common = ['model', 'sampler', 'scheduler', 'steps', 'scale', 'width', 'height', 'seed'];
        const allowed = isV5 ? [...common, 'cfg_rescale', 'v5QualityPresetId', 'v5UcPresetId', 'transparentBackground']
            : isV3 ? [...common, 'ucPreset', 'sm', 'sm_dyn', 'decrisper']
                : [...common, 'ucPreset', 'qualityToggle', 'autoSmea', 'cfg_rescale', ...(model.includes('4-5') ? ['variety_boost'] : [])];
        for (const field of Object.keys(request.params || {})) {
            if (!allowed.includes(field)) throw new MediaApiError('unsupported_field', { field: `params.${field}` });
        }
        const requestConfig = snapshotNovelRequestConfig(settings, settings, DEFAULT_SETTINGS.timeout);
        const config = { ...requestConfig,
            overrideSize: request.params?.width !== undefined || request.params?.height !== undefined ? 'default' : requestConfig.overrideSize };
        let prepared, vibeReferences;
        try {
            // An explicit size belongs to this call, not the floating-panel size override.
            if (request.params?.width !== undefined || request.params?.height !== undefined) {
                const sized = prepareNovelImageRequest({ params }, requestConfig);
                params.width = request.params?.width ?? sized.payload.parameters.width;
                params.height = request.params?.height ?? sized.payload.parameters.height;
            }
            vibeReferences = await ensurePresetVibeReady(settings, { ...preset, params }, { signal });
            prepared = prepareNovelImageRequest({
                scene: joinTags(request.positivePrefix ?? preset.positivePrefix, request.prompt),
                negativePrompt: request.negativePrompt ?? preset.negativePrefix ?? '',
                characterPrompts: request.characterPrompts || [], params,
                vibeReferences,
            }, config);
        } catch (cause) { throw new MediaApiError('invalid_request', { cause }); }
        onPrepared?.({ presetId: preset.id, vibeNames: getNovelVibeNames(model, vibeReferences) });
        const cooldownMs = randomDelay(settings.requestDelay?.min, settings.requestDelay?.max);
        const result = await novelImageRequestQueue.enqueue(() => isNovelImageBackendJobEnabled(config)
            ? runPublicImageJob(imageBackendJobsClient, {
                provider: 'novelai', context: { key: config.apiKey, insecure: config.insecureTLS },
                delay: settings.requestDelay,
                items: [{ request: { transport: prepared.transport, url: prepared.apiUrl, payload: prepared.payload }, timeout: config.timeout }],
            }, { signal, onProgress })
            : executePreparedNovelRequest(prepared, config, signal), {
            signal, scope: 'public',
            cooldownMs,
            onQueued: data => onProgress?.({ state: 'queued', ...data }),
            onStart: () => onProgress?.({ state: 'generating' }),
        });
        return Array.isArray(result) ? result : [imageBlob(result)];
    },
};

