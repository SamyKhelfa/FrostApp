import type { VideoEmbed } from "@/core/utils/video";

// Metro choisit ce fichier sur le web. react-native-webview n a pas
// d implementation navigateur : l iframe que WebView encapsulait sur mobile
// est ici posee directement, sans la page HTML intermediaire d embedHtml.
export function VideoPlayer({ embed }: { embed: VideoEmbed }) {
    return (
        <iframe
            src={embed.url}
            title="Lecteur video"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            style={{
                width: "100%",
                height: "100%",
                border: 0,
                display: "block",
            }}
        />
    );
}
