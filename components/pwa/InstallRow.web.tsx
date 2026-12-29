import { useSyncExternalStore } from "react";
import { StyleSheet, Text } from "react-native";

import { ProfileRow } from "@/components/profile/ProfileRow";
import { Alert } from "@/core/alert";
import { installGuide, isMobile } from "@/core/pwa/browser";
import {
    canInstall,
    hasInstallPrompt,
    showInstallPrompt,
    subscribeInstall,
} from "@/core/pwa/prompt";

const isOffered = () => isMobile() && canInstall();

export function InstallRow() {
    // Le rendu statique ne connaît pas le navigateur, d'où le false final.
    const visible = useSyncExternalStore(subscribeInstall, isOffered, () => false);

    if (!visible) return null;

    const install = () => {
        if (hasInstallPrompt()) {
            showInstallPrompt();
            return;
        }

        const steps = installGuide().steps.map(
            (step, index) => `${index + 1}. ${step}`,
        );

        Alert.alert("Installer Frost", steps.join("\n"));
    };

    return (
        <ProfileRow
            icon={<Text style={styles.icon}>📲</Text>}
            label="Ajouter à l'écran d'accueil"
            onPress={install}
        />
    );
}

const styles = StyleSheet.create({
    icon: {
        fontSize: 20,
    },
});
