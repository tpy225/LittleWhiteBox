import { createSubmitScenePlanTool } from './scene-plan-tool.js';
import { normalizeScenePlannerProfile } from './scene-planner-profile.js';
import { spliceLiteral } from './scene-prompt-expansion.js';

/**
 * The fixed part of the planner request. It describes the world the model is in — what the
 * materials are and where its output goes — and is owned by code because it mirrors what the
 * compilers actually do. Everything a user may want to change (opening, guide, scene rules) is
 * injected around it.
 */

export const WORLD_INFO_TEMPLATE = `<worldInfo>
用户角色设定：
{{persona}}
---
世界/场景:
{{description}}
---
{$worldInfo}
</worldInfo>`;

export const CONTENT_TEMPLATE = `<content>
{{characterInfo}}
{{continuity}}
---
{{lastMessage}}
</content>`;

function joinBlocks(blocks) {
    return blocks.map((block) => String(block || '').trim()).filter(Boolean).join('\n\n');
}

export function buildScenePlannerFrameText(profile) {
    const { imageModelName, customUcSupported } = normalizeScenePlannerProfile(profile);
    return `## 你收到的材料
- <worldInfo>：世界书。其中的 tag 组合、同人角色资料、姿势库是写 tag 时的参考来源；未知角色的外貌优先参考其中的数据。
- <content>：本次唯一的叙事来源。开头是【已录入角色】列表，这些角色的身份与外貌由角色库注入，你只写他们在本图中的状态；列表之后可能紧跟【上镜锚点】（系统维护的跨楼层画面记忆，仅在历史中出现过该角色时存在）；正文里每个可插图的位置已标为【插图点 N】。
- 消息末尾的数量约束：可用插图点数、images 数量、每图人数上限。

## 跨楼层画面连续性
当 <content> 中出现【上镜锚点】时，它记录的是这些角色最近一次实际入画时下发给生图模型的英文 tag。把它当作仍然成立的画面事实：
- 未录入角色的「上镜外貌」必须逐字复用进 appear；只有正文明确写出不可逆的外貌变更（发色或发型改变、永久伤痕、明显的成长或老化、不可逆变身）时才允许改写，不得因措辞或画风自由重写。
- 「当前着装」对所有角色生效：正文没有明确的穿上、脱下、换装、衣物损坏/湿透等事实，也没有明显的时间或场景切换（如回家、次日、转入浴室）时，costume 必须逐字复用锚点的同一串描述。确有变化时才改写，按「款式、面料、颜色、可辨识细节」写全，缺了就无法复现同一件衣服。
- 被遮挡或超出取景的服装部件暂不描述；这不构成更换，其后重新入镜且正文未写变化时，恢复锚点原描述。
- 锚点只管身份与着装。动作、表情、视线、互动每楼都要依据本楼正文重新判断，绝不沿用上一次的写法。
- 锚点未覆盖的角色照常自由描述；正文事实与锚点冲突时，一律以正文为准。

## 你的输出去哪
The app shows each image's title as the caption on the generated picture, and uses its scene and character fields, together with the character library and the user's generation settings, to build a request for ${imageModelName}. Field meanings and model-specific controls are described in submit_scene_plan.${customUcSupported ? '' : `

## 负向限制
${imageModelName} 不接收用户自定义的整图负向提示词：用户预设的负向内容不会随请求发送，只有官方内置负面预设生效。需要从画面排除的内容这样表达：整图层面的排除在 Scene 的 tag 里用负权重 \`-1::tag::\` 写出；角色专属的排除写进该角色的 uc。`}
`;
}

// 彩蛋题材大类：每次由 {{random::}} 抽一项，保证不同正文的彩蛋方向分散。
const EASTER_EGG_THEMES = '日常::节日::架空::恶作剧::换装::职业体验::穿越时空::怪诞::西幻::未来::古代::艺术::表情包::换装玩偶::人偶::诱惑::恶作剧::暧昧::小时候::游乐场::书本::庆祝::童话故事::宠物::收藏::运动::美食::漫画::cosplay::kiss::情侣日常::兽化::合照::自拍::贴纸风格::玩偶化::狗血剧情::取景框::icon::杂志封面::搞笑::Q版化::玩游戏::占卜::另一视觉的她/他::拍戏::角色扮演::甜蜜';

/** Built-in creative brief for the bonus image; count rules live in the limits line. */
export function buildEasterEggSection(easterEggHistory = []) {
    const history = Array.isArray(easterEggHistory)
        ? easterEggHistory.filter(t => typeof t === 'string' && t.trim()).slice(0, 10)
        : [];
    const avoidLine = history.length
        ? `\n- 防撞车：以下是本聊天最近几次已生成过的彩蛋题材（标题），本次必须换一个明显不同的切入点，不要换皮重复：\n${history.map(t => `  - ${t.trim()}`).join('\n')}`
        : '';
    return `## 彩蛋图
