import * as storage from "@/core/storage";
import Constants from "expo-constants";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Platform } from "react-native";

import { whileWaking } from "./serverWake";

const API_PORT = 3000;

function resolveDevUrl(): string {
    // Un téléphone ouvre la page avec l'adresse du Mac : le backend est au même endroit.
    if (Platform.OS === "web" && typeof window !== "undefined") {
        return `http://${window.location.hostname}:${API_PORT}`;
    }

    const hostUri =
        Constants.expoConfig?.hostUri ??
        (Constants.expoGoConfig as { debuggerHost?: string } | undefined)
            ?.debuggerHost;

    const host = hostUri?.split(":")[0];

    return host ? `http://${host}:${API_PORT}` : `http://localhost:${API_PORT}`;
}

function resolveApiUrl(): string {
    const configured =
        process.env.EXPO_PUBLIC_API_URL ??
        (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl;

    if (configured) return configured.replace(/\/$/, "");

    if (__DEV__) return resolveDevUrl();

    throw new Error(
        "EXPO_PUBLIC_API_URL doit etre defini pour une build de production.",
    );
}

const apiUrl = resolveApiUrl();

/** Réveille le serveur dès l'ouverture, avant la première vraie requête. */
export function wakeServer() {
    whileWaking(
        () => fetch(`${apiUrl}/health`).then(() => true, () => false),
        { hasAnswered: (answered) => answered, canRetry: true },
    );
}

const ACCOUNT_DISABLED = "ACCOUNT_DISABLED";

type SessionExpiredReason = "unauthorized" | "disabled";
type SessionExpiredListener = (reason: SessionExpiredReason) => void;

const sessionExpiredListeners = new Set<SessionExpiredListener>();

export function onSessionExpired(listener: SessionExpiredListener) {
    sessionExpiredListeners.add(listener);
    return () => {
        sessionExpiredListeners.delete(listener);
    };
}

const baseQueryWithReauth =
    (baseQueryOptions: Parameters<typeof fetchBaseQuery>[0]) =>
        async (
            args: Parameters<ReturnType<typeof fetchBaseQuery>>[0],
            api: Parameters<ReturnType<typeof fetchBaseQuery>>[1],
            extraOptions: Parameters<ReturnType<typeof fetchBaseQuery>>[2],
        ) => {
            const method = typeof args === "string" ? "GET" : args.method ?? "GET";

            const result = await whileWaking(
                () => fetchBaseQuery(baseQueryOptions)(args, api, extraOptions),
                {
                    hasAnswered: ({ error }) => error?.status !== "FETCH_ERROR",

                    // Rejouer une écriture pourrait l'enregistrer deux fois.
                    canRetry: method === "GET" && !api.signal.aborted,
                },
            );

            const isAuthLogin =
                typeof args === "object" &&
                args !== null &&
                "url" in args &&
                (args as { url: string }).url.includes("/auth/login");

            const accountDisabled =
                result?.error?.status === 403 &&
                (result.error.data as { code?: string } | undefined)?.code ===
                    ACCOUNT_DISABLED;

            if (
                !isAuthLogin &&
                (result?.error?.status === 401 || accountDisabled)
            ) {
                // Sans jeton, personne n'était connecté : aucune session n'expire.
                if (!(await storage.getItem("auth-token"))) return result;

                await storage.deleteItem("auth-token");
                await storage.deleteItem("user");

                const reason: SessionExpiredReason = accountDisabled
                    ? "disabled"
                    : "unauthorized";

                sessionExpiredListeners.forEach((listener) => listener(reason));
            }

            return result;
        };

export const emptySplitApi = createApi({
    reducerPath: "api",
    tagTypes: [
        "Me",
        "Progress",
        "Conversations",
        "Messages",
        "Communities",
        "Requests",
        "Details",
        "Notifications",
        "ColdShowers",
    ],
    baseQuery: baseQueryWithReauth({
        baseUrl: apiUrl,
        prepareHeaders: async (headers: Headers) => {
            try {
                const authToken = await storage.getItem("auth-token");

                if (authToken) {
                    headers.set("Authorization", `Bearer ${authToken}`);
                }

                return headers;
            } catch (err) {
                console.log(err);
                return headers;
            }
        },
    }),
    endpoints: () => ({}),
});