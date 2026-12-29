import { useEffect, useState } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { ARM_REACH, Maxime, MAXIME_BOX, SHOULDER } from "@/components/tour/Maxime";
import { TourArrow } from "@/components/tour/TourArrow";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/core/context/AuthContext";
import { useTour, type TargetRect } from "@/core/tour/TourContext";

const DIM = "rgba(10, 26, 43, 0.78)";
const HOLE_PADDING = 6;
const MARGIN = 16;
const BUBBLE_MAX_WIDTH = 420;
const MAXIME_HEIGHT = 150;
const MAXIME_MIN_HEIGHT = 72;
const MAXIME_WELCOME_HEIGHT = 230;
const ARROW_ROOM = 34;

// Delai avant de se passer d une cible absente, par exemple une liste vide.
const TARGET_TIMEOUT = 2000;

const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(value, Math.max(min, max)));

function roundedRect({ x, y, width, height, radius: r }: TargetRect) {
    const corner = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`;

    return [
        `M${x + r} ${y}`,
        `h${width - 2 * r}${corner(r, r)}`,
        `v${height - 2 * r}${corner(-r, r)}`,
        `h${2 * r - width}${corner(-r, -r)}`,
        `v${2 * r - height}${corner(r, -r)}Z`,
    ].join(" ");
}

export function TourOverlay() {
    const { isRunning, step, index, total, rect, next, previous, stop } = useTour();
    const { user } = useAuth();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();

    const [bubbleHeight, setBubbleHeight] = useState(220);
    const [timedOutStep, setTimedOutStep] = useState(-1);

    const route = step?.route;

    useEffect(() => {
        if (!route) return;

        router.replace(route as never);
    }, [route, router]);

    useEffect(() => {
        if (!isRunning) return;

        const timer = setTimeout(() => setTimedOutStep(index), TARGET_TIMEOUT);
        return () => clearTimeout(timer);
    }, [isRunning, index]);

    if (!isRunning || !step) return null;

    if (step.target && !rect && timedOutStep !== index) {
        return (
            <View style={styles.root}>
                <View style={[styles.dim, styles.fill]} />
            </View>
        );
    }

    const firstName = user?.name?.split(" ")[0] ?? "";
    const title = step.title.replace(/,? ?\{prenom\}/, (match) =>
        firstName ? match.replace("{prenom}", firstName) : ""
    );

    const isLast = index === total - 1;
    const bubbleWidth = Math.min(screenWidth - MARGIN * 2, BUBBLE_MAX_WIDTH);
    const top = insets.top + 8;
    const bottom = screenHeight - Math.max(insets.bottom, 8) - 8;

    const bubble = (position: { top: number; left: number }) => (
        <View
            style={[styles.bubble, position, { width: bubbleWidth }]}
            onLayout={(event) => setBubbleHeight(event.nativeEvent.layout.height)}
        >
            <View style={styles.bubbleTop}>
                <Text style={styles.eyebrow}>{step.screen}</Text>
                {!isLast && (
                    <Pressable onPress={stop} hitSlop={12} accessibilityRole="button">
                        <Text style={styles.link}>Passer</Text>
                    </Pressable>
                )}
            </View>

            <Text style={styles.title}>{title}</Text>
            <Text style={styles.body}>{step.body}</Text>

            <View style={styles.progress}>
                <View
                    style={[styles.progressFill, { width: `${((index + 1) / total) * 100}%` }]}
                />
            </View>

            <View style={styles.actions}>
                {index > 0 ? (
                    <Pressable onPress={previous} hitSlop={12} accessibilityRole="button">
                        <Text style={styles.link}>Retour</Text>
                    </Pressable>
                ) : (
                    <View />
                )}

                <Pressable
                    onPress={isLast ? stop : next}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                >
                    <Text style={styles.ctaText}>{step.cta ?? "SUIVANT"}</Text>
                </Pressable>
            </View>
        </View>
    );

    if (!rect) {
        const height = Math.min(MAXIME_WELCOME_HEIGHT, bottom - top - bubbleHeight);
        const width = (height / MAXIME_BOX.height) * MAXIME_BOX.width;
        const start = Math.max((screenHeight - height - bubbleHeight) / 2, top);

        return (
            <View style={styles.root}>
                <View style={[styles.dim, styles.fill]} />
                <View style={[styles.maxime, { top: start, left: (screenWidth - width) / 2 }]}>
                    <Maxime height={height} angle={-55} waving />
                </View>
                {bubble({ top: start + height, left: (screenWidth - bubbleWidth) / 2 })}
            </View>
        );
    }

    const holeX = Math.max(rect.x - HOLE_PADDING, 0);
    const holeY = Math.max(rect.y - HOLE_PADDING, 0);
    const holeWidth = Math.min(rect.width + HOLE_PADDING * 2, screenWidth - holeX);

    // Une cible haute garde sa taille tant que la bulle et Maxime tiennent dessous.
    const freeHeight = bottom - holeY - bubbleHeight - MAXIME_MIN_HEIGHT - ARROW_ROOM;
    const holeHeight = Math.min(
        rect.height + HOLE_PADDING * 2,
        Math.max(freeHeight, screenHeight * 0.34)
    );

    const hole = {
        x: holeX,
        y: holeY,
        width: holeWidth,
        height: holeHeight,
        radius: Math.min(rect.radius + HOLE_PADDING, holeWidth / 2, holeHeight / 2),
    };
    const holeBottom = hole.y + hole.height;
    const targetX = hole.x + hole.width / 2;

    // Maxime se tient toujours entre la cible et la bulle.
    const targetAbove = hole.y + hole.height / 2 < screenHeight / 2;
    const room = targetAbove ? bottom - holeBottom : hole.y - top;
    const height = clamp(room - bubbleHeight - ARROW_ROOM, MAXIME_MIN_HEIGHT, MAXIME_HEIGHT);
    const scale = height / MAXIME_BOX.height;
    const width = MAXIME_BOX.width * scale;
    const stage = height + ARROW_ROOM;

    const bubbleLeft = clamp(
        targetX - bubbleWidth / 2,
        MARGIN,
        screenWidth - bubbleWidth - MARGIN
    );
    const bubbleTop = targetAbove
        ? Math.min(holeBottom + stage, bottom - bubbleHeight)
        : Math.max(hole.y - stage - bubbleHeight, top);

    const flipped = targetX < bubbleLeft + bubbleWidth / 2 - 1;
    const maximeLeft = clamp(
        flipped ? targetX + 150 - width : targetX - 150,
        bubbleLeft,
        bubbleLeft + bubbleWidth - width
    );
    const maximeTop = targetAbove ? bubbleTop - height + 4 : hole.y - height - 8;

    const mirror = flipped ? -1 : 1;
    const shoulder = {
        x: maximeLeft + (flipped ? MAXIME_BOX.width - SHOULDER.x : SHOULDER.x) * scale,
        y: maximeTop + SHOULDER.y * scale,
    };
    const tip = { x: targetX, y: targetAbove ? holeBottom + 8 : hole.y - 8 };
    const aim = Math.atan2(tip.y - shoulder.y, Math.max((tip.x - shoulder.x) * mirror, 1));
    const armAngle = clamp(aim, -1.1, 0.9);
    const reach = ARM_REACH * scale + 8;
    const hand = {
        x: shoulder.x + Math.cos(armAngle) * reach * mirror,
        y: shoulder.y + Math.sin(armAngle) * reach,
    };

    return (
        <View style={styles.root} pointerEvents="box-none">
            <Svg style={styles.fill} width={screenWidth} height={screenHeight} pointerEvents="none">
                <Path
                    d={`M0 0 H${screenWidth} V${screenHeight} H0 Z ${roundedRect(hole)}`}
                    fill={DIM}
                    fillRule="evenodd"
                />
            </Svg>

            <Pressable style={styles.fill} accessible={false} />

            <Pressable
                onPress={next}
                accessibilityRole="button"
                accessibilityLabel={title}
                style={[
                    styles.ring,
                    {
                        top: hole.y,
                        left: hole.x,
                        width: hole.width,
                        height: hole.height,
                        borderRadius: hole.radius,
                    },
                ]}
            />

            {bubble({ top: bubbleTop, left: bubbleLeft })}

            <View style={[styles.maxime, { top: maximeTop, left: maximeLeft }]}>
                <Maxime
                    height={height}
                    angle={(armAngle * 180) / Math.PI}
                    flipped={flipped}
                />
            </View>

            <TourArrow from={hand} to={tip} />
        </View>
    );
}

const styles = StyleSheet.create({
    fill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
    root: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999,
    },

    dim: { position: "absolute", backgroundColor: DIM },
    ring: {
        position: "absolute",
        borderWidth: 3,
        borderColor: Colors.snow,
    },
    maxime: { position: "absolute", pointerEvents: "none" },

    bubble: {
        position: "absolute",
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 18,
        gap: 8,
        shadowColor: "#0A1A2B",
        shadowOpacity: 0.3,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 10 },
        elevation: 8,
    },
    bubbleTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    eyebrow: {
        color: Colors.muted,
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 3,
    },
    title: { color: Colors.navyAccent, fontSize: 19, fontWeight: "700" },
    body: { color: Colors.mutedDark, fontSize: 14, lineHeight: 21 },

    progress: {
        height: 4,
        borderRadius: 2,
        marginTop: 4,
        backgroundColor: Colors.borderLight,
        overflow: "hidden",
    },
    progressFill: { height: 4, borderRadius: 2, backgroundColor: Colors.navyAccent },

    actions: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 4,
    },
    link: { color: Colors.muted, fontSize: 14, fontWeight: "600" },
    cta: {
        backgroundColor: Colors.navyAccent,
        borderRadius: 14,
        paddingVertical: 12,
        paddingHorizontal: 24,
    },
    ctaText: {
        color: Colors.snow,
        fontSize: 13,
        fontWeight: "700",
        letterSpacing: 2,
    },
    pressed: { opacity: 0.8 },
});
