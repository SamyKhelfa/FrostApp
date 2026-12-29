import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { TOUR_STEPS, type TourStep } from "./steps";

export type TargetRect = {
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
};

type TourValue = {
    isRunning: boolean;
    index: number;
    step: TourStep | null;
    total: number;
    rect: TargetRect | null;
    start: () => void;
    next: () => void;
    previous: () => void;
    stop: () => void;
    registerTarget: (id: string, rect: TargetRect) => void;
    forgetTarget: (id: string) => void;
};

const TourContext = createContext<TourValue | null>(null);

export function TourProvider({ children }: { children: ReactNode }) {
    const [isRunning, setIsRunning] = useState(false);
    const [index, setIndex] = useState(0);
    const [rects, setRects] = useState<Record<string, TargetRect>>({});

    const latest = useRef<Record<string, TargetRect>>({});

    const registerTarget = useCallback((id: string, rect: TargetRect) => {
        const known = latest.current[id];

        const unchanged =
            known &&
            Math.abs(known.x - rect.x) < 1 &&
            Math.abs(known.y - rect.y) < 1 &&
            Math.abs(known.width - rect.width) < 1 &&
            Math.abs(known.height - rect.height) < 1;

        if (unchanged) return;

        latest.current = { ...latest.current, [id]: rect };
        setRects(latest.current);
    }, []);

    const forgetTarget = useCallback((id: string) => {
        if (!(id in latest.current)) return;

        const { [id]: _removed, ...rest } = latest.current;
        latest.current = rest;
        setRects(rest);
    }, []);

    const start = useCallback(() => {
        setIndex(0);
        setIsRunning(true);
    }, []);

    const stop = useCallback(() => {
        setIsRunning(false);
        setIndex(0);
    }, []);

    const next = useCallback(() => {
        setIndex((current) => {
            if (current + 1 >= TOUR_STEPS.length) {
                setIsRunning(false);
                return 0;
            }

            return current + 1;
        });
    }, []);

    const previous = useCallback(() => {
        setIndex((current) => Math.max(current - 1, 0));
    }, []);

    const step = isRunning ? (TOUR_STEPS[index] ?? null) : null;

    const value = useMemo<TourValue>(
        () => ({
            isRunning,
            index,
            step,
            total: TOUR_STEPS.length,
            rect: step?.target ? (rects[step.target] ?? null) : null,
            start,
            next,
            previous,
            stop,
            registerTarget,
            forgetTarget,
        }),
        [isRunning, index, step, rects, start, next, previous, stop, registerTarget, forgetTarget]
    );

    return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTour(): TourValue {
    const value = useContext(TourContext);

    if (!value) {
        throw new Error("useTour doit etre utilise dans un TourProvider");
    }

    return value;
}
