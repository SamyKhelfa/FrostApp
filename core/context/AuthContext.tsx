import * as storage from "@/core/storage";
import { useRouter } from "expo-router";
import { Alert } from "@/core/alert";
import {
    createContext,
    ReactNode,
    useCallback,
    useContext, useEffect,
    useMemo,
    useState,
} from "react";
import {useLoginMutation, useRegisterMutation, useMeQuery} from "@/core/api";
import { useDispatch } from "react-redux";
import { emptySplitApi, onSessionExpired } from "@/infra/http";
import type {IUser} from "@/core/interfaces";

const TOKEN_KEY = "auth-token";


type AuthContextValue = {
  user: IUser | null;
  isAuthenticated: boolean;
  isLogging: boolean;
  isInitializing: boolean
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const [loginMutation, {isLoading: isLoggingIn}] = useLoginMutation();
  const [registerMutation, {isLoading: isRegistering}] = useRegisterMutation();

  const {data: meData, isLoading: isMeLoading} = useMeQuery(undefined, {skip: !token});

    useEffect(() => {
        storage.getItem(TOKEN_KEY).then((storedToken) => {
            if (storedToken) {
                setToken(storedToken);
            }
            setIsInitializing(false);
        });
    }, []);

    useEffect(() => {
        if (meData) {
            setUser(meData);
        }
    }, [meData]);

    const router = useRouter();
    const dispatch = useDispatch();

    // Le compte suivant ne doit rien voir des données du précédent.
    const clearSession = useCallback(() => {
        setToken(null);
        setUser(null);
        dispatch(emptySplitApi.util.resetApiState());
    }, [dispatch]);

    // Le token a été purgé par baseApi (expiré, ou compte désactivé côté admin) :
    // on vide le state pour que AuthGate renvoie vers /login.
    useEffect(() => {
        return onSessionExpired((reason) => {
            clearSession();
            router.replace("/login");

            if (reason === "disabled") {
                Alert.alert(
                    "Compte désactivé",
                    "Ton compte a été désactivé. Contacte le support pour en savoir plus."
                );
            }
        });
    }, [router, clearSession]);

    const login = useCallback(
        async (email: string, password: string) => {
            const { authToken, user: userResponse } = await loginMutation({
                email,
                password,
            }).unwrap();

            await storage.setItem(TOKEN_KEY, authToken);
            setToken(authToken);
            setUser(userResponse);
            router.replace("/(tabs)");
        },
        [router, loginMutation]
    );

    const register = useCallback(
        async (name: string, email: string, password: string) => {
            const { authToken, user: userResponse } = await registerMutation({
                name,
                email,
                password,
            }).unwrap();

            await storage.setItem(TOKEN_KEY, authToken);
            setToken(authToken);
            setUser(userResponse);

            // Un nouveau compte passe par la presentation avant les onglets.
            router.replace("/onboarding");
        },
        [router, registerMutation]
    );


    const logout = useCallback(async () => {
        await storage.deleteItem(TOKEN_KEY);
        clearSession();
        router.replace("/login");
    }, [router, clearSession]);

    // meData arrive un rendu avant user : la session n'est pas encore restaurée.
    const isRestoring = !!token && !!meData && !user;

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            isAuthenticated: !!user,
            isLogging:
                isLoggingIn || isRegistering || isMeLoading || isRestoring,
            isInitializing,
            login,
            register,
            logout,
        }),
        [
            user,
            isLoggingIn,
            isRegistering,
            isMeLoading,
            isRestoring,
            isInitializing,
            login,
            register,
            logout,
        ]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
