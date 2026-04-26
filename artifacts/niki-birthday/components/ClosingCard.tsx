import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

export default function ClosingCard() {
  const c = useColors();
  const { state, update } = useBirthday();

  async function onShare() {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    try {
      await Share.share({
        title: `Happy Birthday ${state.name}`,
        message: `${state.closingMessage} — a love letter just for you ♡`,
      });
    } catch {
      Alert.alert(
        "Share",
        "Screenshot or screen-record this to share with " + state.name + "!",
      );
    }
  }

  return (
    <View style={styles.section}>
      <View style={[styles.card, { backgroundColor: c.card }]}>
        <Text style={[styles.hearts, { color: c.cardForeground }]}>
          ♡ ♡ ♡
        </Text>
        <TextInput
          value={state.closingMessage}
          onChangeText={(v) => update("closingMessage", v)}
          style={[styles.title, { color: c.cardForeground }]}
          multiline
        />
        <TextInput
          value={state.closingFrom}
          onChangeText={(v) => update("closingFrom", v)}
          style={[styles.from, { color: c.primary }]}
          multiline
        />
      </View>

      <Pressable
        onPress={onShare}
        style={({ pressed }) => [
          styles.shareBtn,
          {
            backgroundColor: pressed ? c.plumSoft : c.plumMid,
          },
        ]}
      >
        <Text style={[styles.shareText, { color: c.cardForeground }]}>
          share this with {state.name}
        </Text>
        <Feather name="arrow-up-right" size={14} color={c.cardForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  card: {
    borderRadius: 16,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: "center",
    marginBottom: 14,
  },
  hearts: {
    fontSize: 20,
    letterSpacing: 6,
    marginBottom: 12,
  },
  title: {
    fontFamily: "PlayfairDisplay_500Medium_Italic",
    fontSize: 22,
    textAlign: "center",
    marginBottom: 6,
    padding: 0,
  },
  from: {
    fontSize: 11,
    letterSpacing: 1,
    textAlign: "center",
    padding: 0,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  shareText: {
    fontSize: 13,
  },
});
