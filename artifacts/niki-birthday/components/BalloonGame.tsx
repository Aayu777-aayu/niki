import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

const BALLOON_COLORS = [
  "#c890b8",
  "#d4a8c7",
  "#9d6a95",
  "#e8c4df",
  "#b87fa8",
  "#cc9abb",
  "#a06090",
  "#ddb3d0",
];

function GameBalloon({
  index,
  popped,
  onPop,
}: {
  index: number;
  popped: boolean;
  onPop: () => void;
}) {
  const float = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0);

  useEffect(() => {
    float.value = withDelay(
      index * 180,
      withRepeat(
        withSequence(
          withTiming(1, {
            duration: 2200 + index * 250,
            easing: Easing.inOut(Easing.ease),
          }),
          withTiming(0, {
            duration: 2200 + index * 250,
            easing: Easing.inOut(Easing.ease),
          }),
        ),
        -1,
        false,
      ),
    );
  }, [float, index]);

  useEffect(() => {
    if (popped) {
      ringOpacity.value = 1;
      ringScale.value = withTiming(2.5, {
        duration: 400,
        easing: Easing.out(Easing.ease),
      });
      ringOpacity.value = withTiming(0, { duration: 400 });
      scale.value = withTiming(0, { duration: 250 });
      opacity.value = withTiming(0, { duration: 250 });
    } else {
      ringScale.value = 1;
      ringOpacity.value = 0;
      scale.value = withTiming(1, { duration: 280 });
      opacity.value = withTiming(1, { duration: 280 });
    }
  }, [popped, scale, opacity, ringScale, ringOpacity]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -float.value * 6 }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const handlePress = () => {
    if (popped) return;
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPop();
  };

  return (
    <Pressable onPress={handlePress} style={styles.btnSlot} disabled={popped}>
      <Animated.View style={[styles.balloonAnim, containerStyle]}>
        <View
          style={[
            styles.body,
            { backgroundColor: BALLOON_COLORS[index] },
          ]}
        >
          <View style={styles.shine} />
          <Text style={styles.num}>{index + 1}</Text>
        </View>
        <View style={styles.string} />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ring,
            { borderColor: BALLOON_COLORS[index] },
            ringStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

export default function BalloonGame({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const c = useColors();
  const { state } = useBirthday();
  const [popped, setPopped] = useState<boolean[]>(() => Array(8).fill(false));
  const [currentMsg, setCurrentMsg] = useState<string | null>(null);
  const [showComplete, setShowComplete] = useState(false);

  const poppedCount = useMemo(
    () => popped.filter(Boolean).length,
    [popped],
  );

  const reset = () => {
    setPopped(Array(8).fill(false));
    setCurrentMsg(null);
    setShowComplete(false);
  };

  function pop(i: number) {
    setPopped((prev) => {
      if (prev[i]) return prev;
      const next = [...prev];
      next[i] = true;
      const count = next.filter(Boolean).length;
      setCurrentMsg(state.balloonMessages[i] ?? "♡");
      if (count === 8) {
        setTimeout(() => {
          setShowComplete(true);
          onComplete();
          if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
              () => {},
            );
          }
        }, 600);
      }
      return next;
    });
  }

  const remaining = 8 - poppedCount;
  const progressPct = (poppedCount / 8) * 100;

  // Reveal animation for the message
  const msgOpacity = useSharedValue(0);
  const msgTranslate = useSharedValue(10);
  useEffect(() => {
    if (currentMsg) {
      msgOpacity.value = 0;
      msgTranslate.value = 10;
      msgOpacity.value = withTiming(1, { duration: 350 });
      msgTranslate.value = withTiming(0, { duration: 350 });
    }
  }, [currentMsg, msgOpacity, msgTranslate]);
  const msgStyle = useAnimatedStyle(() => ({
    opacity: msgOpacity.value,
    transform: [{ translateY: msgTranslate.value }],
  }));

  return (
    <View style={styles.section}>
      <Text style={[styles.secLabel, { color: c.mutedForeground }]}>
        POP THE BALLOONS
      </Text>
      <View style={[styles.card, { backgroundColor: c.card }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: c.cardForeground }]}>
            a message in every balloon
          </Text>
          <Text style={[styles.score, { color: c.primary }]}>
            {poppedCount} / 8
          </Text>
        </View>
        <Text style={[styles.sub, { color: c.pinkMute }]}>
          pop each balloon to reveal a love message
        </Text>

        <View style={styles.grid}>
          {Array.from({ length: 8 }).map((_, i) => (
            <GameBalloon
              key={i}
              index={i}
              popped={popped[i] ?? false}
              onPop={() => pop(i)}
            />
          ))}
        </View>

        <View
          style={[
            styles.msgReveal,
            {
              borderColor: "rgba(212,168,199,0.25)",
              backgroundColor: "rgba(255,255,255,0.08)",
            },
          ]}
        >
          {currentMsg ? (
            <Animated.Text
              style={[
                styles.msgText,
                { color: c.cardForeground },
                msgStyle,
              ]}
            >
              {`"${currentMsg}"`}
            </Animated.Text>
          ) : (
            <Text style={[styles.msgPlaceholder, { color: c.pinkMute }]}>
              tap a balloon...
            </Text>
          )}
        </View>

        <View style={styles.progressWrap}>
          <View
            style={[
              styles.progressBar,
              { backgroundColor: "rgba(255,255,255,0.1)" },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                { backgroundColor: c.primary, width: `${progressPct}%` },
              ]}
            />
          </View>
          <Text style={[styles.progressLabel, { color: c.pinkMute }]}>
            {showComplete
              ? "all messages revealed!"
              : remaining === 8
                ? "pop all 8 to complete"
                : `${remaining} balloon${remaining === 1 ? "" : "s"} left`}
          </Text>
        </View>

        {showComplete && (
          <View style={styles.complete}>
            <Text style={styles.completeEmoji}>♡</Text>
            <Text style={[styles.completeText, { color: c.cardForeground }]}>
              you found them all!
            </Text>
            <Text style={[styles.completeSub, { color: c.primary }]}>
              every message was written just for you, {state.name}
            </Text>
            <Pressable
              onPress={reset}
              style={({ pressed }) => [
                styles.replay,
                {
                  borderColor: c.pinkMute,
                  backgroundColor: pressed
                    ? "rgba(200,144,184,0.35)"
                    : "rgba(200,144,184,0.2)",
                },
              ]}
            >
              <Text style={{ color: c.cardForeground, fontSize: 12 }}>
                pop again
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 28,
    paddingHorizontal: 20,
  },
  secLabel: {
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 14,
    fontWeight: "300",
  },
  card: {
    borderRadius: 20,
    padding: 20,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  title: {
    fontFamily: "PlayfairDisplay_500Medium_Italic",
    fontSize: 18,
  },
  score: {
    fontSize: 12,
    letterSpacing: 1,
  },
  sub: {
    fontSize: 11,
    marginBottom: 18,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  btnSlot: {
    width: "22%",
    aspectRatio: 3 / 4,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  balloonAnim: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  body: {
    width: "100%",
    flex: 1,
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
    borderBottomLeftRadius: 100,
    borderBottomRightRadius: 100,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  shine: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 10,
    height: 14,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  num: {
    fontSize: 11,
    fontWeight: "500",
    color: "rgba(255,255,255,0.95)",
  },
  string: {
    width: 1,
    height: 12,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  ring: {
    position: "absolute",
    top: -4,
    left: -4,
    right: -4,
    bottom: 14,
    borderRadius: 100,
    borderWidth: 3,
  },
  msgReveal: {
    borderWidth: 0.5,
    borderRadius: 14,
    padding: 16,
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
  },
  msgText: {
    fontFamily: "PlayfairDisplay_400Regular_Italic",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  msgPlaceholder: {
    fontSize: 11,
    letterSpacing: 1,
  },
  progressWrap: {
    marginTop: 14,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressLabel: {
    fontSize: 10,
    marginTop: 6,
    textAlign: "center",
    letterSpacing: 1,
  },
  complete: {
    alignItems: "center",
    paddingVertical: 14,
  },
  completeEmoji: {
    fontSize: 32,
    marginBottom: 8,
    color: "#fff",
  },
  completeText: {
    fontFamily: "PlayfairDisplay_500Medium_Italic",
    fontSize: 17,
    marginBottom: 6,
  },
  completeSub: {
    fontSize: 12,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  replay: {
    marginTop: 14,
    paddingVertical: 9,
    paddingHorizontal: 22,
    borderRadius: 20,
    borderWidth: 0.5,
  },
});
