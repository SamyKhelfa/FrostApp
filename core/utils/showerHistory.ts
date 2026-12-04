export type GridDay = {
    key: string;
    done: boolean;
    isToday: boolean;
    isFuture: boolean;
};

export type WeekPoint = {
    weekStart: string;
    averageFeeling: number | null;
    count: number;
};

export function shiftDayKey(key: string, delta: number): string {
    const [year, month, day] = key.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + delta));
    return date.toISOString().slice(0, 10);
}

export function startOfWeek(key: string): string {
    const [year, month, day] = key.split("-").map(Number);
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

    return shiftDayKey(key, -(weekday === 0 ? 6 : weekday - 1));
}

export function buildGrid(
    doneKeys: readonly string[],
    todayKey: string,
    weeks: number,
): GridDay[][] {
    const done = new Set(doneKeys);
    const lastMonday = startOfWeek(todayKey);
    const firstMonday = shiftDayKey(lastMonday, -7 * (weeks - 1));

    return Array.from({ length: weeks }, (_, column) => {
        const monday = shiftDayKey(firstMonday, 7 * column);

        return Array.from({ length: 7 }, (_, row) => {
            const key = shiftDayKey(monday, row);
            return {
                key,
                done: done.has(key),
                isToday: key === todayKey,
                isFuture: key > todayKey,
            };
        });
    });
}

export function weeklyFeeling(
    entries: readonly { date: string; feeling: number }[],
    todayKey: string,
    weeks: number,
): WeekPoint[] {
    const totals = new Map<string, { sum: number; count: number }>();

    entries.forEach((entry) => {
        const week = startOfWeek(entry.date.slice(0, 10));
        const bucket = totals.get(week) ?? { sum: 0, count: 0 };
        bucket.sum += entry.feeling;
        bucket.count += 1;
        totals.set(week, bucket);
    });

    const lastMonday = startOfWeek(todayKey);

    return Array.from({ length: weeks }, (_, index) => {
        const weekStart = shiftDayKey(lastMonday, -7 * (weeks - 1 - index));
        const bucket = totals.get(weekStart);

        return {
            weekStart,
            averageFeeling: bucket ? bucket.sum / bucket.count : null,
            count: bucket?.count ?? 0,
        };
    });
}
