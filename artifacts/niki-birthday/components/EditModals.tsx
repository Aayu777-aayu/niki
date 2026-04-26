import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

export type EditMode = "details" | "song" | "messages" | null;

export default function EditModals({
  mode,
  onClose,
}: {
  mode: EditMode;
  onClose: () => void;
}) {
  const c = useColors();
  const { state, update } = useBirthday();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={mode !== null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
      </Pressable>
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: c.background,
            paddingBottom: 24 + insets.bottom,
          },
        ]}
      >
        <View style={styles.handle}>
          <View
            style={[styles.handleBar, { backgroundColor: c.border }]}
          />
        </View>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: c.plumMid }]}>
            {mode === "details"
              ? "Edit details"
              : mode === "song"
                ? "Edit song"
                : "Edit balloon messages"}
          </Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <Feather name="x" size={20} color={c.plumMid} />
          </Pressable>
        </View>

        <ScrollView
          style={{ maxHeight: 520 }}
          contentContainerStyle={{ paddingVertical: 8 }}
          keyboardShouldPersistTaps="handled"
        >
          {mode === "details" && (
            <View>
              <Field label="Her name" value={state.name} onChange={(v) => update("name", v)} />
              <Field label="Subtitle" value={state.subtitle} onChange={(v) => update("subtitle", v)} />
              <Field label="Age badge" value={state.ageBadge} onChange={(v) => update("ageBadge", v)} />
              <Field label="Your sign-off" value={state.closingFrom} onChange={(v) => update("closingFrom", v)} />
              <Field label="Birthday message" value={state.closingMessage} onChange={(v) => update("closingMessage", v)} />
            </View>
          )}

          {mode === "song" && (
            <View>
              <Field
                label="Song title"
                value={state.songTitle}
                onChange={(v) => update("songTitle", v)}
                placeholder="e.g. Essence – Wizkid"
              />
              <Field
                label="Artist"
                value={state.songArtist}
                onChange={(v) => update("songArtist", v)}
                placeholder="e.g. Wizkid ft. Tems"
              />              <Field
                label="Song link"
                value={state.songUri ?? ""}
                onChange={(v) => update("songUri", v.trim() === "" ? null : v)}
                placeholder="https://example.com/song"
              />              <Text style={[styles.hint, { color: c.mutedForeground }]}>
                The music bar shows the song you want her to play while reading.
              </Text>
            </View>
          )}

          {mode === "messages" && (
            <View>
              <Text style={[styles.hint, { color: c.mutedForeground, marginBottom: 12 }]}>
                Each message is revealed when she pops a balloon.
              </Text>
              {state.balloonMessages.map((m, i) => (
                <Field
                  key={i}
                  label={`Balloon ${i + 1}`}
                  value={m}
                  onChange={(v) => {
                    const next = [...state.balloonMessages];
                    next[i] = v;
                    update("balloonMessages", next);
                  }}
                  multiline
                />
              ))}
            </View>
          )}
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.doneBtn,
            { backgroundColor: pressed ? c.plumSoft : c.plumDeep },
          ]}
        >
          <Text style={[styles.doneText, { color: c.cardForeground }]}>
            done
          </Text>
        </Pressable>
      </View>
    </Modal>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  const c = useColors();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[styles.label, { color: c.mutedForeground }]}>
        {label.toUpperCase()}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.mutedForeground}
        multiline={multiline}
        style={[
          styles.input,
          {
            color: c.plumMid,
            borderColor: c.border,
            backgroundColor: c.surfaceLight,
            minHeight: multiline ? 60 : 40,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 8,
    maxHeight: "85%",
  },
  handle: {
    alignItems: "center",
    paddingVertical: 6,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
  },
  title: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 18,
  },
  label: {
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 6,
  },
  input: {
    borderWidth: 0.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  hint: {
    fontSize: 12,
  },
  doneBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  doneText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
