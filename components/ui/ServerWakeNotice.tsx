import { useSyncExternalStore } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Maxime } from "@/components/tour/Maxime";
import { Colors } from "@/constants/colors";
import { isServerWaking, subscribeServerWake } from "@/infra/http";

const never = () => false;

export function ServerWakeNotice() {
    const insets = useSafeAreaInsets();
    const waking = useSyncExternalStore(subscribeServerWake, isServerWaking, never);

    if (!waking) return null;

    return (
        <View style={[styles.place, { top: insets.top + 12 }]}>
            <View style={styles.card} role="status" aria-live="polite">
                <Maxime height={84} angle={-55} waving />

                <View style={styles.texts}>
                    <Text style={styles.title}>Je casse la glace !</Text>
                    <Text style={styles.body}>
                        Frost se réveille. Ça peut prendre une minute, reste avec moi.
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    place: {
        position: "absolute",
        left: 16,
        right: 16,
        alignItems: "center",
        pointerEvents: "none",
    },
    card: {
        width: "100%",
        maxWidth: 420,
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        shadowColor: Colors.navyDeep,
        shadowOpacity: 0.22,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 8,
    },
    texts: { flex: 1, gap: 4 },
    title: { color: Colors.navyAccent, fontSize: 17, fontWeight: "700" },
    body: { color: Colors.mutedDark, fontSize: 14, lineHeight: 20 },
});
