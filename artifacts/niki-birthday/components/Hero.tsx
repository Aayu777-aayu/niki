import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";
import { useBirthday } from "@/context/BirthdayContext";
import MusicBar from "@/components/MusicBar";

const fontDisplay = "PlayfairDisplay_500Medium_Italic";
const fontDisplayRegular = "PlayfairDisplay_400Regular";

export default function Hero({
  onLongPressUnlock,
}: {
  onLongPressUnlock?: () => void;
}) {
  const c = useColors();
  const { state, update } = useBirthday();
  const locked = state.locked;

  async function pickHero() {
    if (locked) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!res.canceled && res.assets[0]) {
      update("heroPhoto", res.assets[0].uri);
    }
  }

  // Floating sparkles
  const float1 = useSharedValue(0);
  const float2 = useSharedValue(0);
  React.useEffect(() => {
    float1.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    float2.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [float1, float2]);

  const sparkle1Style = useAnimatedStyle(() => ({
    transform: [{ translateY: -float1.value * 8 }],
    opacity: 0.6 + float1.value * 0.4,
  }));
  const sparkle2Style = useAnimatedStyle(() => ({
    transform: [{ translateY: -float2.value * 10 }],
    opacity: 0.4 + float2.value * 0.5,
  }));

  return (
    <View style={[styles.hero, { backgroundColor: c.plumDeep }]}>
      <Pressable
        onLongPress={onLongPressUnlock}
        delayLongPress={700}
        style={[styles.sparkle, { top: 22, left: 18, padding: 14 }]}
      >
        <Animated.View style={sparkle1Style}>
          <Text style={{ color: c.accent, fontSize: 14 }}>♡</Text>
        </Animated.View>
      </Pressable>
      <Animated.View style={[styles.sparkle, { top: 54, right: 30 }, sparkle2Style]}>
        <Text style={{ color: c.pinkAccent, fontSize: 18 }}>✦</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle, { bottom: 80, left: 24 }, sparkle2Style]}>
        <Text style={{ color: c.accent, fontSize: 12 }}>✦</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle, { bottom: 110, right: 22 }, sparkle1Style]}>
        <Text style={{ color: c.pinkAccent, fontSize: 14 }}>♡</Text>
      </Animated.View>

      <Pressable onPress={pickHero} style={styles.photoWrap} disabled={locked}>
        {state.heroPhoto ? (
          <Image source={{ uri: state.heroPhoto }} style={styles.photo} contentFit="cover" />
        ) : (
          <View style={[styles.photoEmpty, { borderColor: c.pinkMute }]}>
            {locked ? (
              <Text style={{ fontSize: 28, color: c.accent }}>♡</Text>
            ) : (
              <>
                <Feather name="camera" size={20} color={c.accent} />
                <Text style={[styles.photoLabel, { color: c.pinkMute }]}>tap to add photo</Text>
              </>
            )}
          </View>
        )}
      </Pressable>

      <View style={[styles.badge, { borderColor: c.pinkMute }]}>
        <Text style={[styles.badgeText, { color: c.accent }]}>
          {state.ageBadge.toUpperCase()}
        </Text>
      </View>

      <Text style={[styles.name, { color: c.pinkSoft, fontFamily: fontDisplayRegular }]}>
        {state.name}
      </Text>
      <Text style={[styles.sub, { color: c.accent, fontFamily: fontDisplay }]}>
        {state.subtitle}
      </Text>

      <MusicBar />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingTop: 56,
    paddingBottom: 38,
    paddingHorizontal: 24,
    alignItems: "center",
    overflow: "hidden",
  },
  sparkle: {
    position: "absolute",
  },
  photoWrap: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 16,
    overflow: "hidden",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  photoEmpty: {
    width: "100%",
    height: "100%",
    borderRadius: 55,
    borderWidth: 2,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  photoLabel: {
    fontSize: 10,
    textAlign: "center",
  },
  badge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 0.5,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: 10,
    letterSpacing: 3,
    fontWeight: "300",
  },
  name: {
    fontSize: 44,
    lineHeight: 48,
    marginBottom: 6,
    textAlign: "center",
  },
  sub: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: "center",
  },
});
