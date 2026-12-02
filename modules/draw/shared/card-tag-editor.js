import { getContext } from '../../../../../../extensions.js';
import { getCardPreview, storePreview, updatePreviewRecord, setSlotSelection } from './gallery-cache.js';
import { getDrawSavedEntry, syncDrawSavedFromPreview } from './draw-common.js';
import { captureImageCardTarget, readImageCardTarget } from './image-card-target.js';
import { isSceneSlotAlive } from './scene-placement.js';
import { createImageIdentifiers } from './prepared-image-placement.js';
import { DRAW_SLOT_COPY, DRAW_SLOT_ERRORS, PreviewStatus } from './image-record.js';

// The same editor persists successful images and attempts that have no image yet.
export async function persistCardTagEdits(container, compile) {
    const slotId = container.dataset.slotId;
    const messageId = Number(container.dataset.mesid);
    const ctx = getContext();
    const message = ctx.chat[messageId];
    const panel = container.querySelector('.xb-nd-edit');
    const input = panel?.querySelector('textarea[data-type="scene"]') || panel?.querySelector('textarea');
    const tags = input?.value.trim();
    if (!tags) throw new Error(DRAW_SLOT_COPY.emptyTags);
    let record = await getCardPreview({ imgId: container.dataset.imgId, slotId });
    if (String(getContext().chatId) !== String(ctx.chatId) || ctx.chat[messageId] !== message
        || !isSceneSlotAlive(message?.mes, slotId)) throw new Error(DRAW_SLOT_COPY.sourceChanged);
    const characterPrompts = Array.isArray(record?.characterPrompts)
        ? record.characterPrompts.map((character, index) => {
            const field = panel.querySelector(`textarea[data-type="char"][data-index="${index}"]`);
            return field ? { ...character, prompt: field.value.trim() } : character;
        }) : [];
    const changes = { tags, characterPrompts, ...compile(tags, characterPrompts, record) };
    if (!record) {
        const saved = getDrawSavedEntry(message, slotId);
        const imgId = saved?.imgId || createImageIdentifiers().imgId;
        record = { imgId, slotId, messageId, chatId: String(ctx.chatId), characterName: message.name || '', ...changes,
            savedUrl: saved?.savedUrl || null, status: saved ? PreviewStatus.SUCCESS : PreviewStatus.FAILED,
            errorType: saved ? null : DRAW_SLOT_ERRORS.interrupted.label,
            errorMessage: saved ? null : DRAW_SLOT_ERRORS.interrupted.desc };
        await storePreview(record);
        await setSlotSelection(slotId, imgId);
    } else {
        record = await updatePreviewRecord(record.imgId, changes);
    }
    if (String(getContext().chatId) === String(ctx.chatId) && ctx.chat[messageId] === message && record.savedUrl) {
        await syncDrawSavedFromPreview(messageId, record);
    }
    // Do not project edits before persistence has actually succeeded.
    container.dataset.imgId = record.imgId;
    container.dataset.tags = record.tags;
    container.dataset.positive = record.positive || '';
    return record;
}

// ─── 随上游 3.3.0 引入：角色 TAG 编辑组枚举与卡片编辑器读取（image-card-runtime 用）。
export function getCharacterTagEditGroups(characterPrompts = []) {
    return (characterPrompts || []).flatMap((character, index) => {
        const name = character.name || `角色 ${index + 1}`;
        return [
            { label: name, value: character.prompt || '', type: 'char', index },
            { label: `${name} 负向`, value: character.uc || '', type: 'uc', index },
        ];
    });
}

export async function readCardTagEditor(container) {
    const target = captureImageCardTarget(container);
    const panel = container.querySelector('.xb-nd-edit');
    const record = await readImageCardTarget(target);
    target.assertCurrent();
    if (panel !== container.querySelector('.xb-nd-edit')) throw new Error(DRAW_SLOT_COPY.editTargetChanged);
    panel.dataset.imgId = target.imgId;
    return record;
}

