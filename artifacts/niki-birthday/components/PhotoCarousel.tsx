import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";

const ICONS = ["✦", "♡", "✧", "✿", "❀"];

export default function PhotoCarousel() {
  const c = useColors();
  const { state, update } = useBirthday();
  const locked = state.locked;
  const [idx, setIdx] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const [width, setWidth] = useState(Dimensions.get("window").width - 40);

  async function pickImage(slot: number) {
    if (locked) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!res.canceled && res.assets[0]) {
      const next = [...state.carouselPhotos];
      next[slot] = res.assets[0].uri;
      update("carouselPhotos", next);
    }
  }

  function onScrollEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const x = e.nativeEvent.contentOffset.x;
    const i = Math.round(x / width);
    setIdx(i);
  }

  function goTo(i: number) {
    const next = Math.max(0, Math.min(4, i));
    setIdx(next);
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
  }

  function updateCaption(text: string) {
    const next = [...state.carouselCaptions];
    next[idx] = text;
    update("carouselCaptions", next);
  }

  return (
    <View style={styles.section}>
      <Text style={[styles.secLabel, { color: c.mutedForeground }]}>
        OUR MEMORIES
      </Text>
      <View
        style={styles.carouselWrap}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          style={styles.track}
        >
          {state.carouselPhotos.map((uri, i) => (
            <Pressable
              key={i}
              onPress={() => pickImage(i)}
              style={[
                styles.slide,
                {
                  width,
                  borderColor: c.accent,
                  backgroundColor: c.muted,
                },
              ]}
            >
              {uri ? (
                <Image
                  source={{ uri }}
                  style={styles.slideImage}
                  contentFit="cover"
                />
              ) : (
                <View style={styles.slideEmpty}>
                  <Text
                    style={[styles.slideIcon, { color: c.mutedForeground }]}
                  >
                    {ICONS[i]}
                  </Text>
                  <Text
                    style={[styles.slideLabel, { color: c.mutedForeground }]}
                  >
                    {locked
                      ? `memory ${i + 1}`
                      : `tap to add memory ${i + 1}`}
                  </Text>
                  {!locked && (
                    <Feather
                      name="image"
                      size={14}
                      color={c.mutedForeground}
                      style={{ marginTop: 6, opacity: 0.6 }}
                    />
                  )}
                </View>
              )}
            </Pressable>
          ))}
        </ScrollView>

        <Pressable
          onPress={() => goTo(idx - 1)}
          style={[styles.nav, styles.prev, { borderColor: c.border }]}
          disabled={idx === 0}
        >
          <Feather
            name="chevron-left"
            size={16}
            color={idx === 0 ? c.border : c.foreground}
          />
        </Pressable>
        <Pressable
          onPress={() => goTo(idx + 1)}
          style={[styles.nav, styles.next, { borderColor: c.border }]}
          disabled={idx === 4}
        >
          <Feather
            name="chevron-right"
            size={16}
            color={idx === 4 ? c.border : c.foreground}
          />
        </Pressable>
      </View>

      <View style={styles.dots}>
        {state.carouselPhotos.map((_, i) => (
          <Pressable
            key={i}
            onPress={() => goTo(i)}
            style={[
              styles.dot,
              {
                backgroundColor: i === idx ? c.primary : c.accent,
                width: i === idx ? 18 : 6,
              },
            ]}
          />
        ))}
      </View>

      <TextInput
        value={state.carouselCaptions[idx] ?? ""}
        onChangeText={updateCaption}
        placeholder="add a caption for this memory..."
        placeholderTextColor={c.mutedForeground}
        style={[styles.caption, { color: c.plumMid }]}
        multiline
        editable={!locked}
      />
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
  carouselWrap: {
    position: "relative",
    borderRadius: 14,
    overflow: "hidden",
  },
  track: {
    borderRadius: 14,
  },
  slide: {
    aspectRatio: 4 / 3,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  slideImage: {
    width: "100%",
    height: "100%",
  },
  slideEmpty: {
    alignItems: "center",
    justifyContent: "center",
  },
  slideIcon: {
    fontSize: 24,
    opacity: 0.5,
    marginBottom: 8,
  },
  slideLabel: {
    fontSize: 12,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  nav: {
    position: "absolute",
    top: "42%",
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderWidth: 0.5,
    alignItems: "center",
    justifyContent: "center",
  },
  prev: { left: 6 },
  next: { right: 6 },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  caption: {
    fontFamily: "PlayfairDisplay_400Regular_Italic",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    minHeight: 24,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});
