// Metro choisit ce fichier sur le web, où Alert.alert de react-native-web
// est une fonction vide.

import { useSyncExternalStore } from "react";
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
    type AlertButton,
} from "react-native";

import { Colors } from "@/constants/colors";

type PendingAlert = {
    id: number;
    title: string;
    message?: string;
    buttons: AlertButton[];
};

const DEFAULT_BUTTONS: AlertButton[] = [{ text: "OK" }];
const NO_ALERT: PendingAlert[] = [];

let queue: PendingAlert[] = NO_ALERT;
let nextId = 0;

const listeners = new Set<() => void>();

function setQueue(next: PendingAlert[]) {
    queue = next;
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export const Alert = {
    alert(title: string, message?: string, buttons?: AlertButton[]) {
        const pending: PendingAlert = {
            id: nextId++,
            title,
            message,
            buttons: buttons?.length ? buttons : DEFAULT_BUTTONS,
        };

        setQueue([...queue, pending]);
    },
};

export function AlertHost() {
    const alerts = useSyncExternalStore(
        subscribe,
        () => queue,
        () => NO_ALERT,
    );

    const current = alerts[0];
    if (!current) return null;

    // Le navigateur n'ouvre le sélecteur de fichiers que pendant un clic :
    // onPress est donc appelé tout de suite.
    const choose = (button?: AlertButton) => {
        setQueue(queue.filter((alert) => alert.id !== current.id));
        button?.onPress?.();
    };

    const dismiss = () => {
        const { buttons } = current;
        const cancel = buttons.find((button) => button.style === "cancel");

        if (cancel || buttons.length === 1) choose(cancel ?? buttons[0]);
    };

    const sideBySide = current.buttons.length === 2;

    return (
        <Modal
            key={current.id}
            visible
            transparent
            animationType="fade"
            onRequestClose={dismiss}
        >
            <View style={styles.screen}>
                <Pressable
                    style={styles.backdrop}
                    onPress={dismiss}
                    tabIndex={-1}
                    aria-hidden
                />

                <View
                    style={styles.card}
                    role="alertdialog"
                    aria-label={current.title}
                >
                    <Text style={styles.title}>{current.title}</Text>

                    {!!current.message && (
                        <Text style={styles.message}>{current.message}</Text>
                    )}

                    <View style={[styles.buttons, sideBySide && styles.row]}>
                        {current.buttons.map((button, index) => {
                            const isCancel = button.style === "cancel";

                            return (
                                <Pressable
                                    key={index}
                                    role="button"
                                    onPress={() => choose(button)}
                                    style={({ pressed }) => [
                                        styles.button,
                                        sideBySide && styles.half,
                                        isCancel && styles.cancel,
                                        button.style === "destructive" &&
                                            styles.destructive,
                                        pressed && styles.pressed,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.buttonText,
                                            isCancel && styles.cancelText,
                                        ]}
                                    >
                                        {button.text ?? "OK"}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
    },
    backdrop: {
        ...StyleSheet.absoluteFill,
        backgroundColor: "rgba(21, 49, 77, 0.55)",
    },
    card: {
        width: "100%",
        maxWidth: 360,
        padding: 22,
        borderRadius: 20,
        backgroundColor: Colors.surface,
    },
    title: {
        fontSize: 18,
        fontWeight: "700",
        textAlign: "center",
        color: Colors.navyAccent,
    },
    message: {
        marginTop: 8,
        fontSize: 15,
        lineHeight: 21,
        textAlign: "center",
        color: Colors.mutedDark,
    },
    buttons: {
        marginTop: 20,
        gap: 10,
    },
    row: {
        flexDirection: "row",
    },
    button: {
        minHeight: 46,
        paddingHorizontal: 16,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 14,
        backgroundColor: Colors.navyAccent,
    },
    half: {
        flex: 1,
    },
    cancel: {
        backgroundColor: Colors.appBg,
    },
    destructive: {
        backgroundColor: Colors.danger,
    },
    pressed: {
        opacity: 0.8,
    },
    buttonText: {
        fontSize: 15,
        fontWeight: "700",
        color: Colors.snow,
    },
    cancelText: {
        color: Colors.navyAccent,
    },
});
