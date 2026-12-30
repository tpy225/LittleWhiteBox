// PNG 内嵌生成参数解析：读取 tEXt / iTXt / zTXt 文本块，识别 NovelAI 与 SD WebUI
// 两种主流格式，输出参数预设可直接消费的字段（正面/负面固定串 + params）。
// 纯函数模块，不依赖 DOM；解压用 DecompressionStream，环境不支持时静默跳过 zTXt。

function decodeLatin1(bytes) {
    let out = '';
    const CHUNK = 0x8000;
    for (let i = 0; i < bytes.length; i += CHUNK) {
        out += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
    }
    return out;
}

async function inflateZlib(data) {
    if (typeof DecompressionStream !== 'function') return null;
    try {
        const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'));
        const buffer = await new Response(stream).arrayBuffer();
        return decodeLatin1(new Uint8Array(buffer));
    } catch {
        return null;
    }
}

// 返回 [{keyword, text}]；只认 PNG 签名，坏文件返回空数组
export async function readPngTextChunks(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.length < 16) return [];
    // PNG 签名 89 50 4E 47 0D 0A 1A 0A
    if (bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4E || bytes[3] !== 0x47) return [];
    const view = new DataView(arrayBuffer);
    const entries = [];
    let offset = 8;
    while (offset + 12 <= bytes.length) {
        const length = view.getUint32(offset);
        const type = decodeLatin1(bytes.subarray(offset + 4, offset + 8));
        const dataStart = offset + 8;
        if (dataStart + length + 4 > bytes.length) break;
        if (type === 'IEND') break;
        if (type === 'tEXt' || type === 'iTXt' || type === 'zTXt') {
            const data = bytes.subarray(dataStart, dataStart + length);
            const nullIndex = data.indexOf(0);
            if (nullIndex > 0) {
                const keyword = decodeLatin1(data.subarray(0, nullIndex));
                let text = null;
                if (type === 'tEXt') {
                    text = decodeLatin1(data.subarray(nullIndex + 1));
                } else if (type === 'zTXt') {
                    // zTXt: keyword\0 compression_method(1B) 压缩数据
                    if (data[nullIndex + 1] === 0) {
                        text = await inflateZlib(data.subarray(nullIndex + 2));
                    }
                } else {
                    // iTXt: keyword\0 compression_flag compression_method language\0 translated\0 text
                    const flag = data[nullIndex + 1];
                    let cursor = nullIndex + 3;
                    const nextNull = (from) => data.indexOf(0, from);
                    const langEnd = nextNull(cursor);
                    if (langEnd >= 0) {
                        const transEnd = nextNull(langEnd + 1);
                        if (transEnd >= 0) {
                            const body = data.subarray(transEnd + 1);
                            if (flag === 1) {
                                text = await inflateZlib(body);
                            } else {
                                try { text = new TextDecoder('utf-8').decode(body); } catch { text = decodeLatin1(body); }
                            }
                        }
                    }
                }
                if (text != null) entries.push({ keyword, text });
            }
        }
        offset = dataStart + length + 4; // 跳过 CRC
    }
    return entries;
}

