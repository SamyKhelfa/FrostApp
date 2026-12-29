import { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Circle,
  G,
  Line,
  Polyline,
  Text as SvgText,
} from "react-native-svg";

import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
  buildGrid,
  shiftDayKey,
  weeklyFeeling,
  type GridDay,
  type WeekPoint,
} from "@/core/utils/showerHistory";
import type { IColdShowerEntry } from "@/core/interfaces";
import { Colors } from "@/constants/colors";
import { Alert } from "@/core/alert";
import {
  useGetColdShowersQuery,
  useGetColdShowerStatsQuery,
  useLogColdShowerMutation,
  useRemoveColdShowerMutation,
} from "@/core/api";
import { TourTarget } from "@/components/tour/TourTarget";

LocaleConfig.locales.fr = {
  monthNames: [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
  ],
  monthNamesShort: [
    "Janv", "Févr", "Mars", "Avr", "Mai", "Juin",
    "Juil", "Août", "Sept", "Oct", "Nov", "Déc",
  ],
  dayNames: [
    "Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi",
  ],
  dayNamesShort: ["D", "L", "M", "M", "J", "V", "S"],
  today: "Aujourd'hui",
};
LocaleConfig.defaultLocale = "fr";

const FLOATING_TAB_BAR_PAD = 96;

const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 800;
const SHEET_SPRING = { damping: 20, stiffness: 200, mass: 0.6 };

const FEELINGS = [
  { value: 1, emoji: "🥶", label: "Très dur" },
  { value: 2, emoji: "😖", label: "Dur" },
  { value: 3, emoji: "😐", label: "Correct" },
  { value: 4, emoji: "🙂", label: "Bien" },
  { value: 5, emoji: "🔥", label: "Excellent" },
];

function monthBounds(anchor: string) {
  const [year, month] = anchor.split("-").map(Number);
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return {
    from: `${anchor}-01`,
    to: `${anchor}-${String(last).padStart(2, "0")}`,
  };
}

function todayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const MONTH_SHORT = [
  "Jan", "Fév", "Mar", "Avr", "Mai", "Juin",
  "Juil", "Aoû", "Sep", "Oct", "Nov", "Déc",
];

const GRID_WEEKS = 26;
const CHART_WEEKS = 12;
const CELL = 13;
const CELL_GAP = 3;

const WEEKDAY_LABELS = ["L", "", "M", "", "V", "", "D"];

