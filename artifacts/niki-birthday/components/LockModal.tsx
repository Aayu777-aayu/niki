import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

export type LockMode = "setup" | "unlock" | null;

export default function LockModal({
  mode,
  onClose,
}: {
  mode: LockMode;
  onClose: () => void;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { state, updateMany } = useBirthday();

  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [step, setStep] = useState<"enter" | "confirm">("enter");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === null) {
      setPin("");
      setConfirm("");
      setStep("enter");
      setError(null);
    }
  }, [mode]);

  function buzz(success: boolean) {
    if (Platform.OS === "web") return;
    Haptics.notificationAsync(
      success
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error,
    ).catch(() => {});
  }

  function submit() {
    setError(null);
    if (mode === "setup") {
      if (step === "enter") {
        if (pin.length < 4) {
          setError("PIN must be at least 4 digits");
          return;
        }
        setStep("confirm");
        return;
      }
      if (confirm !== pin) {
        setError("PINs don't match — try again");
        setConfirm("");
        buzz(false);
        return;
      }
      updateMany({ locked: true, pin });
      buzz(true);
      onClose();
      return;
    }

    if (mode === "unlock") {
      if (pin === state.pin) {
        updateMany({ locked: false });
        buzz(true);
        onClose();
        return;
      }
      setError("That's not the right PIN");
      setPin("");
      buzz(false);
    }
  }

  const isSetup = mode === "setup";
  const isConfirmStep = isSetup && step === "confirm";
  const value = isConfirmStep ? confirm : pin;
  const setter = isConfirmStep ? setConfirm : setPin;

  const title = isSetup
    ? isConfirmStep
      ? "confirm your PIN"
      : "lock for sharing"
    : "owner unlock";

  const subtitle = isSetup
    ? isConfirmStep
      ? "type the same PIN again"
      : "set a PIN so only you can edit. she can still pop balloons, reveal the secret, and read everything."
    : "enter the PIN you set to edit again";

  return (
    <Modal
      visible={mode !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      </Pressable>
      <View style={[styles.center, { paddingBottom: insets.bottom + 40 }]}>
        <View style={[styles.card, { backgroundColor: c.background }]}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: c.muted, borderColor: c.accent },
            ]}
          >
            <Feather
              name={isSetup ? "lock" : "unlock"}
              size={20}
              color={c.plumDeep}
            />
          </View>

          <Text style={[styles.title, { color: c.plumMid }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: c.mutedForeground }]}>
            {subtitle}
          </Text>

          <TextInput
            value={value}
            onChangeText={(v) => setter(v.replace(/[^0-9]/g, "").slice(0, 6))}
            keyboardType="number-pad"
            secureTextEntry
            placeholder="••••"
            placeholderTextColor={c.mutedForeground}
            style={[
              styles.pin,
              {
                color: c.plumMid,
                borderColor: error ? "#c0667e" : c.border,
                backgroundColor: c.surfaceLight,
              },
            ]}
            autoFocus
            maxLength={6}
          />

          {error && (
            <Text style={[styles.error, { color: "#c0667e" }]}>{error}</Text>
          )}

          <View style={styles.row}>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.btn,
                styles.btnGhost,
                {
                  borderColor: c.border,
                  backgroundColor: pressed ? c.muted : "transparent",
                },
              ]}
            >
              <Text style={[styles.btnGhostText, { color: c.mutedForeground }]}>
                cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={submit}
              style={({ pressed }) => [
                styles.btn,
                styles.btnSolid,
                { backgroundColor: pressed ? c.plumSoft : c.plumDeep },
              ]}
            >
              <Text style={[styles.btnSolidText, { color: c.cardForeground }]}>
                {isSetup
                  ? isConfirmStep
                    ? "lock"
                    : "next"
                  : "unlock"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 0.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 20,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 18,
    paddingHorizontal: 4,
  },
  pin: {
    width: "100%",
    borderWidth: 0.5,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 22,
    letterSpacing: 8,
    textAlign: "center",
    marginBottom: 8,
  },
  error: {
    fontSize: 11,
    marginBottom: 6,
    marginTop: 2,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
    width: "100%",
  },
  btn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  btnGhost: {
    borderWidth: 0.5,
  },
  btnSolid: {},
  btnGhostText: {
    fontSize: 13,
  },
  btnSolidText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
