import React, { useEffect, useMemo } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

const COLORS = [
  "#c890b8",
  "#fdf0f8",
  "#d4a8c7",
  "#e8c4df",
  "#b87fa8",
  "#ffffff",
  "#f7c5e8",
  "#ffe0f5",
];

type Piece = {
  id: number;
  startX: number;
  endX: number;
  size: number;
  color: string;
  shape: "rect" | "circle";
  delay: number;
  duration: number;
  rotateEnd: number;
};

function ConfettiPiece({ piece, height }: { piece: Piece; height: number }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      piece.delay,
      withTiming(1, {
        duration: piece.duration,
        easing: Easing.out(Easing.quad),
      }),
    );
  }, [t, piece.delay, piece.duration]);

  const style = useAnimatedStyle(() => {
    const translateY = -40 + t.value * (height + 80);
    const translateX = piece.startX + (piece.endX - piece.startX) * t.value;
    const rotate = `${piece.rotateEnd * t.value}deg`;
    const opacity =
      t.value < 0.05 ? t.value / 0.05 : t.value > 0.9 ? (1 - t.value) / 0.1 : 1;
    return {
      transform: [
        { translateX },
        { translateY },
        { rotate },
      ],
      opacity,
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          width: piece.size,
          height: piece.shape === "circle" ? piece.size : piece.size * 0.5,
          backgroundColor: piece.color,
          borderRadius: piece.shape === "circle" ? piece.size / 2 : 1,
        },
        style,
      ]}
    />
  );
}

export default function Confetti({ trigger }: { trigger: number }) {
  const { width, height } = Dimensions.get("window");

  const pieces = useMemo<Piece[]>(() => {
    return Array.from({ length: 100 }).map((_, i) => {
      const startX = Math.random() * width;
      return {
        id: i + trigger * 1000,
        startX,
        endX: startX + (Math.random() - 0.5) * 200,
        size: 6 + Math.random() * 8,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
        shape: Math.random() > 0.5 ? "rect" : "circle",
        delay: Math.random() * 600,
        duration: 2200 + Math.random() * 1500,
        rotateEnd: (Math.random() - 0.5) * 720,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  if (trigger === 0) return null;

  return (
    <View pointerEvents="none" style={styles.overlay}>
      {pieces.map((p) => (
        <ConfettiPiece key={p.id} piece={p} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  piece: {
    position: "absolute",
    top: 0,
    left: 0,
  },
});
