import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

import { Colors } from "@/constants/colors";

// Chrome propose l'installation une seule fois, parfois avant React.
const KEEP_INSTALL_PROMPT = `
window.addEventListener("beforeinstallprompt", function (event) {
  event.preventDefault();
  window.frostInstallPrompt = event;
});
`;

// Safari sur iPhone agrandit la page quand un champ fait moins de 16 px,
// et elle reste agrandie une fois le clavier fermé.
const PAGE_STYLE = `
body { background-color: ${Colors.appBg}; }
@media (pointer: coarse) {
  input, textarea, select { font-size: 16px !important; }
}
`;

// Page HTML de la version web. iOS et Android ne l'utilisent pas.
export default function Root({ children }: PropsWithChildren) {
    return (
        <html lang="fr">
            <head>
                <meta charSet="utf-8" />
                <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
                />

                <meta
                    name="description"
                    content="Ton entraînement au froid, jour après jour."
                />
                <meta name="theme-color" content={Colors.appBg} />

                <link rel="manifest" href="/manifest.webmanifest" />
                <link rel="apple-touch-icon" href="/icons/icon-180.png" />
                <meta name="mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-title" content="Frost" />
                <meta
                    name="apple-mobile-web-app-status-bar-style"
                    content="default"
                />

                <ScrollViewStyleReset />
                <style>{PAGE_STYLE}</style>
                <script
                    dangerouslySetInnerHTML={{ __html: KEEP_INSTALL_PROMPT }}
                />
            </head>
            <body>{children}</body>
        </html>
    );
}
