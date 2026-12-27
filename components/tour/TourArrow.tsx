import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { Colors } from "@/constants/colors";

type Point = { x: number; y: number };

const HEAD = 13;

export function TourArrow({ from, to }: { from: Point; to: Point }) {
    const nudge = useSharedValue(0);

    useEffect(() => {
        nudge.value = withRepeat(
            withTiming(1, { duration: 450, easing: Easing.inOut(Easing.quad) }),
            -1,
            true
        );
    }, [nudge]);

    // La courbe arrive a la verticale, et s aplatit quand la cible est tres proche.
    const steepness = Math.min(Math.abs(to.y - from.y) / 50, 1);
    const bend = { x: from.x + (to.x - from.x) * steepness, y: from.y };
    const angle = Math.atan2(to.y - bend.y, to.x - bend.x);
    const wing = (offset: number) =>
        `${to.x - HEAD * Math.cos(angle + offset)} ${to.y - HEAD * Math.sin(angle + offset)}`;

    const recoil = to.y > from.y ? -6 : 6;

    const style = useAnimatedStyle(() => ({
        transform: [{ translateY: nudge.value * recoil }],
    }));

    return (
        <Animated.View style={[styles.fill, style]} pointerEvents="none">
            <Svg width="100%" height="100%">
                <Path
                    d={`M${from.x} ${from.y} Q${bend.x} ${bend.y} ${to.x} ${to.y} M${wing(0.6)} L${to.x} ${to.y} L${wing(-0.6)}`}
                    stroke={Colors.snow}
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />
            </Svg>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    fill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
});
