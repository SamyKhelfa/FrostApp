import { useEffect } from "react";
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import { useTour } from "@/core/tour/TourContext";

// Depose une photo de Maxime ici et remplace null par le require.
const MAXIME: number | null = null;

const HOLE_PADDING = 8;
const BUBBLE_GAP = 14;
const BUBBLE_HEIGHT = 230;

export function TourOverlay() {
    const { isRunning, step, index, total, rect, next, stop } = useTour();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();

    const route = step?.route;

    useEffect(() => {
        if (!route) return;

        router.replace(route as never);
    }, [route, router]);

    if (!isRunning || !step) return null;

    const maxHoleHeight = screenHeight * 0.34;

    const hole = rect
        ? {
              x: Math.max(rect.x - HOLE_PADDING, 0),
              y: Math.max(rect.y - HOLE_PADDING, 0),
              width: rect.width + HOLE_PADDING * 2,
              height: Math.min(rect.height + HOLE_PADDING * 2, maxHoleHeight),
          }
        : null;

    const below = hole ? hole.y + hole.height / 2 < screenHeight / 2 : true;

    const bubbleTop = hole
        ? below
            ? hole.y + hole.height + BUBBLE_GAP
            : Math.max(hole.y - BUBBLE_GAP - BUBBLE_HEIGHT, insets.top + 8)
        : screenHeight / 2 - BUBBLE_HEIGHT / 2;

    const isLast = index === total - 1;

    return (
        <View style={styles.root} pointerEvents="box-none">
            {hole ? (
                <>
                    <View
                        style={[styles.dim, { top: 0, left: 0, right: 0, height: hole.y }]}
                    />
                    <View
                        style={[
                            styles.dim,
                            {
                                top: hole.y + hole.height,
                                left: 0,
                                right: 0,
                                height: Math.max(screenHeight - hole.y - hole.height, 0),
                            },
                        ]}
                    />
                    <View
                        style={[
                            styles.dim,
                            { top: hole.y, left: 0, width: hole.x, height: hole.height },
                        ]}
                    />
                    <View
                        style={[
                            styles.dim,
                            {
                                top: hole.y,
                                left: hole.x + hole.width,
                                width: Math.max(screenWidth - hole.x - hole.width, 0),
                                height: hole.height,
                            },
                        ]}
                    />
                    <View
                        pointerEvents="none"
                        style={[
                            styles.ring,
                            {
                                top: hole.y,
                                left: hole.x,
                                width: hole.width,
                                height: hole.height,
                            },
                        ]}
                    />
                </>
            ) : (
                <View style={[styles.dim, styles.fill]} />
            )}

            <View style={[styles.bubble, { top: bubbleTop }]}>
                <View style={styles.host}>
                    <View style={styles.avatar}>
                        {MAXIME ? (
                            <Image source={MAXIME} style={styles.avatarImage} />
                        ) : (
                            <Text style={styles.avatarText}>MF</Text>
                        )}
                    </View>

                    <View style={styles.hostText}>
                        <Text style={styles.hostName}>Maxime Frost</Text>
                        <Text style={styles.hostStep}>
                            Étape {index + 1} sur {total}
                        </Text>
                    </View>
                </View>

                <Text style={styles.title}>{step.title}</Text>
                <Text style={styles.body}>{step.body}</Text>

                <View style={styles.actions}>
                    <Pressable onPress={stop} hitSlop={10}>
                        <Text style={styles.skip}>Passer</Text>
                    </Pressable>

                    <Pressable
                        onPress={isLast ? stop : next}
                        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                    >
                        <Text style={styles.ctaText}>
                            {isLast ? "TERMINER" : "SUIVANT"}
                        </Text>
                    </Pressable>
                </View>
            </View>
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

    dim: { position: "absolute", backgroundColor: "rgba(10, 26, 43, 0.78)" },
    ring: {
        position: "absolute",
        borderRadius: 18,
        borderWidth: 2,
        borderColor: Colors.snow,
    },

    bubble: {
        position: "absolute",
        left: 20,
        right: 20,
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 20,
        gap: 8,
        shadowColor: "#0A1A2B",
        shadowOpacity: 0.3,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 10 },
        elevation: 8,
    },

    host: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 },
    avatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: Colors.ice,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },
    avatarImage: { width: "100%", height: "100%" },
    avatarText: { color: Colors.navyAccent, fontSize: 14, fontWeight: "700" },
    hostText: { flex: 1 },
    hostName: { color: Colors.navyAccent, fontSize: 14, fontWeight: "700" },
    hostStep: { color: Colors.mutedSoft, fontSize: 12, marginTop: 1 },

    title: {
        color: Colors.navyAccent,
        fontSize: 20,
        fontWeight: "300",
        fontStyle: "italic",
    },
    body: { color: Colors.mutedDark, fontSize: 14, lineHeight: 21 },

    actions: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 10,
    },
    skip: { color: Colors.muted, fontSize: 14, fontWeight: "600" },
    cta: {
        backgroundColor: Colors.navyAccent,
        borderRadius: 14,
        paddingVertical: 13,
        paddingHorizontal: 26,
    },
    ctaText: {
        color: Colors.snow,
        fontSize: 13,
        fontWeight: "700",
        letterSpacing: 2,
    },
    pressed: { opacity: 0.8 },
});
