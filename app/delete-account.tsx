import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AuthButton } from "@/components/auth/AuthButton";
import { AuthField } from "@/components/auth/AuthField";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Colors } from "@/constants/colors";
import { Alert } from "@/core/alert";
import { useDeleteMeMutation } from "@/core/api";
import { useAuth } from "@/core/context/AuthContext";

export default function DeleteAccount() {
  const { logout } = useAuth();
  const [deleteMe, { isLoading }] = useDeleteMeMutation();

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    try {
      await deleteMe({ password }).unwrap();
    } catch (e: any) {
      setError(e?.data?.message || "Impossible de supprimer le compte.");
      return;
    }

    logout();
    Alert.alert("Compte supprimé", "Tes données ont été effacées.");
  };

  const handleSubmit = () => {
    if (isLoading) return;

    setError(null);

    if (!password) {
      setError("Renseigne ton mot de passe.");
      return;
    }

    Alert.alert(
      "Supprimer ton compte ?",
      "Cette action est définitive. Personne ne pourra récupérer tes données.",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Supprimer", style: "destructive", onPress: remove },
      ],
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ScreenHeader eyebrow="MON COMPTE" title="Supprimer mon compte" />

      <Text style={styles.intro}>
        Tes douches, ta progression, tes messages et ta photo seront effacés
        pour toujours. Les communautés que tu as créées passeront à un autre
        membre. Celles où tu es seul disparaîtront.
      </Text>

      <View style={styles.form}>
        <AuthField
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <AuthButton
          label={isLoading ? "SUPPRESSION…" : "SUPPRIMER MON COMPTE"}
          onPress={handleSubmit}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.appBg },
  content: { padding: 24, paddingTop: 70, paddingBottom: 60 },
  intro: {
    color: Colors.mutedDark,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 24,
  },
  form: { gap: 16 },
  error: { color: Colors.danger, fontSize: 13, textAlign: "center" },
});
