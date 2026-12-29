import { isInstalled } from "@/core/pwa/browser";

// Fenêtre d'installation de Chrome, gardée de côté par app/+html.tsx.
type InstallPromptEvent = Event & {
    prompt: () => Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallWindow = Window & { frostInstallPrompt?: InstallPromptEvent };

// L'onglet ouvert reste un onglet normal après l'installation.
let justInstalled = false;

export function subscribeInstall(listener: () => void) {
    const onInstalled = () => {
        justInstalled = true;
        listener();
    };

    window.addEventListener("beforeinstallprompt", listener);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
        window.removeEventListener("beforeinstallprompt", listener);
        window.removeEventListener("appinstalled", onInstalled);
    };
}

export function canInstall(): boolean {
    return !justInstalled && !isInstalled();
}

export function hasInstallPrompt(): boolean {
    return !!(window as InstallWindow).frostInstallPrompt;
}

export async function showInstallPrompt(): Promise<boolean> {
    const holder = window as InstallWindow;
    const event = holder.frostInstallPrompt;
    if (!event) return false;

    // Chrome n'accepte qu'un seul appel par événement.
    holder.frostInstallPrompt = undefined;
    const { outcome } = await event.prompt();

    return outcome === "accepted";
}
