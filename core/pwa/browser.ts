// Détection du navigateur, utilisée seulement par la version web.

export type InstallGuide = {
    // "browser" : le navigateur intégré d'une app ne sait pas installer Frost.
    kind: "install" | "browser";
    steps: string[];

    // Endroit du premier bouton à toucher, quand il est connu.
    arrow?: "bottom" | "bottom-right";
};

const EMBEDDED =
    /Instagram|FBAN|FBAV|musical_ly|BytedanceWebview|TikTok|Snapchat|LinkedInApp|Twitter|; wv\)/i;

const ADD = "Choisis «\u00a0Sur l'écran d'accueil\u00a0», puis «\u00a0Ajouter\u00a0»";

export function isInstalled(): boolean {
    const { standalone } = navigator as Navigator & { standalone?: boolean };

    return (
        standalone === true ||
        window.matchMedia("(display-mode: standalone)").matches
    );
}

// Un iPad récent se présente comme un Mac, mais avec un écran tactile.
function isIPad(): boolean {
    return (
        /iPad/.test(navigator.userAgent) ||
        (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    );
}

function isAppleMobile(): boolean {
    return /iPhone|iPod/.test(navigator.userAgent) || isIPad();
}

export function isMobile(): boolean {
    return isAppleMobile() || /Android/.test(navigator.userAgent);
}

export function installGuide(): InstallGuide {
    const agent = navigator.userAgent;
    const apple = isAppleMobile();

    if (EMBEDDED.test(agent) || (apple && !/Safari\//.test(agent))) {
        const browser = apple ? "Safari" : "Chrome";

        return {
            kind: "browser",
            steps: [
                "Ouvre le menu de cette page, souvent «\u00a0•••\u00a0»",
                `Choisis «\u00a0Ouvrir dans le navigateur\u00a0» ou «\u00a0Ouvrir dans ${browser}\u00a0»`,
                "Je t'attends là-bas pour la suite",
            ],
        };
    }

    if (!apple) {
        return {
            kind: "install",
            steps: [
                "Ouvre le menu du navigateur",
                "Choisis «\u00a0Installer\u00a0» ou «\u00a0Ajouter à l'écran d'accueil\u00a0»",
                "Ouvre Frost depuis sa nouvelle icône",
            ],
        };
    }

    // Chrome, Firefox et Edge sur iOS placent Partager à un autre endroit.
    const isSafari = !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo/.test(agent);

    if (!isSafari || isIPad()) {
        return {
            kind: "install",
            steps: [
                "Touche le bouton Partager du navigateur",
                ADD,
                "Ouvre Frost depuis sa nouvelle icône",
            ],
        };
    }

    // Safari fige la version d'iOS, mais pas la sienne.
    const version = Number(/Version\/(\d+)/.exec(agent)?.[1] ?? 0);

    if (version >= 26) {
        return {
            kind: "install",
            arrow: "bottom-right",
            steps: [
                "Touche «\u00a0•••\u00a0» à côté de l'adresse, puis «\u00a0Partager\u00a0»",
                "Touche la flèche «\u00a0⌄\u00a0» à droite, si elle est là",
                ADD,
            ],
        };
    }

    return {
        kind: "install",
        arrow: "bottom",
        steps: [
            "Touche le bouton Partager, en bas de l'écran",
            ADD,
            "Ouvre Frost depuis sa nouvelle icône",
        ],
    };
}