function jsonOrText(text) {
    if (typeof text !== 'string') return null;
    try {
        const parsed = JSON.parse(text);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

function toNumber(value) {
    const n = typeof value === 'number' ? value : (typeof value === 'string' ? Number(value) : NaN);
    return Number.isFinite(n) ? n : null;
}

function toText(value) {
    return typeof value === 'string' && value.trim() ? value.trim() : null;
}

// Source 块哈希 → 插件模型 ID（社区已核对的 NovelAI 模型指纹）
const NAI_SOURCE_HASH_MODEL = {
    '0ADF9AB7': 'nai-diffusion-5-full',
    'DB276663': 'nai-diffusion-5-curated',
    '70AB5786': 'nai-diffusion-5-full-medium',
    'B5A2A797': 'nai-diffusion-4-5-curated',
    'C02D4F98': 'nai-diffusion-4-5-full',
    'F6E18726': 'nai-diffusion-4-curated',
    'C1E1DE52': 'nai-diffusion-3',
    '9CC2F394': 'nai-diffusion-3',
    '4BE8C60C': 'nai-diffusion-furry-3',
};

// 插件模型下拉实际支持的 ID；解析出的模型不在表内则保留当前设置并提示
const SUPPORTED_MODEL_IDS = new Set([
    'nai-diffusion-5-full', 'nai-diffusion-5-full-medium', 'nai-diffusion-5-curated',
    'nai-diffusion-4-5-full', 'nai-diffusion-4-5-curated', 'nai-diffusion-4-full',
    'nai-diffusion-3', 'nai-diffusion-furry-3',
]);

function modelFromSourceText(raw) {
    const text = toText(raw);
    if (!text) return null;
    const hash = (text.match(/[0-9A-F]{8}/) || [])[0];
    const lowered = text.toLowerCase();
    const curated = lowered.includes('curated');
    let model = hash ? NAI_SOURCE_HASH_MODEL[hash.toUpperCase()] || null : null;
    if (!model) {
        if (lowered.includes('furry')) model = 'nai-diffusion-furry-3';
        else if (lowered.includes('v5') || lowered.includes('diffusion v5')) model = curated ? 'nai-diffusion-5-curated' : 'nai-diffusion-5-full';
        else if (lowered.includes('4.5') || lowered.includes('v4_5') || lowered.includes('diffusion v4.5')) model = curated ? 'nai-diffusion-4-5-curated' : 'nai-diffusion-4-5-full';
        else if (lowered.includes('diffusion v4') || lowered.includes('diffusion-4')) model = curated ? 'nai-diffusion-4-curated' : 'nai-diffusion-4-full';
        else if (lowered.includes('anime v3') || lowered.includes('v3')) model = 'nai-diffusion-3';
    }
    // v5 medium 优先于 v5 全匹配（Source 里写 medium 的场景）
    if (lowered.includes('medium')) model = 'nai-diffusion-5-full-medium';
    return model;
}

const NAI_SAMPLER_IDS = new Set([
    'k_euler_ancestral', 'k_euler', 'k_dpmpp_2s_ancestral', 'k_dpmpp_sde',
    'k_dpmpp_2m', 'k_dpmpp_2m_sde', 'ddim_v3',
]);

// SD WebUI 采样器名 → NAI 最近似采样器；映射不到则保持当前设置
const SD_SAMPLER_MAP = {
    'euler a': 'k_euler_ancestral',
    'euler ancestral': 'k_euler_ancestral',
    'euler': 'k_euler',
    'dpm++ 2m': 'k_dpmpp_2m',
    'dpm++ 2m karras': 'k_dpmpp_2m',
    'dpm++ sde': 'k_dpmpp_sde',
    'dpm++ sde karras': 'k_dpmpp_sde',
    'dpm++ 2s a': 'k_dpmpp_2s_ancestral',
    'dpm++ 2s a karras': 'k_dpmpp_2s_ancestral',
    'ddim': 'ddim_v3',
};

const NAI_NOISE_SCHEDULES = new Set(['native', 'karras', 'exponential', 'polyexponential']);

// NovelAI Comment JSON → 预设字段；返回 null 表示没有可导入内容
export function parseNovelAiMetadata(entries) {
    const meta = {};
    for (const entry of entries) meta[entry.keyword] = entry.text;
    if (toText(meta.Software)?.toLowerCase() !== 'novelai') return null;
    const comment = jsonOrText(meta.Comment) || {};
    const warnings = [];
    const v4PromptCaption = comment.v4_prompt?.caption;
    const v4NegativeCaption = comment.v4_negative_prompt?.caption;
    const positive = toText(comment.prompt) ?? toText(meta.Description) ?? toText(meta.Title)
        ?? toText(v4PromptCaption?.base_caption) ?? '';
    const negative = toText(comment.uc) ?? toText(v4NegativeCaption?.base_caption) ?? '';
    const charCount = Array.isArray(v4PromptCaption?.char_captions) ? v4PromptCaption.char_captions.length : 0;
    if (charCount > 0) warnings.push(`原图含 ${charCount} 个角色提示词，预设仅导入全局固定串，角色词不导入`);
    if (!positive && !negative) warnings.push('原图未找到正面/负面提示词');

    const params = {};
    const resolvedModel = modelFromSourceText(meta.Source) || modelFromSourceText(comment.model);
    if (resolvedModel && SUPPORTED_MODEL_IDS.has(resolvedModel)) {
        params.model = resolvedModel;
    } else if (resolvedModel) {
        warnings.push(`原图模型「${resolvedModel}」不在支持列表，已保留当前模型设置`);
    } else {
        warnings.push('未能识别原图模型，已保留当前模型设置');
    }
    const steps = toNumber(comment.steps);
    if (steps) params.steps = Math.round(Math.max(1, Math.min(50, steps)));
    const scale = toNumber(comment.scale ?? comment.cfgScale ?? comment.cfg_scale);
    if (scale != null) params.scale = scale;
    if (toNumber(comment.width) > 0) params.width = Math.round(toNumber(comment.width));
    if (toNumber(comment.height) > 0) params.height = Math.round(toNumber(comment.height));
    const seed = toNumber(comment.seed);
    if (seed != null && seed >= 0) params.seed = Math.round(seed);
    const sampler = toText(comment.sampler);
    if (sampler && NAI_SAMPLER_IDS.has(sampler)) params.sampler = sampler;
    else if (sampler) warnings.push(`采样器「${sampler}」不在支持列表，已保留当前设置`);
    const scheduler = toText(comment.noise_schedule ?? comment.noiseSchedule);
    if (scheduler && NAI_NOISE_SCHEDULES.has(scheduler)) params.scheduler = scheduler;
    if (comment.cfg_rescale != null && toNumber(comment.cfg_rescale) != null) params.cfg_rescale = toNumber(comment.cfg_rescale);
    if (typeof comment.qualityToggle === 'boolean') params.qualityToggle = comment.qualityToggle;
    if ([0, 1, 2, 3].includes(toNumber(comment.ucPreset))) params.ucPreset = toNumber(comment.ucPreset);
    if (typeof comment.sm === 'boolean') params.sm = comment.sm;
    if (typeof comment.sm_dyn === 'boolean') params.sm_dyn = comment.sm_dyn;
    // decrisper 在 API 里对应 skip_cfg_above 非空
    if (comment.skip_cfg_above != null) params.decrisper = true;
    if (typeof comment.variety_boost === 'boolean') params.variety_boost = comment.variety_boost;
    if (typeof comment.autoSmea === 'boolean') params.autoSmea = comment.autoSmea;

    if (!Object.keys(params).some((k) => k !== 'model') && !positive && !negative) return null;
    return { positive, negative, params, warnings, generator: 'NovelAI' };
}

// SD WebUI「parameters」文本 → 预设字段
export function parseSdParametersText(text) {
    if (!text) return null;
    const lines = String(text).split(/\r?\n/);
    const negIndex = lines.findIndex((l) => /^Negative prompt:/i.test(l.trim()));
    const stepsIndex = lines.findIndex((l) => /(^|,\s*)Steps:\s*\d+/.test(l) && !/^Negative prompt:/i.test(l));
    if (stepsIndex < 0 && negIndex < 0 && lines.length !== 1) return null;
    const positive = (negIndex > 0 ? lines.slice(0, negIndex) : lines.slice(0, stepsIndex < 0 ? lines.length : stepsIndex)).join('\n').trim();
    const negativeLines = [];
    if (negIndex >= 0) {
        const firstLine = lines[negIndex].trim().replace(/^Negative prompt:\s*/i, '');
        if (firstLine) negativeLines.push(firstLine);
        const end = stepsIndex > negIndex ? stepsIndex : lines.length;
        for (let i = negIndex + 1; i < end; i++) negativeLines.push(lines[i]);
    }
    const negative = negativeLines.join('\n').trim();
    const tail = stepsIndex >= 0 ? lines.slice(stepsIndex).join(' ') : '';
    const pairs = {};
    for (const match of tail.matchAll(/([A-Za-z0-9_ ]+?)\s*:\s*("[^"]*"|[^,]*?)(?=,\s*[A-Za-z0-9_ ]+:|$)/g)) {
        pairs[match[1].trim()] = match[2].trim().replace(/^"|"$/g, '');
    }
    const warnings = [];
    const params = {};
    const steps = toNumber(pairs.Steps);
    if (steps) params.steps = Math.round(Math.max(1, Math.min(50, steps)));
    const cfg = toNumber(pairs['CFG scale']);
    if (cfg != null) params.scale = cfg;
    if (pairs.Seed != null && toNumber(pairs.Seed) != null) params.seed = Math.round(toNumber(pairs.Seed));
    const size = String(pairs.Size || '').match(/(\d+)\s*x\s*(\d+)/i);
    if (size) {
        params.width = Number(size[1]);
        params.height = Number(size[2]);
    }
    if (pairs.Model) warnings.push(`原图为 SD 底模「${pairs.Model}」，不适用于 NAI，已保留当前模型设置`);
    const sampler = String(pairs.Sampler || '').trim();
    const mapped = SD_SAMPLER_MAP[sampler.toLowerCase()];
    if (mapped) params.sampler = mapped;
    else if (sampler) warnings.push(`采样器「${sampler}」不在支持列表，已保留当前设置`);
    const schedule = String(pairs['Schedule type'] || '').toLowerCase();
    if (NAI_NOISE_SCHEDULES.has(schedule)) params.scheduler = schedule;
    if (!positive && !negative && !Object.keys(params).length) return null;
    return { positive, negative, params, warnings, generator: 'SD WebUI' };
}

// 入口：PNG 文本块 → {positive, negative, params, warnings, generator} | null
export function parseImageGenParams(entries) {
    if (!Array.isArray(entries) || entries.length === 0) return null;
    const nai = parseNovelAiMetadata(entries);
    if (nai) return nai;
    const parameters = entries.find((e) => e.keyword === 'parameters');
    if (parameters) return parseSdParametersText(parameters.text);
    return null;
}

export async function parseImageGenParamsFromBuffer(arrayBuffer) {
    return parseImageGenParams(await readPngTextChunks(arrayBuffer));
}
