import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";

const COLORS = ["#c890b8", "#d4a8c7", "#b87fa8", "#e8c4df", "#9d6a95"];
const LABELS = ["♡", "♡", "18", "♡", "♡"];

function FloatingBalloon({
  index,
  color,
  label,
}: {
  index: number;
  color: string;
  label: string;
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      index * 200,
      withRepeat(
        withSequence(
          withTiming(1, {
            duration: 2200 + index * 200,
            easing: Easing.inOut(Easing.ease),
          }),
          withTiming(0, {
            duration: 2200 + index * 200,
            easing: Easing.inOut(Easing.ease),
          }),
        ),
        -1,
        false,
      ),
    );
  }, [t, index]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -t.value * 6 }],
  }));

  return (
    <Animated.View style={[styles.balloon, animStyle]}>
      <View
        style={[
          styles.body,
          { backgroundColor: color },
        ]}
      >
        <View style={styles.shine} />
        <Text style={styles.label}>{label}</Text>
      </View>
      <View style={styles.string} />
    </Animated.View>
  );
}

export default function BalloonsRow() {
  const c = useColors();
  return (
    <>
      <Text style={[styles.secLabel, { color: c.mutedForeground }]}>
        IT'S FINALLY 18
      </Text>
      <View style={styles.row}>
        {COLORS.map((color, i) => (
          <FloatingBalloon key={i} index={i} color={color} label={LABELS[i]!} />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  secLabel: {
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 14,
    fontWeight: "300",
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 18,
    marginBottom: 28,
    paddingVertical: 16,
  },
  balloon: {
    alignItems: "center",
  },
  body: {
    width: 36,
    height: 44,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  shine: {
    position: "absolute",
    top: 6,
    left: 6,
    width: 8,
    height: 10,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  label: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 13,
    color: "#fff",
  },
  string: {
    width: 1,
    height: 18,
    backgroundColor: "#ccc",
    marginTop: 2,
  },
});
