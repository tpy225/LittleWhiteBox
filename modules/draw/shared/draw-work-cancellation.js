import { drawCancellationJournal } from './draw-cancellation-journal.js';
import { requestPendingImageJobCancellation } from './pending-image-jobs.js';

// 把取消意图同步投影到后台任务交付日志。二改的 pending-image-jobs 用
// requestPendingImageJobCancellation(jobId) 记录取消意图；后端 run 由 client
// 负责。这里不依赖原 upstream 的 acknowledgePendingImageJobCancellations。
async function acknowledgePendingImageJobCancellations(entry) {
    const ids = [...new Set([...(entry.jobIds || []), ...(entry.runIds || [])])];
    await Promise.all(ids.map((id) => requestPendingImageJobCancellation(id).catch(() => null)));
}

// 兼容不同 client：优先 cancelWork（批量），否则逐 runId 调 cancelRun。
async function invokeClientCancel(client, entry) {
    if (typeof client?.cancelWork === 'function') {
        return client.cancelWork({ owner: entry.owner, jobIds: entry.jobIds, runIds: entry.runIds });
    }
    const calls = [];
    if (typeof client?.cancelRun === 'function') {
        for (const runId of entry.runIds) calls.push(client.cancelRun(runId).catch(() => null));
    }
    await Promise.all(calls);
}

const barriers = new WeakMap();
const signalJobs = new WeakMap();
// ACK is process-local. The retained intent is replayed after reload before
// any run marker can be cleared; no second durable cancellation state exists.
const acknowledgedRuns = new WeakMap();

function acknowledgedFor(journal, owner) {
    let owners = acknowledgedRuns.get(journal);
    if (!owners) acknowledgedRuns.set(journal, owners = new Map());
    let runs = owners.get(owner);
    if (!runs) owners.set(owner, runs = new Map());
    return runs;
}

export async function settleDrawRunCancellations(owner, runIds, journal = drawCancellationJournal) {
    const acknowledged = acknowledgedFor(journal, owner);
    const settled = runIds.filter(id => acknowledged.has(id));
    if (!settled.length) return;
    const receipts = new Map(settled.map(id => [id, new Set(acknowledged.get(id))]));
    const entryIds = [...new Set([...receipts.values()].flatMap(ids => [...ids]))];
    // Adoption may have created a child journal after the initial ACK projection.
    await acknowledgePendingImageJobCancellations({ jobIds: [], runIds: settled });
    // A repeated floor cancellation can add an unacknowledged group containing
    // this same run and new jobs. Only the exact acknowledged intents may retire.
    await journal.forgetRuns(owner, settled, entryIds);
    for (const [id, consumed] of receipts) {
        const current = acknowledged.get(id);
        for (const entryId of consumed) current?.delete(entryId);
        if (!current?.size) acknowledged.delete(id);
    }
}

export function registerDrawCancellationJob(signal, jobId) {
    if (!signal) return;
    const ids = signalJobs.get(signal) || new Set();
    ids.add(jobId);
    signalJobs.set(signal, ids);
}

export function captureDrawCancellationJobs(signals) {
    return signals.flatMap(signal => [...(signalJobs.get(signal) || [])]);
}

// Register before aborting any controller. Monitors must not turn one floor
// click into independent HTTP cancellations while its target set is captured.
export function holdDrawCancellation(signals, operation) {
    const pending = Promise.resolve().then(operation).catch(error => {
        error.detached = true;
        throw error;
    });
    for (const signal of signals) barriers.set(signal, pending);
    return pending;
}

export async function waitForDrawCancellation(signal) {
    await barriers.get(signal);
}

async function completeCancellation(entry, client, journal) {
    await invokeClientCancel(client, entry);
    // Backend jobs are process-local and may already be absent. Their ACK must
    // survive in the delivery journal before we drop the only local intent.
    await acknowledgePendingImageJobCancellations(entry);
    if (entry.runIds.length) {
        const acknowledged = acknowledgedFor(journal, entry.owner);
        for (const id of entry.runIds) {
            const receipts = acknowledged.get(id) || new Set();
            receipts.add(entry.id);
            acknowledged.set(id, receipts);
        }
    } else {
        await journal.forget(entry.id);
    }
}

export async function cancelDrawWork(targets, client, journal = drawCancellationJournal) {
    if (!targets.jobIds.length && !targets.runIds.length) return false;
    const entry = await journal.record(targets);
    await completeCancellation(entry, client, journal);
    return true;
}

export async function resumeDrawCancellations(client, owner, journal = drawCancellationJournal) {
    const blockedJobIds = new Set(), blockedRunIds = new Set(), acknowledgedRunIds = new Set(), failures = [];
    const acknowledgedEntries = [];
    const block = entry => {
        for (const id of entry.jobIds) blockedJobIds.add(id);
        for (const id of entry.runIds) blockedRunIds.add(id);
    };
    for (const entry of await journal.list()) {
        // Other profiles share this browser database, not the server namespace.
        // Keep their intent and delivery records untouched until that user returns.
        if (entry.owner !== owner) { block(entry); continue; }
        try {
            await completeCancellation(entry, client, journal);
            for (const id of entry.runIds) acknowledgedRunIds.add(id);
            if (entry.runIds.length) acknowledgedEntries.push(entry);
        } catch (error) {
            block(entry);
            failures.push(error);
        }
    }
    return { blockedJobIds, blockedRunIds, acknowledgedRunIds, acknowledgedEntries, failures };
}
