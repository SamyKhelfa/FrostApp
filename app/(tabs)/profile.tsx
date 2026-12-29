import { useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {ProfileRow} from "@/components/profile/ProfileRow";
import {ProfileAvatar} from "@/components/profile/ProfileAvatar";
import { InstallRow } from "@/components/pwa/InstallRow";
import LogoutIcon from "@/assets/images/logout.svg"
import ProfileIcon from "@/assets/images/profile.svg"
import PasswordIcon from "@/assets/images/password.svg"
import { Colors } from "@/constants/colors";
import { SUBSCRIPTION_OPEN } from "@/constants/features";
import { Alert } from "@/core/alert";
import { toAvatarForm } from "@/core/avatar";
import { useAuth } from "@/core/context/AuthContext";
import * as ImagePicker from "expo-image-picker"
import {useUploadAvatarMutation} from "@/core/api";
import { TourTarget } from "@/components/tour/TourTarget";
import { useTour } from "@/core/tour/TourContext";

const FLOATING_TAB_BAR_CONTENT_PAD = 96;

export default function Profile() {
    const insets = useSafeAreaInsets();
    const { user, logout } = useAuth();
    const scroller = useRef<ScrollView>(null);
    const bottomPad = FLOATING_TAB_BAR_CONTENT_PAD + Math.max(insets.bottom, 14);

    const [uploadAvatar, { isLoading: isUploading }] = useUploadAvatarMutation();
    const { start: startTour } = useTour();

    const handleEditAvatar = () => {
        Alert.alert(
            "Modifier la photo",
            "Choisis une option",
            [
                { text: "Galerie", onPress: pickFromGallery },
                { text: "Prendre une photo", onPress: takePhoto },
                { text: "Annuler", style: "cancel" },
            ]
        );
    };

    const pickFromGallery = async () => {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
            Alert.alert("Permission refusée", "Autorise l'accès aux photos.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.8,
        });

        if (!result.canceled) {
            await uploadFile(result.assets[0]);
        }
    };

    const takePhoto = async () => {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
            Alert.alert("Permission refusée", "Autorise l'accès à la caméra.");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.8,
        });

        if (!result.canceled) {
            await uploadFile(result.assets[0]);
        }
    };

    const uploadFile = async (asset: ImagePicker.ImagePickerAsset) => {
        try {
            await uploadAvatar(await toAvatarForm(asset)).unwrap();
        } catch (e: any) {
            Alert.alert(
                "Erreur",
                e?.data?.message || "Impossible d'uploader la photo.",
            );
        }
    };

    return (
        <ScrollView ref={scroller} style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
            <TourTarget
                id="profile-avatar"
                radius={999}
                style={styles.avatar}
                onReveal={() => scroller.current?.scrollTo({ y: 0, animated: false })}
            >
            <ProfileAvatar
                uri={user?.avatar ?? null}
                name={user?.name}
                onEdit={handleEditAvatar}
            />
            </TourTarget>
            <TourTarget
                id="profile-replay"
                radius={14}
                style={styles.replay}
                onReveal={() => scroller.current?.scrollTo({ y: 0, animated: false })}
            >
                <ProfileRow
                    icon={<Text style={styles.emojiIcon}>🧭</Text>}
                    label="Revoir la visite guidée"
                    onPress={startTour}
                    style={styles.replayRow}
                />
            </TourTarget>

            <InstallRow />

            <ProfileRow
                icon={<ProfileIcon width={24} height={24} fill={Colors.navy}/> }
                label="Modifier le profil"
                onPress={() => router.push("/edit-profile")}
            />

            <ProfileRow
                icon={<PasswordIcon width={24} height={24} fill={Colors.navy} />}
                label="Modifier le mot de passe"
                onPress={() => router.push("/change-password")}
            />

            {SUBSCRIPTION_OPEN && (
                <ProfileRow
                    icon={<Text style={styles.emojiIcon}>💳</Text>}
                    label="Abonnement"
                    onPress={() => router.push("/subscription")}
                />
            )}

            <ProfileRow
                icon={<Text style={styles.emojiIcon}>📄</Text>}
                label="Termes et conditions"
                onPress={() => router.push("/terms")}
            />

            <ProfileRow
                icon={<Text style={styles.emojiIcon}>🔐</Text>}
                label="Politique de confidentialité"
                onPress={() => router.push("/privacy")}
            />

            <ProfileRow
                icon={<LogoutIcon width={20} height={20} fill={Colors.snow} />}
                label="Se déconnecter"
                onPress={logout}
                variant="danger"
            />

            <Pressable
                role="button"
                onPress={() => router.push("/delete-account")}
                style={styles.deleteAccount}
            >
                <Text style={styles.deleteAccountText}>Supprimer mon compte</Text>
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.appBg,
    },
    content: {
        padding: 24,
        paddingTop: 60,
    },
    deleteAccount: {
        alignSelf: "center",
        marginTop: 6,
        padding: 12,
    },
    deleteAccountText: {
        color: Colors.mutedDark,
        fontSize: 13,
        textDecorationLine: "underline",
    },
    emojiIcon: {
        fontSize: 20,
    },
    // Les marges sont sur les cibles pour que le halo épouse leur contenu.
    avatar: {
        alignSelf: "center",
        marginVertical: 12,
        padding: 8,
    },
    replay: {
        marginBottom: 10,
    },
    replayRow: {
        marginBottom: 0,
    },
});
