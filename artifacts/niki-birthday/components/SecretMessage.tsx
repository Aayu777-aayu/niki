import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

export default function SecretMessage() {
  const c = useColors();
  const { state, update } = useBirthday();
  const locked = state.locked;
  const [unlocked, setUnlocked] = useState(false);

  function unlock() {
    setUnlocked(true);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
  }

  return (
    <View style={styles.section}>
      <Text style={[styles.secLabel, { color: c.mutedForeground }]}>
        A SECRET JUST FOR YOU
      </Text>
      <Pressable
        onPress={unlocked ? undefined : unlock}
        style={[styles.box, { backgroundColor: c.card }]}
      >
        {unlocked ? (
          <TextInput
            value={state.secretMessage}
            onChangeText={(v) => update("secretMessage", v)}
            multiline
            style={[styles.message, { color: c.cardForeground }]}
            editable={!locked}
          />
        ) : (
          <View style={styles.lock}>
            <Feather name="lock" size={26} color={c.primary} />
            <Text
              style={[
                styles.hint,
                {
                  color: c.primary,
                  fontFamily: "PlayfairDisplay_400Regular_Italic",
                },
              ]}
            >
              tap to unlock your secret message
            </Text>
            <Text style={[styles.tap, { color: c.pinkMute }]}>
              PRESS TO REVEAL
            </Text>
          </View>
        )}
      </Pressable>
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
  box: {
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    minHeight: 120,
    justifyContent: "center",
  },
  lock: {
    alignItems: "center",
    gap: 10,
  },
  hint: {
    fontSize: 14,
    textAlign: "center",
  },
  tap: {
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 4,
  },
  message: {
    fontFamily: "PlayfairDisplay_400Regular_Italic",
    fontSize: 16,
    lineHeight: 26,
    textAlign: "center",
    padding: 0,
  },
});
