import { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/core/context/AuthContext";
import { markOnboardingSeen } from "@/core/onboarding/seen";
import { useTour } from "@/core/tour/TourContext";

// Depose une photo de Maxime ici et decommente la ligne pour l afficher.
// const MAXIME = require("@/assets/images/maxime.png");
const MAXIME: number | null = null;

type Slide = {
  icon: "snowflake" | "book.fill" | "bubble.left.and.bubble.right.fill";
  eyebrow: string;
  title: string;
  body: string;
};

const SLIDES: Slide[] = [
  {
    icon: "snowflake",
    eyebrow: "LA DOUCHE DU JOUR",
    title: "Trente secondes, c'est tout",
    body: "Finis ta douche à l'eau froide, puis valide ta journée dans l'app. Un seul geste, tous les jours. C'est la régularité qui compte, pas la performance.",
  },
  {
    icon: "snowflake",
    eyebrow: "TA SÉRIE",
    title: "Et si tu te douches à 1 h du matin ?",
    body: "Ça compte pour la veille. La journée bascule à 6 h du matin, pas à minuit — parce qu'une douche prise tard appartient encore à ta soirée. Ta série ne saute pas pour une question d'horloge.",
  },
  {
    icon: "book.fill",
    eyebrow: "LES COURS",
    title: "Comprendre avant d'encaisser",
    body: "Ce qui se passe dans ton corps, comment respirer, quand s'abstenir. Des modules courts, à regarder dans l'ordre ou à picorer.",
  },
  {
    icon: "bubble.left.and.bubble.right.fill",
    eyebrow: "LES COMMUNAUTÉS",
    title: "Tu n'es pas seul dedans",
    body: "Rejoins un groupe, raconte tes jours difficiles, lis ceux des autres. Et retrouve ta progression semaine après semaine dans l'onglet Mes douches froides.",
  },
];

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { start: startTour } = useTour();

  const scroller = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(Dimensions.get("window").width);

  const isLast = index === SLIDES.length - 1;

  const finish = async (withTour: boolean) => {
    await markOnboardingSeen();

    if (withTour) {
      startTour();
      return;
    }

    router.replace("/(tabs)");
  };

  const next = () => {
    if (isLast) {
      finish(true);
      return;
    }

    scroller.current?.scrollTo({ x: width * (index + 1), animated: true });
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(event.nativeEvent.contentOffset.x / width);
    if (page !== index) setIndex(page);
  };

  const firstName = user?.name?.split(" ")[0];

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) },
      ]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <View style={styles.topBar}>
        <View style={styles.host}>
          <View style={styles.avatar}>
            {MAXIME ? (
              <Image source={MAXIME} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>MF</Text>
            )}
          </View>

          <View style={styles.hostText}>
            <Text style={styles.hostName}>Maxime Frost</Text>
            <Text style={styles.hostRole}>
              {firstName ? `Bienvenue, ${firstName}` : "Bienvenue"}
            </Text>
          </View>
        </View>

        {!isLast && (
          <Pressable onPress={() => finish(false)} hitSlop={10}>
            <Text style={styles.skip}>Passer</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.pager}
      >
        {SLIDES.map((slide) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            <View style={styles.badge}>
              <IconSymbol size={30} name={slide.icon} color={Colors.navyAccent} />
            </View>

            <Text style={styles.eyebrow}>{slide.eyebrow}</Text>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.body}>{slide.body}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {SLIDES.map((slide, dot) => (
          <View
            key={slide.title}
            style={[styles.dot, dot === index && styles.dotActive]}
          />
        ))}
      </View>

      <Pressable
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        onPress={next}
      >
        <Text style={styles.ctaText}>
          {isLast ? "MONTRE-MOI" : "SUIVANT"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.appBg },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    gap: 12,
  },
  host: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.ice,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarText: { color: Colors.navyAccent, fontSize: 15, fontWeight: "700" },
  hostText: { flex: 1 },
  hostName: { color: Colors.navyAccent, fontSize: 15, fontWeight: "700" },
  hostRole: { color: Colors.mutedSoft, fontSize: 12, marginTop: 1 },
  skip: { color: Colors.muted, fontSize: 14, fontWeight: "600" },

  pager: { flex: 1 },
  slide: {
    flex: 1,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  eyebrow: {
    color: Colors.mutedSoft,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 4,
  },
  title: {
    color: Colors.navyAccent,
    fontSize: 26,
    fontWeight: "300",
    fontStyle: "italic",
    textAlign: "center",
  },
  body: {
    color: Colors.mutedDark,
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    maxWidth: 420,
  },

  dots: { flexDirection: "row", justifyContent: "center", gap: 7, marginBottom: 20 },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.iceLight,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  dotActive: {
    backgroundColor: Colors.navyAccent,
    borderColor: Colors.navyAccent,
    width: 20,
  },

  cta: {
    marginHorizontal: 24,
    borderRadius: 16,
    paddingVertical: 17,
    backgroundColor: Colors.navyAccent,
    alignItems: "center",
  },
  ctaText: {
    color: Colors.snow,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 2,
  },
  pressed: { opacity: 0.8 },
});
