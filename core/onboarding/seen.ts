import * as SecureStore from "expo-secure-store";

const SEEN_KEY = "onboarding-seen";

export async function hasSeenOnboarding(): Promise<boolean> {
    try {
        return (await SecureStore.getItemAsync(SEEN_KEY)) === "1";
    } catch {
        // Lecture impossible : on prefere montrer le tutoriel une fois de trop.
        return false;
    }
}

export async function markOnboardingSeen(): Promise<void> {
    try {
        await SecureStore.setItemAsync(SEEN_KEY, "1");
    } catch {
        // Echec d ecriture : le tutoriel reapparaitra, sans casser l inscription.
    }
}
