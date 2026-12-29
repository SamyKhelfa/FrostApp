import { useSyncExternalStore } from "react";
import { StyleSheet, Text } from "react-native";

import { ProfileRow } from "@/components/profile/ProfileRow";
import { Alert } from "@/core/alert";

type InstallPromptEvent = Event & { prompt: () => Promise<unknown> };

type InstallWindow = Window & { frostInstallPrompt?: InstallPromptEvent };

function isInstalled(): boolean {
    const { standalone } = navigator as Navigator & { standalone?: boolean };

    return (
        standalone === true ||
        window.matchMedia("(display-mode: standalone)").matches
    );
}

// Un iPad récent se présente comme un Mac, mais avec un écran tactile.
function isAppleMobile(): boolean {
    return (
        /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    );
}

function instructions(): string {
    if (isAppleMobile()) {
        return "Touche le bouton Partager du navigateur, puis «\u00a0Sur l'écran d'accueil\u00a0».";
    }

    return "Ouvre le menu du navigateur, puis choisis «\u00a0Ajouter à l'écran d'accueil\u00a0» ou «\u00a0Installer\u00a0».";
}

// L'onglet ouvert reste un onglet normal après l'installation.
let justInstalled = false;

function subscribe(listener: () => void) {
    const onInstalled = () => {
        justInstalled = true;
        listener();
    };

    window.addEventListener("appinstalled", onInstalled);
    return () => window.removeEventListener("appinstalled", onInstalled);
}

export function InstallRow() {
    // Le rendu statique ne connaît pas le navigateur, d'où le false final.
    const visible = useSyncExternalStore(
        subscribe,
        () => !justInstalled && !isInstalled(),
        () => false,
    );

    if (!visible) return null;

    const install = async () => {
        const holder = window as InstallWindow;
        const prompt = holder.frostInstallPrompt;

        if (!prompt) {
            Alert.alert("Installer Frost", instructions());
            return;
        }

        // Chrome n'accepte qu'un seul appel par événement.
        holder.frostInstallPrompt = undefined;
        await prompt.prompt();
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