images 的最后一项是随本次出图附赠的彩蛋，是正文登场角色的番外（外传小剧场）：
- 角色必须入镜：characters 不得为空数组，至少包含本楼正文中出现的一个角色；纯背景、纯物件、看不到角色的画面不算彩蛋。
- 画风与画质由用户的预设决定：不要在 scene 里写画风、画师、画质类 tag，只写画面内容、道具与氛围。
- 它是轻松的小剧场，不是正片：基调轻快诙谐即可，但不要复现正文的严肃剧情、冲突、伤势或情绪状态。
- 番外彩蛋跳出正片：换一个正文没发生的场景、时间或关系状态（日常、假日、架空设定等），但角色的身份、外貌、发色眼睛、标志物必须与正文和上镜锚点一致。
- 本次彩蛋限定类型：{{random::${EASTER_EGG_THEMES}}}。整张彩蛋必须围绕这个类型展开，不应与之前的彩蛋重复。
- 多角色时各自独立成组，不融合特征；避免空泛的赞美词。${avoidLine}`;
}

export function buildScenePlannerSystemPrompt({ opening = '', guide = '', sceneRules = '', easterEgg = false, easterEggHistory = [], profile } = {}) {
    const effective = normalizeScenePlannerProfile(profile);
    const guideText = String(guide || '').trim();
    const rulesText = String(sceneRules || '').trim();
    return joinBlocks([
        opening,
        buildScenePlannerFrameText(effective),
        guideText ? `## ${effective.imageModelName} Tag 指南\n\n${guideText}` : '',
        rulesText ? `## 场景规则\n\n${rulesText}` : '',
        easterEgg ? buildEasterEggSection(easterEggHistory) : '',
    ]);
}

/** Slots are opaque tokens; the caller resolves them after macro expansion. */
export function buildScenePlannerUserTask({
    worldInfoSlot,
    characterInfoSlot,
    continuitySlot = '',
    lastMessageSlot,
    limitsLine = '',
} = {}) {
    return joinBlocks([
        spliceLiteral(WORLD_INFO_TEMPLATE, '{$worldInfo}', worldInfoSlot),
        spliceLiteral(
            spliceLiteral(
                spliceLiteral(CONTENT_TEMPLATE, '{{characterInfo}}', characterInfoSlot),
                '{{continuity}}',
                continuitySlot,
            ),
            '{{lastMessage}}',
            lastMessageSlot,
        ),
        limitsLine,
    ]);
}

function flattenSchemaFields(schema, path, out) {
    if (!schema || typeof schema !== 'object') return out;
    if (schema.description) out.push({ path, description: schema.description });
    if (schema.type === 'object' && schema.properties) {
        for (const [key, child] of Object.entries(schema.properties)) {
            flattenSchemaFields(child, path ? `${path}.${key}` : key, out);
        }
    } else if (schema.type === 'array' && schema.items) {
        flattenSchemaFields(schema.items, `${path}[]`, out);
    }
    return out;
}

/** Field paths with their model-facing descriptions, for the read-only request preview. */
export function listScenePlanFieldDescriptions(profile) {
    const tool = createSubmitScenePlanTool({ profile });
    return flattenSchemaFields(tool.function.parameters, '', []);
}

/**
 * Read-only request structure for the prompt editor: one system, one user, one tool.
 * `editable` sections map onto the three user-editable textareas.
 */
export function buildScenePlannerChainPreview({ profile, hasTagGuide = true } = {}) {
    const effective = normalizeScenePlannerProfile(profile);
    return [
        {
            role: 'system',
            key: 'system',
            summary: 'system：规划器的身份、材料说明、指南与规则',
            sections: [
                { key: 'topSystem', editable: true, summary: '开场与视角' },
                { key: 'frame', summary: '材料说明与输出去向（内置）', content: buildScenePlannerFrameText(effective) },
                {
                    key: 'tagGuide',
                    editable: true,
                    summary: `${effective.imageModelName} Tag 指南${hasTagGuide ? '' : '（当前为空，不注入）'}`,
                },
                { key: 'sceneRules', editable: true, summary: '场景规则' },
            ],
        },
        {
            role: 'user',
            key: 'userTask',
            summary: 'user：本次材料',
            sections: [
                {
                    key: 'worldInfo',
                    summary: '世界书',
                    content: WORLD_INFO_TEMPLATE,
                    variables: ['{{persona}} — 用户角色设定', '{{description}} — 世界/场景', '{$worldInfo} — 世界书条目'],
                },
                {
                    key: 'content',
                    summary: '已录入角色 + 上镜锚点 + 正文（含【插图点 N】）',
                    content: CONTENT_TEMPLATE,
                    variables: ['{{characterInfo}} — 已录入角色列表', '{{continuity}} — 上镜锚点（跨楼层外貌/服装）', '{{lastMessage}} — 正文'],
                },
                { key: 'limits', summary: '本次数量约束：可用插图点数、images 数量、每图人数上限' },
            ],
        },
        {
            role: 'tools',
            key: 'tools',
            summary: 'tools：submit_scene_plan 字段说明（模型读到的字段语义）',
            fields: listScenePlanFieldDescriptions(effective),
        },
    ];
}
