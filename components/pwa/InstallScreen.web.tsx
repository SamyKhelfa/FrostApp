import { useState, useSyncExternalStore } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSegments } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ARM_REACH, Maxime, MAXIME_BOX, SHOULDER } from "@/components/tour/Maxime";
import { TourArrow } from "@/components/tour/TourArrow";
import { Colors } from "@/constants/colors";
import { Alert } from "@/core/alert";
import { useAuth } from "@/core/context/AuthContext";
import { installGuide, isMobile } from "@/core/pwa/browser";
import {
    canInstall,
    hasInstallPrompt,
    showInstallPrompt,
    subscribeInstall,
} from "@/core/pwa/prompt";

const SKIPPED_KEY = "install-skipped";

const MAXIME_HEIGHT = 200;
const STAGE_MIN_HEIGHT = 130;
const ARROW_ROOM = 22;
const POINT_ANGLE = 40;

function wasSkipped(): boolean {
    try {
        return window.localStorage.getItem(SKIPPED_KEY) === "1";
    } catch {
        return false;
    }
}

function rememberSkip() {
    try {
        window.localStorage.setItem(SKIPPED_KEY, "1");
    } catch {
        // Stockage bloqué : l'écran reviendra à la prochaine visite.
    }
}

const isOffered = () => isMobile() && canInstall() && !wasSkipped();
const never = () => false;

export function InstallScreen() {
    const { isAuthenticated, isInitializing, isLogging } = useAuth();
    const [first] = useSegments();
    const [closed, setClosed] = useState(false);

    // Le rendu statique ne connaît pas le navigateur, d'où le never final.
    const offered = useSyncExternalStore(subscribeInstall, isOffered, never);

    // Les liens reçus par e-mail s'ouvrent sur d'autres pages, jamais bloquées ici.
    const atTheDoor = first === "login" || first === "register";
    const busy = isInitializing || isLogging;

    if (!offered || closed || !atTheDoor || busy || isAuthenticated) return null;

    const skip = () => {
        rememberSkip();
        setClosed(true);
    };

    return <InstallContent onSkip={skip} />;
}

function InstallContent({ onSkip }: { onSkip: () => void }) {
    const insets = useSafeAreaInsets();
    const [stage, setStage] = useState({ width: 0, height: 0 });
    const canPrompt = useSyncExternalStore(subscribeInstall, hasInstallPrompt, never);

    const guide = installGuide();
    const mustLeave = guide.kind === "browser";

    const install = async () => {
        if (await showInstallPrompt()) {
            Alert.alert("C'est parti !", "Frost arrive sur ton écran d'accueil. Ouvre-le depuis son icône.");
        }
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.origin);
            Alert.alert("Lien copié", "Colle-le dans ton navigateur.");
        } catch {
            Alert.alert("Copie ce lien", window.location.origin);
        }
    };

    const arrow = canPrompt ? undefined : guide.arrow;
    const height = Math.min(MAXIME_HEIGHT, stage.height - (arrow ? ARROW_ROOM : 0));
    const scale = height / MAXIME_BOX.height;
    const width = MAXIME_BOX.width * scale;
    const left = arrow === "bottom" ? stage.width / 2 - width : (stage.width - width) / 2;

    const angle = (POINT_ANGLE * Math.PI) / 180;
    const reach = ARM_REACH * scale + 8;
    const hand = {
        x: left + SHOULDER.x * scale + Math.cos(angle) * reach,
        y: SHOULDER.y * scale + Math.sin(angle) * reach,
    };
    const tip = {
        x: arrow === "bottom-right" ? stage.width - 34 : hand.x + 20,
        y: stage.height - 10,
    };

    return (
        <View style={[styles.screen, { paddingTop: insets.top + 24 }]}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.eyebrow}>
                    {mustLeave ? "AVANT DE COMMENCER" : "INSTALLE FROST"}
                </Text>
                <Text style={styles.title}>
                    {mustLeave
                        ? "Ouvre-moi dans ton navigateur"
                        : "Emmène-moi sur ton écran d'accueil"}
                </Text>
                <Text style={styles.body}>
                    {mustLeave
                        ? "D'ici, je ne peux pas m'installer sur ton téléphone."
                        : "En plein écran, à un doigt de ta douche froide. Sans passer par un store."}
                </Text>

                {canPrompt ? (
                    <Pressable
                        role="button"
                        onPress={install}
                        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                    >
                        <Text style={styles.ctaText}>INSTALLER FROST</Text>
                    </Pressable>
                ) : (
                    <View style={styles.card}>
                        {guide.steps.map((step, index) => (
                            <View key={step} style={styles.step}>
                                <View style={styles.number}>
                                    <Text style={styles.numberText}>{index + 1}</Text>
                                </View>
                                <Text style={styles.stepText}>{step}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {mustLeave && (
                    <Pressable
                        role="button"
                        onPress={copyLink}
                        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
                    >
                        <Text style={styles.ctaText}>COPIER LE LIEN</Text>
                    </Pressable>
                )}

                <Pressable role="button" onPress={onSkip} style={styles.skip}>
                    <Text style={styles.skipText}>Continuer sans installer</Text>
                </Pressable>

                <View
                    style={styles.stage}
                    onLayout={(event) => {
                        const { width, height } = event.nativeEvent.layout;
                        setStage({ width, height });
                    }}
                >
                    {stage.height > 0 && (
                        <>
                            <View style={[styles.maxime, { left }]}>
                                <Maxime
                                    height={height}
                                    angle={arrow ? POINT_ANGLE : -55}
                                    waving={!arrow}
                                />
                            </View>
                            {arrow && <TourArrow from={hand} to={tip} />}
                        </>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 997,
        backgroundColor: Colors.navy,
    },
    content: {
        flexGrow: 1,
        width: "100%",
        maxWidth: 460,
        alignSelf: "center",
        paddingHorizontal: 24,
    },

    eyebrow: {
        color: Colors.ice,
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 4,
        textAlign: "center",
    },
    title: {
        marginTop: 8,
        color: Colors.snow,
        fontSize: 26,
        fontWeight: "300",
        fontStyle: "italic",
        textAlign: "center",
    },
    body: {
        marginTop: 8,
        color: Colors.ice,
        fontSize: 15,
        lineHeight: 22,
        textAlign: "center",
    },

    card: {
        marginTop: 20,
        padding: 18,
        gap: 14,
        borderRadius: 20,
        backgroundColor: Colors.surface,
    },
    step: { flexDirection: "row", alignItems: "center", gap: 12 },
    number: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.navyAccent,
    },
    numberText: { color: Colors.snow, fontSize: 13, fontWeight: "700" },
    stepText: {
        flex: 1,
        color: Colors.navyAccent,
        fontSize: 15,
        lineHeight: 21,
        fontWeight: "600",
    },

    cta: {
        marginTop: 20,
        paddingVertical: 17,
        borderRadius: 16,
        alignItems: "center",
        backgroundColor: Colors.snow,
    },
    ctaText: {
        color: Colors.navyAccent,
        fontSize: 14,
        fontWeight: "700",
        letterSpacing: 2,
    },
    pressed: { opacity: 0.8 },

    skip: { alignSelf: "center", marginTop: 6, padding: 12 },
    skipText: {
        color: Colors.ice,
        fontSize: 14,
        fontWeight: "600",
        textDecorationLine: "underline",
    },

    stage: { flex: 1, minHeight: STAGE_MIN_HEIGHT },
    maxime: { position: "absolute", top: 0 },
});
