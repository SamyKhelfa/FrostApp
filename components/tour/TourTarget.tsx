import { useCallback, useEffect, useRef } from "react";
import {
    useWindowDimensions,
    View,
    type LayoutChangeEvent,
    type ViewProps,
} from "react-native";

import { useTour } from "@/core/tour/TourContext";

// La cible peut bouger pendant l etape : navigation, defilement, donnees qui arrivent.
const SETTLE_DELAY = 80;
const MEASURE_INTERVAL = 250;

type Props = ViewProps & {
    id: string;

    // Arrondi de la cible. Le halo le reprend pour épouser sa forme.
    radius?: number;

    // Fait defiler l ecran jusqu a la cible. Recoit sa position dans son parent.
    onReveal?: (y: number) => void;
};

export function TourTarget({ id, radius = 16, onReveal, onLayout, children, ...rest }: Props) {
    const { step, registerTarget, forgetTarget } = useTour();
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const host = useRef<View>(null);
    const layoutY = useRef(0);
    const reveal = useRef(onReveal);

    const isActive = step?.target === id;

    useEffect(() => {
        reveal.current = onReveal;
    });

    const measure = useCallback(() => {
        host.current?.measureInWindow((x, y, width, height) => {
            if (!width || !height) return;

            registerTarget(id, { x, y, width, height, radius });
        });
    }, [id, radius, registerTarget]);

    useEffect(() => {
        if (!isActive) return;

        const settle = setTimeout(() => {
            reveal.current?.(layoutY.current);
            measure();
        }, SETTLE_DELAY);
        const interval = setInterval(measure, MEASURE_INTERVAL);

        return () => {
            clearTimeout(settle);
            clearInterval(interval);
        };
    }, [isActive, measure, screenWidth, screenHeight]);

    useEffect(() => () => forgetTarget(id), [id, forgetTarget]);

    const handleLayout = (event: LayoutChangeEvent) => {
        const { y } = event.nativeEvent.layout;
        const hasMoved = y !== layoutY.current;

        layoutY.current = y;
        onLayout?.(event);

        if (!isActive) return;

        // La position peut arriver après le premier défilement.
        if (hasMoved) reveal.current?.(y);
        measure();
    };

    return (
        <View {...rest} ref={host} onLayout={handleLayout} collapsable={false}>
            {children}
        </View>
    );
}
