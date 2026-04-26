import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

export default function LetterCard() {
  const c = useColors();
  const { state, update } = useBirthday();
  const locked = state.locked;

  return (
    <View style={styles.section}>
      <Text style={[styles.secLabel, { color: c.mutedForeground }]}>
        A LETTER FOR YOU
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: c.surfaceLight, borderColor: c.border },
        ]}
      >
        <TextInput
          value={state.letterOpen}
          onChangeText={(v) => update("letterOpen", v)}
          style={[styles.open, { color: c.plumMid }]}
          multiline
          editable={!locked}
        />
        <TextInput
          value={state.letterBody}
          onChangeText={(v) => update("letterBody", v)}
          style={[styles.body, { color: c.plumSoft }]}
          multiline
          textAlignVertical="top"
          editable={!locked}
        />
        <TextInput
          value={state.letterClose}
          onChangeText={(v) => update("letterClose", v)}
          style={[styles.close, { color: c.plumMid }]}
          multiline
          editable={!locked}
        />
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
    borderRadius: 16,
    borderWidth: 0.5,
    padding: 22,
  },
  open: {
    fontFamily: "PlayfairDisplay_500Medium_Italic",
    fontSize: 18,
    marginBottom: 12,
    padding: 0,
  },
  body: {
    fontSize: 14,
    lineHeight: 24,
    padding: 0,
  },
  close: {
    fontFamily: "PlayfairDisplay_500Medium_Italic",
    fontSize: 14,
    marginTop: 16,
    textAlign: "right",
    padding: 0,
  },
});
