import { useCallback, useEffect, useRef } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { useTour } from "@/core/tour/TourContext";

type Props = {
    id: string;
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
};

export function TourTarget({ id, children, style }: Props) {
    const { isRunning, registerTarget, forgetTarget } = useTour();
    const host = useRef<View>(null);

    const measure = useCallback(() => {
        if (!isRunning) return;

        host.current?.measureInWindow((x, y, width, height) => {
            if (width === 0 && height === 0) return;

            registerTarget(id, { x, y, width, height });
        });
    }, [id, isRunning, registerTarget]);

    useEffect(() => {
        if (!isRunning) return;

        const timer = setTimeout(measure, 120);
        return () => clearTimeout(timer);
    }, [isRunning, measure]);

    useEffect(() => () => forgetTarget(id), [id, forgetTarget]);

    return (
        <View ref={host} style={style} onLayout={measure} collapsable={false}>
            {children}
        </View>
    );
}
