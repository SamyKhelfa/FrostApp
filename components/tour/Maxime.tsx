import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from "react-native-svg";

import { Colors } from "@/constants/colors";

const SKIN = "#F2C6A0";
const SKIN_SHADE = "#DDA77D";
const HAIR = "#D9A03F";
const HAIR_SHADE = "#B67F2A";
const INK = "#2A1B13";

// Dimensions du dessin, en unites du viewBox.

export const MAXIME_BOX = { width: 120, height: 170 };
export const SHOULDER = { x: 78, y: 102 };
export const ARM_REACH = 48;

const ARM_BOX = { width: 60, height: 28 };
const ARM_PIVOT = { x: 8, y: 14 };

function Head() {
    return (
        <G>
            <Ellipse cx={33} cy={56} rx={5} ry={7} fill={SKIN_SHADE} />
            <Ellipse cx={87} cy={56} rx={5} ry={7} fill={SKIN_SHADE} />
            <Ellipse cx={60} cy={56} rx={27} ry={30} fill={SKIN} />

            <Path
                d="M33 48 C32 80 44 91 60 91 C76 91 88 80 87 48 C85 60 80 66 72 63 C66 60 54 60 48 63 C40 66 35 60 33 48 Z"
                fill={HAIR}
            />
            <Path d="M49 69 Q60 73 71 69 Q68 81 60 81 Q52 81 49 69 Z" fill={Colors.snow} />

            <Path d="M45 50 Q50 47 55 49.5" stroke={HAIR_SHADE} strokeWidth={3} strokeLinecap="round" fill="none" />
            <Path d="M65 49.5 Q70 47 75 50" stroke={HAIR_SHADE} strokeWidth={3} strokeLinecap="round" fill="none" />
            <Circle cx={50} cy={56} r={3} fill={INK} />
            <Circle cx={70} cy={56} r={3} fill={INK} />
            <Circle cx={51} cy={55} r={1} fill={Colors.snow} />
            <Circle cx={71} cy={55} r={1} fill={Colors.snow} />
            <Path d="M60 54 Q64 60 59 60" stroke={SKIN_SHADE} strokeWidth={2.2} strokeLinecap="round" fill="none" />

            <Path
                d="M32 36 L31 54 Q36 52 37 45 Q43 48 48 43 Q55 47 61 42 Q67 47 73 43 Q78 48 83 45 Q84 52 89 54 L88 36 Z"
                fill={HAIR}
            />

            <Path d="M33 34 C31 0 89 0 87 34 Z" fill="#2F6296" />
            <Rect x={29} y={28} width={62} height={12} rx={6} fill={Colors.ice} />
            <G stroke={Colors.snow} strokeWidth={2} strokeLinecap="round">
                <Line x1={60} y1={11} x2={60} y2={24} />
                <Line x1={54.4} y1={14.2} x2={65.6} y2={20.8} />
                <Line x1={65.6} y1={14.2} x2={54.4} y2={20.8} />
            </G>
        </G>
    );
}

function Body() {
    return (
        <G>
            <Path d="M49 144 V160" stroke={SKIN} strokeWidth={12} strokeLinecap="round" />
            <Path d="M71 144 V160" stroke={SKIN} strokeWidth={12} strokeLinecap="round" />
            <Ellipse cx={47} cy={164} rx={10} ry={5} fill={SKIN_SHADE} />
            <Ellipse cx={73} cy={164} rx={10} ry={5} fill={SKIN_SHADE} />

            <Path d="M42 101 Q20 114 41 127" stroke={SKIN_SHADE} strokeWidth={10} strokeLinecap="round" fill="none" />

            <Rect x={52} y={82} width={16} height={16} fill={SKIN_SHADE} />
            <Path d="M36 102 Q38 94 60 94 Q82 94 84 102 L79 132 H41 Z" fill={SKIN} />
            <Path d="M45 110 Q52 115 59 110 M61 110 Q68 115 75 110 M60 117 V126" stroke={SKIN_SHADE} strokeWidth={2} strokeLinecap="round" fill="none" />

            <Path d="M40 128 H80 L83 150 H62 L60 142 L58 150 H37 Z" fill="#2F6296" />
            <Rect x={40} y={126} width={40} height={6} rx={3} fill={Colors.ice} />
        </G>
    );
}

function Arm({ open }: { open: boolean }) {
    return (
        <G stroke={SKIN} strokeLinecap="round">
            <Line x1={8} y1={14} x2={38} y2={14} strokeWidth={10} />
            <Circle cx={41} cy={14} r={6} fill={SKIN} strokeWidth={2} />
            {open ? (
                <G strokeWidth={4}>
                    <Line x1={44} y1={10} x2={51} y2={5} />
                    <Line x1={45} y1={12.5} x2={55} y2={10} />
                    <Line x1={45} y1={15.5} x2={55} y2={17} />
                    <Line x1={43} y1={18} x2={50} y2={23} />
                </G>
            ) : (
                <Line x1={44} y1={13} x2={54} y2={13} strokeWidth={5} />
            )}
        </G>
    );
}

type Props = {
    height: number;

    // Angle du bras en degres : 0 vers la droite, negatif vers le haut.
    angle: number;
    waving?: boolean;
    flipped?: boolean;
};

export function Maxime({ height, angle, waving = false, flipped = false }: Props) {
    const scale = height / MAXIME_BOX.height;
    const bob = useSharedValue(0);
    const swing = useSharedValue(0);

    useEffect(() => {
        const ease = { duration: 900, easing: Easing.inOut(Easing.quad) };
        bob.value = withRepeat(withTiming(-4, ease), -1, true);
    }, [bob]);

    useEffect(() => {
        const reach = waving ? 16 : 4;
        const ease = { duration: waving ? 280 : 450, easing: Easing.inOut(Easing.quad) };

        swing.value = withRepeat(
            withSequence(withTiming(-reach, ease), withTiming(reach, ease)),
            -1,
            true
        );
    }, [swing, waving]);

    const bobStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: bob.value }],
    }));

    const armStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${angle + swing.value}deg` }],
    }));

    return (
        <Animated.View style={bobStyle} pointerEvents="none">
            <View
                style={{
                    width: MAXIME_BOX.width * scale,
                    height,
                    transform: [{ scaleX: flipped ? -1 : 1 }],
                }}
            >
                <Svg width="100%" height="100%" viewBox={`0 0 ${MAXIME_BOX.width} ${MAXIME_BOX.height}`}>
                    <Body />
                    <Head />
                </Svg>

                <Animated.View
                    style={[
                        styles.arm,
                        {
                            left: (SHOULDER.x - ARM_PIVOT.x) * scale,
                            top: (SHOULDER.y - ARM_PIVOT.y) * scale,
                            width: ARM_BOX.width * scale,
                            height: ARM_BOX.height * scale,
                            transformOrigin: `${ARM_PIVOT.x * scale}px ${ARM_PIVOT.y * scale}px`,
                        },
                        armStyle,
                    ]}
                >
                    <Svg width="100%" height="100%" viewBox={`0 0 ${ARM_BOX.width} ${ARM_BOX.height}`}>
                        <Arm open={waving} />
                    </Svg>
                </Animated.View>
            </View>
        </Animated.View>
    );
}

export function MaximeHead({ size }: { size: number }) {
    return (
        <Svg width={size} height={size} viewBox="16 6 88 88">
            <Head />
        </Svg>
    );
}

const styles = StyleSheet.create({
    arm: { position: "absolute" },
});
