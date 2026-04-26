import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

export type EditAction = "details" | "song" | "messages" | "confetti";

export default function EditBar({
  onPress,
}: {
  onPress: (action: EditAction) => void;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { state } = useBirthday();

  if (state.locked) return null;

  function handle(action: EditAction) {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress(action);
  }

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: c.surfaceLight,
          borderTopColor: c.border,
          paddingBottom: 12 + insets.bottom,
        },
      ]}
    >
      <Btn label="details" icon="user" onPress={() => handle("details")} />
      <Btn label="song" icon="music" onPress={() => handle("song")} />
      <Btn label="messages" icon="message-circle" onPress={() => handle("messages")} />
      <Btn
        label="confetti"
        icon="star"
        primary
        onPress={() => handle("confetti")}
      />
    </View>
  );
}

function Btn({
  label,
  icon,
  primary,
  onPress,
}: {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  primary?: boolean;
  onPress: () => void;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: primary
            ? pressed
              ? c.plumSoft
              : c.plumDeep
            : pressed
              ? c.muted
              : c.background,
          borderColor: primary ? c.plumDeep : c.border,
        },
      ]}
    >
      <Feather
        name={icon}
        size={13}
        color={primary ? c.cardForeground : c.mutedForeground}
      />
      <Text
        style={[
          styles.btnText,
          { color: primary ? c.cardForeground : c.mutedForeground },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopWidth: 0.5,
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 22,
    borderWidth: 0.5,
  },
  btnText: {
    fontSize: 11,
  },
});
