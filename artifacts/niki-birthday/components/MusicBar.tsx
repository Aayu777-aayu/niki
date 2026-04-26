import { Feather } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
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

function WaveBar({ delay, playing }: { delay: number; playing: boolean }) {
  const c = useColors();
  const h = useSharedValue(4);

  useEffect(() => {
    if (playing) {
      h.value = withRepeat(
        withSequence(
          withTiming(14, { duration: 600, easing: Easing.inOut(Easing.ease) }),
          withTiming(4, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    } else {
      h.value = withTiming(4, { duration: 200 });
    }
  }, [playing, h]);

  const style = useAnimatedStyle(() => ({ height: h.value }));

  return (
    <Animated.View
      style={[
        { width: 3, borderRadius: 2, backgroundColor: c.primary, opacity: 0.7 },
        style,
        { marginLeft: delay > 0 ? 2 : 0 },
      ]}
    />
  );
}

export default function MusicBar() {
  const c = useColors();
  const { state } = useBirthday();
  const [playing, setPlaying] = React.useState(false);

  return (
    <View style={[styles.bar, { borderColor: c.pinkMute, backgroundColor: "rgba(255,255,255,0.06)" }]}>
      <Pressable
        onPress={() => setPlaying((p) => !p)}
        style={[styles.playBtn, { backgroundColor: c.primary }]}
      >
        <Feather
          name={playing ? "pause" : "play"}
          size={11}
          color={c.plumDeep}
          style={{ marginLeft: playing ? 0 : 2 }}
        />
      </Pressable>
      <View style={styles.info}>
        <Text style={[styles.title, { color: c.pinkSoft }]} numberOfLines={1}>
          {state.songTitle}
        </Text>
        <Text style={[styles.artist, { color: c.pinkMute }]} numberOfLines={1}>
          {state.songArtist}
        </Text>
      </View>
      <View style={styles.wave}>
        {[0, 1, 2, 3, 4].map((i) => (
          <WaveBar key={i} delay={i} playing={playing} />
        ))}
      </View>
      <Pressable
        onPress={async () => {
          if (!state.songUri) return;
          const canOpen = await Linking.canOpenURL(state.songUri);
          if (canOpen) {
            await Linking.openURL(state.songUri);
          }
        }}
        disabled={!state.songUri}
        style={({ pressed }) => [
          styles.linkBtn,
          {
            backgroundColor: c.surfaceLight,
            opacity: state.songUri ? 1 : 0.35,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          },
        ]}
      >
        <Feather
          name="external-link"
          size={11}
          color={state.songUri ? c.pinkSoft : c.pinkMute}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 0.5,
    width: "100%",
  },
  playBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 12,
  },
  artist: {
    fontSize: 10,
    marginTop: 1,
  },
  wave: {
    flexDirection: "row",
    alignItems: "center",
    height: 14,
  },
  linkBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});
