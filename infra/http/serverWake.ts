// L'hébergeur endort le serveur après 15 minutes sans visite.
const ASLEEP_AFTER_MS = 10 * 60 * 1000;

const SLOW_AFTER_MS = 4000;
const MAX_ATTEMPTS = 3;

let lastAnswerAt = 0;
let pending = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
let waking = false;

const listeners = new Set<() => void>();

function setWaking(next: boolean) {
    if (waking === next) return;

    waking = next;
    listeners.forEach((listener) => listener());
}

function stopWaiting() {
    if (timer) clearTimeout(timer);

    timer = null;
    setWaking(false);
}

export function subscribeServerWake(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export const isServerWaking = () => waking;

type WakeOptions<T> = {
    hasAnswered: (result: T) => boolean;
    canRetry: boolean;
};

/** Signale un réveil trop long et relance les requêtes que le navigateur a coupées. */
export async function whileWaking<T>(
    run: () => PromiseLike<T> | T,
    { hasAnswered, canRetry }: WakeOptions<T>,
): Promise<T> {
    const mayBeAsleep = Date.now() - lastAnswerAt > ASLEEP_AFTER_MS;

    pending += 1;
    if (mayBeAsleep && !timer) {
        timer = setTimeout(() => setWaking(true), SLOW_AFTER_MS);
    }

    try {
        for (let attempt = 1; ; attempt += 1) {
            const startedAt = Date.now();
            const result = await run();

            if (hasAnswered(result)) {
                lastAnswerAt = Date.now();
                stopWaiting();
                return result;
            }

            // Un échec immédiat vient d'une coupure réseau, pas d'un réveil.
            const wasSlow = Date.now() - startedAt > SLOW_AFTER_MS;

            if (!canRetry || !mayBeAsleep || !wasSlow || attempt === MAX_ATTEMPTS) {
                return result;
            }
        }
    } finally {
        pending -= 1;
        if (pending === 0) stopWaiting();
    }
}
