import { ActivityIndicator, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

import { Colors } from "@/constants/colors";
import { embedHtml, type VideoEmbed } from "@/core/utils/video";

export function VideoPlayer({ embed }: { embed: VideoEmbed }) {
    return (
        <WebView
            source={{ html: embedHtml(embed), baseUrl: embed.origin }}
            style={styles.player}
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            startInLoadingState
            renderLoading={() => (
                <View style={styles.loading}>
                    <ActivityIndicator color={Colors.snow} />
                </View>
            )}
        />
    );
}

const styles = StyleSheet.create({
    player: { flex: 1, backgroundColor: Colors.navyDeep },
    loading: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.navyDeep,
    },
});
