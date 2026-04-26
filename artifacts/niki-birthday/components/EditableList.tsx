import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

type Variant = "numbered" | "hearts";

export default function EditableList({
  label,
  items,
  onChange,
  addLabel,
  variant,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  addLabel: string;
  variant: Variant;
}) {
  const c = useColors();
  const { state } = useBirthday();
  const locked = state.locked;

  function update(i: number, value: string) {
    const next = [...items];
    next[i] = value;
    onChange(next);
  }

  function add() {
    onChange([
      ...items,
      variant === "numbered"
        ? "write your reason here..."
        : "write your promise here...",
    ]);
  }

  function remove(i: number) {
    if (items.length <= 1) return;
    const next = items.filter((_, idx) => idx !== i);
    onChange(next);
  }

  return (
    <View style={styles.section}>
      <Text style={[styles.secLabel, { color: c.mutedForeground }]}>
        {label}
      </Text>
      <View>
        {items.map((item, i) => (
          <View
            key={i}
            style={[
              styles.row,
              {
                borderBottomColor: c.border,
                borderBottomWidth: i === items.length - 1 ? 0 : 0.5,
              },
            ]}
          >
            {variant === "numbered" ? (
              <View
                style={[
                  styles.num,
                  { backgroundColor: c.muted, borderColor: c.accent },
                ]}
              >
                <Text style={{ fontSize: 10, color: c.mutedForeground }}>
                  {i + 1}
                </Text>
              </View>
            ) : (
              <Text style={[styles.heart, { color: c.primary }]}>♡</Text>
            )}
            <TextInput
              value={item}
              onChangeText={(v) => update(i, v)}
              style={[styles.text, { color: c.plumSoft }]}
              multiline
              editable={!locked}
            />
            {!locked && items.length > 1 && (
              <Pressable
                onPress={() => remove(i)}
                style={styles.removeBtn}
                hitSlop={8}
              >
                <Feather name="x" size={14} color={c.mutedForeground} />
              </Pressable>
            )}
          </View>
        ))}
      </View>
      {!locked && (
        <Pressable
          onPress={add}
          style={[
            styles.addBtn,
            { borderColor: c.accent },
          ]}
        >
          <Feather name="plus" size={14} color={c.mutedForeground} />
          <Text style={[styles.addText, { color: c.mutedForeground }]}>
            {addLabel}
          </Text>
        </Pressable>
      )}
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
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 12,
  },
  num: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 0.5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  heart: {
    fontSize: 16,
    width: 18,
    textAlign: "center",
    marginTop: 1,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    padding: 0,
  },
  removeBtn: {
    padding: 4,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 0.5,
    borderStyle: "dashed",
    borderRadius: 10,
    paddingVertical: 11,
    marginTop: 8,
  },
  addText: {
    fontSize: 12,
  },
});
