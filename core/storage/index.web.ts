// Metro choisit ce fichier sur le web. expo-secure-store s appuie sur le
// trousseau iOS et le keystore Android, qui n ont pas d equivalent navigateur.
//
// localStorage est lisible par tout script de la page : un jeton y est moins
// protege que dans le trousseau. C est le compromis habituel sur le web, et
// c est la raison pour laquelle le jeton expire au bout d un jour.

function available(): boolean {
    try {
        return typeof window !== "undefined" && !!window.localStorage;
    } catch {
        return false;
    }
}

export function getItem(key: string): Promise<string | null> {
    if (!available()) return Promise.resolve(null);

    try {
        return Promise.resolve(window.localStorage.getItem(key));
    } catch {
        return Promise.resolve(null);
    }
}

export function setItem(key: string, value: string): Promise<void> {
    if (!available()) return Promise.resolve();

    try {
        window.localStorage.setItem(key, value);
    } catch {
        // Navigation privee ou quota plein : la session vivra en memoire.
    }

    return Promise.resolve();
}

export function deleteItem(key: string): Promise<void> {
    if (!available()) return Promise.resolve();

    try {
        window.localStorage.removeItem(key);
    } catch {
        // Rien a faire : la cle est deja inaccessible.
    }

    return Promise.resolve();
}
