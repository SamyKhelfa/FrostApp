import { Pressable, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import { useAuth } from "@/core/context/AuthContext";
import { useTour } from "@/core/tour/TourContext";

// Bouton de test, visible seulement en developpement.
// A supprimer avec sa ligne dans app/_layout.tsx quand la visite est validee.

export function TourDebugButton() {
    const { isAuthenticated } = useAuth();
    const { isRunning, start } = useTour();
    const insets = useSafeAreaInsets();

    if (!__DEV__ || !isAuthenticated || isRunning) return null;

    return (
        <Pressable
            onPress={start}
            style={({ pressed }) => [
                styles.button,
                { bottom: Math.max(insets.bottom, 14) + 90 },
                pressed && styles.pressed,
            ]}
        >
            <Text style={styles.label}>🧭 Visite</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        position: "absolute",
        right: 12,
        zIndex: 998,
        backgroundColor: Colors.navyAccent,
        borderRadius: 999,
        paddingVertical: 7,
        paddingHorizontal: 13,
        shadowColor: "#0A1A2B",
        shadowOpacity: 0.25,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        elevation: 6,
    },
    label: { color: Colors.snow, fontSize: 12, fontWeight: "700" },
    pressed: { opacity: 0.8 },
});