function AssiduityGrid({ grid }: { grid: GridDay[][] }) {
  const scroller = useRef<ScrollView>(null);

  const months = useMemo(() => {
    const seen = new Set<string>();

    return grid.map((week) => {
      const month = week[0].key.slice(0, 7);
      if (seen.has(month)) return "";
      seen.add(month);
      return MONTH_SHORT[Number(month.slice(5, 7)) - 1];
    });
  }, [grid]);

  return (
    <View style={[styles.panel, styles.panelInSlot]}>
      <Text style={styles.panelTitle}>Assiduité</Text>
      <Text style={styles.panelHint}>Les six derniers mois.</Text>

      <View style={styles.gridRow}>
        <View style={styles.gridGutter}>
          <View style={styles.gridMonthSlot} />
          {WEEKDAY_LABELS.map((label, row) => (
            <Text key={row} style={styles.gridWeekday}>
              {label}
            </Text>
          ))}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.gridScroll}
          ref={scroller}
          onContentSizeChange={() =>
            scroller.current?.scrollToEnd({ animated: false })
          }
        >
          <View>
            <View style={styles.gridRow}>
              {months.map((label, index) => (
                <View key={index} style={styles.gridMonthSlot}>
                  {label !== "" && (
                    <Text numberOfLines={1} style={styles.gridMonth}>
                      {label}
                    </Text>
                  )}
                </View>
              ))}
            </View>

            <View style={styles.gridRow}>
              {grid.map((week) => (
                <View key={week[0].key} style={styles.gridColumn}>
                  {week.map((day) => (
                    <View
                      key={day.key}
                      style={[
                        styles.cell,
                        day.done && styles.cellDone,
                        day.isFuture && styles.cellFuture,
                        day.isToday && styles.cellToday,
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

function FeelingChart({ points }: { points: WeekPoint[] }) {
  const width = 300;
  const height = 120;
  const padLeft = 22;
  const padBottom = 18;

  const logged = points.filter((point) => point.averageFeeling !== null);

  const x = (index: number) =>
    padLeft + (index * (width - padLeft)) / Math.max(points.length - 1, 1);

  const y = (value: number) =>
    height - padBottom - ((value - 1) / 4) * (height - padBottom - 8);

  const path = points
    .map((point, index) =>
      point.averageFeeling === null
        ? null
        : `${x(index).toFixed(1)},${y(point.averageFeeling).toFixed(1)}`,
    )
    .filter(Boolean)
    .join(" ");

  return (
    <View style={styles.panel}>
      <Text style={styles.panelTitle}>Ressenti</Text>
      <Text style={styles.panelHint}>
        Moyenne par semaine sur les douze dernières, de 1 à 5.
      </Text>

      {logged.length < 2 ? (
        <Text style={styles.panelEmpty}>
          Enregistre au moins deux semaines de douches pour voir ta courbe.
        </Text>
      ) : (
        <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
          {[1, 3, 5].map((value) => (
            <G key={value}>
              <Line
                x1={padLeft}
                y1={y(value)}
                x2={width}
                y2={y(value)}
                stroke={Colors.borderLight}
                strokeWidth={1}
              />
              <SvgText
                x={0}
                y={y(value) + 4}
                fontSize={10}
                fill={Colors.mutedSoft}
              >
                {value}
              </SvgText>
            </G>
          ))}

          <Polyline
            points={path}
            fill="none"
            stroke={Colors.navyAccent}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {points.map((point, index) =>
            point.averageFeeling === null ? null : (
              <Circle
                key={point.weekStart}
                cx={x(index)}
                cy={y(point.averageFeeling)}
                r={3}
                fill={Colors.navyAccent}
              />
            ),
          )}

          <SvgText
            x={padLeft}
            y={height - 4}
            fontSize={9}
            fill={Colors.mutedSoft}
          >
            il y a 12 sem.
          </SvgText>
          <SvgText
            x={width}
            y={height - 4}
            fontSize={9}
            fill={Colors.mutedSoft}
            textAnchor="end"
          >
            cette semaine
          </SvgText>
        </Svg>
      )}
    </View>
  );
}

function StatBlock({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.statBlock}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ColdShowers() {
  const insets = useSafeAreaInsets();
  const [anchor, setAnchor] = useState(() => todayKey().slice(0, 7));
  const [selected, setSelected] = useState<string | null>(null);
  const sheetY = useSharedValue(0);
  const scroller = useRef<ScrollView>(null);

  const reveal = (y: number) =>
    scroller.current?.scrollTo({ y: Math.max(y - 16, 0), animated: false });

  const [feeling, setFeeling] = useState(3);
  const [notes, setNotes] = useState("");

  const { from, to } = useMemo(() => monthBounds(anchor), [anchor]);

  const { data: stats, isLoading: isLoadingStats } =
    useGetColdShowerStatsQuery();
  const { data: entries, isLoading: isLoadingEntries } = useGetColdShowersQuery({
    from,
    to,
  });

  const historyRange = useMemo(() => {
    const today = todayKey();
    return { from: shiftDayKey(today, -7 * GRID_WEEKS), to: today };
  }, []);

  const { data: history } = useGetColdShowersQuery(historyRange);

  const grid = useMemo(
    () =>
      buildGrid(
        (history ?? []).map((entry) => entry.date.slice(0, 10)),
        todayKey(),
        GRID_WEEKS,
      ),
    [history],
  );

  const feelingPoints = useMemo(
    () => weeklyFeeling(history ?? [], todayKey(), CHART_WEEKS),
    [history],
  );

  const [logColdShower, { isLoading: isSaving }] = useLogColdShowerMutation();
  const [removeColdShower, { isLoading: isRemoving }] =
    useRemoveColdShowerMutation();

  const byDate = useMemo(() => {
    const map = new Map<string, IColdShowerEntry>();
    (entries ?? []).forEach((entry) => {
      map.set(entry.date.slice(0, 10), entry);
    });
    return map;
  }, [entries]);

  const marked = useMemo(() => {
    const result: Record<string, object> = {};

    byDate.forEach((_entry, key) => {
      result[key] = {
        customStyles: {
          container: { backgroundColor: Colors.navyAccent, borderRadius: 8 },
          text: { color: Colors.snow, fontWeight: "700" },
        },
      };
    });

    return result;
  }, [byDate]);

  const existing = selected ? byDate.get(selected) : undefined;

  const closeSheet = useCallback(() => {
    setSelected(null);
  }, []);

  const dismissKeyboard = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  const dragToDismiss = Gesture.Pan()
    .onBegin(() => {
      runOnJS(dismissKeyboard)();
    })
    .onUpdate((event) => {
      sheetY.value = Math.max(0, event.translationY);
    })
    .onEnd((event) => {
      const shouldClose =
        event.translationY > DISMISS_DISTANCE ||
        event.velocityY > DISMISS_VELOCITY;

      if (shouldClose) {
        sheetY.value = withTiming(600, { duration: 180 }, (finished) => {
          if (finished) runOnJS(closeSheet)();
        });
        return;
      }

      sheetY.value = withSpring(0, SHEET_SPRING);
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetY.value }],
  }));

  const openDay = (day: string) => {
    if (day > todayKey()) {
      Alert.alert(
        "Journée à venir",
        "Tu ne peux valider qu'une journée déjà passée.",
      );
      return;
    }

    const entry = byDate.get(day);
    sheetY.value = 0;
    setSelected(day);
    setFeeling(entry?.feeling ?? 3);
    setNotes(entry?.notes ?? "");
  };

  const closeDay = closeSheet;

  const handleSave = async () => {
    if (!selected) return;

    try {
      await logColdShower({
        date: selected,
        feeling,
        notes: notes.trim() || undefined,
      }).unwrap();
      closeDay();
    } catch {
      Alert.alert("Enregistrement impossible", "Réessaie dans un instant.");
    }
  };

  const handleRemove = async () => {
    if (!selected) return;

    try {
      await removeColdShower(selected).unwrap();
      closeDay();
    } catch {
      Alert.alert("Suppression impossible", "Réessaie dans un instant.");
    }
  };

  if (isLoadingStats || isLoadingEntries) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.navyAccent} />
      </SafeAreaView>
    );
  }

  const busy = isSaving || isRemoving;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        ref={scroller}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: FLOATING_TAB_BAR_PAD + Math.max(insets.bottom, 14) },
        ]}
      >
        <ScreenHeader eyebrow="RITUEL" title="Mes douches froides" />

        <View style={styles.statRow}>
          <StatBlock value={stats?.currentStreak ?? 0} label="jours d'affilée" />
          <StatBlock value={stats?.longestStreak ?? 0} label="record" />
          <StatBlock value={stats?.total ?? 0} label="au total" />
        </View>

        {!stats?.loggedToday && (
          <TourTarget id="shower-log" radius={12} onReveal={reveal} style={styles.slot}>
          <Pressable
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
            onPress={() => openDay(todayKey())}
          >
            <Text style={styles.ctaText}>VALIDER MA DOUCHE DU JOUR</Text>
          </Pressable>
          </TourTarget>
        )}

        <TourTarget
          id={stats?.loggedToday ? "shower-log" : "shower-calendar"}
          onReveal={reveal}
          style={styles.calendarCard}
        >
          <Calendar
            current={`${anchor}-01`}
            markingType="custom"
            markedDates={marked}
            maxDate={todayKey()}
            firstDay={1}
            onDayPress={(day) => openDay(day.dateString)}
            onMonthChange={(month) =>
              setAnchor(month.dateString.slice(0, 7))
            }
            theme={{
              calendarBackground: Colors.surface,
              monthTextColor: Colors.navyAccent,
              textMonthFontWeight: "700",
              arrowColor: Colors.navyAccent,
              dayTextColor: Colors.navyAccent,
              textDisabledColor: Colors.iceBorder,
              todayTextColor: Colors.danger,
              textSectionTitleColor: Colors.mutedSoft,
            }}
          />
        </TourTarget>

        <Text style={styles.hint}>
          Touche un jour pour enregistrer ta douche et ton ressenti.
        </Text>

        <TourTarget id="assiduity-grid" radius={18} onReveal={reveal} style={styles.slot}>
        <AssiduityGrid grid={grid} />
        </TourTarget>

        <FeelingChart points={feelingPoints} />
      </ScrollView>

      <Modal
        visible={selected !== null}
        transparent
        animationType="slide"
        onRequestClose={closeDay}
      >
        <GestureHandlerRootView style={styles.modalRoot}>
          <Pressable style={styles.backdrop} onPress={closeDay} />

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <Animated.View style={[styles.sheet, sheetStyle]}>
              <GestureDetector gesture={dragToDismiss}>
                <View style={styles.sheetHandleZone}>
                  <View style={styles.grabber} />

                  <Text style={styles.sheetTitle}>
                    {selected === todayKey()
                      ? "Aujourd'hui"
                      : selected?.split("-").reverse().join("/")}
                  </Text>
                </View>
              </GestureDetector>

              <Text style={styles.sheetLabel}>Comment c&apos;était ?</Text>
              <View style={styles.feelingRow}>
                {FEELINGS.map((option) => {
                  const active = feeling === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      style={[styles.feeling, active && styles.feelingActive]}
                      onPress={() => setFeeling(option.value)}
                    >
                      <Text style={styles.feelingEmoji}>{option.emoji}</Text>
                      <Text
                        style={[
                          styles.feelingLabel,
                          active && styles.feelingLabelActive,
                        ]}
                        numberOfLines={1}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.sheetLabel}>Une note ?</Text>
              <TextInput
                style={styles.notes}
                value={notes}
                onChangeText={setNotes}
                placeholder="Durée, température, ressenti…"
                placeholderTextColor={Colors.mutedSoft}
                multiline
                maxLength={500}
              />

              <Pressable
                style={({ pressed }) => [
                  styles.save,
                  busy && styles.disabled,
                  pressed && styles.pressed,
                ]}
                onPress={handleSave}
                disabled={busy}
              >
                {isSaving ? (
                  <ActivityIndicator color={Colors.snow} />
                ) : (
                  <Text style={styles.saveText}>
                    {existing ? "METTRE À JOUR" : "VALIDER CETTE JOURNÉE"}
                  </Text>
                )}
              </Pressable>

              {existing && (
                <Pressable
                  style={styles.remove}
                  onPress={handleRemove}
                  disabled={busy}
                  hitSlop={8}
                >
                  <Text style={styles.removeText}>Retirer cette journée</Text>
                </Pressable>
              )}
            </Animated.View>
          </KeyboardAvoidingView>
        </GestureHandlerRootView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.appBg },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.appBg,
  },
  content: { padding: 24 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },

  statRow: { flexDirection: "row", gap: 10, marginTop: -8 },
  statBlock: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  statValue: {
    color: Colors.navyAccent,
    fontSize: 26,
    fontWeight: "800",
  },
  statLabel: {
    color: Colors.mutedDark,
    fontSize: 11,
    marginTop: 2,
    textAlign: "center",
  },

  slot: { marginTop: 18 },
  cta: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: Colors.navyAccent,
    alignItems: "center",
  },
  ctaText: {
    color: Colors.snow,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 1,
  },

  calendarCard: {
    marginTop: 18,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.surface,
  },
  hint: {
    color: Colors.mutedSoft,
    fontSize: 12,
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 14,
  },

  panel: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    marginTop: 18,
    gap: 4,
  },
  panelInSlot: { marginTop: 0 },
  panelTitle: {
    color: Colors.navyAccent,
    fontSize: 15,
    fontWeight: "700",
  },
  panelHint: {
    color: Colors.mutedSoft,
    fontSize: 12,
    marginBottom: 10,
  },
  panelEmpty: {
    color: Colors.mutedSoft,
    fontSize: 13,
    fontStyle: "italic",
    paddingVertical: 18,
    textAlign: "center",
  },

  gridScroll: { paddingRight: 4 },
  gridRow: { flexDirection: "row" },
  gridGutter: { width: 16, marginRight: 2 },
  gridColumn: { marginRight: CELL_GAP },
  gridMonthSlot: {
    width: CELL + CELL_GAP,
    height: 12,
    marginBottom: 3,
    overflow: "visible",
  },
  gridMonth: {
    position: "absolute",
    left: 0,
    width: 34,
    color: Colors.mutedSoft,
    fontSize: 9,
  },
  gridWeekday: {
    height: CELL + CELL_GAP,
    color: Colors.mutedSoft,
    fontSize: 8,
    lineHeight: CELL,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 3,
    marginBottom: CELL_GAP,
    backgroundColor: Colors.iceLight,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cellDone: {
    backgroundColor: Colors.navyAccent,
    borderColor: Colors.navyAccent,
  },
  cellFuture: { opacity: 0.35 },
  cellToday: { borderColor: Colors.danger, borderWidth: 1.5 },

  modalRoot: { flex: 1, justifyContent: "flex-end" },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  sheetHandleZone: { paddingBottom: 4 },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.iceBorder,
    alignSelf: "center",
    marginBottom: 18,
  },
  sheetTitle: {
    color: Colors.navyAccent,
    fontSize: 22,
    fontWeight: "300",
    fontStyle: "italic",
    marginBottom: 14,
  },
  sheetLabel: {
    color: Colors.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 10,
  },

  feelingRow: { flexDirection: "row", gap: 6, marginBottom: 20 },
  feeling: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 3,
  },
  feelingActive: {
    borderColor: Colors.navyAccent,
    backgroundColor: Colors.iceLight,
  },
  feelingEmoji: { fontSize: 20 },
  feelingLabel: { color: Colors.mutedSoft, fontSize: 9 },
  feelingLabelActive: { color: Colors.navyAccent, fontWeight: "700" },

  notes: {
    backgroundColor: Colors.iceLight,
    borderRadius: 12,
    padding: 14,
    minHeight: 72,
    color: Colors.navyAccent,
    fontSize: 14,
    textAlignVertical: "top",
    marginBottom: 20,
  },

  save: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: Colors.navyAccent,
    alignItems: "center",
    minHeight: 52,
    justifyContent: "center",
  },
  saveText: {
    color: Colors.snow,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 1,
  },
  remove: { marginTop: 14, alignItems: "center" },
  removeText: { color: Colors.danger, fontSize: 13 },
});
