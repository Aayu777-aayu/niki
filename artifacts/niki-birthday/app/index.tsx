import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import React, { useState, useCallback } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { BirthdayProvider, useBirthday } from "@/context/BirthdayContext";

import BalloonGame from "@/components/BalloonGame";
import BalloonsRow from "@/components/BalloonsRow";
import ClosingCard from "@/components/ClosingCard";
import Confetti from "@/components/Confetti";
import EditBar, { type EditAction } from "@/components/EditBar";
import EditModals, { type EditMode } from "@/components/EditModals";
import EditableList from "@/components/EditableList";
import Hero from "@/components/Hero";
import LetterCard from "@/components/LetterCard";
import LockModal, { type LockMode } from "@/components/LockModal";
import PhotoCarousel from "@/components/PhotoCarousel";
import SecretMessage from "@/components/SecretMessage";

function HomeContent() {
  const c = useColors();
  const { state, update } = useBirthday();
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [editMode, setEditMode] = useState<EditMode>(null);
  const [lockMode, setLockMode] = useState<LockMode>(null);

  const launchConfetti = useCallback(() => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }
    setConfettiTrigger((t) => t + 1);
  }, []);

  function handleEditAction(action: EditAction) {
    if (action === "confetti") {
      launchConfetti();
    } else {
      setEditMode(action);
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: c.background }]}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Hero
          onLongPressUnlock={() => {
            if (state.locked) setLockMode("unlock");
          }}
        />

        <View style={styles.content}>
          <BalloonsRow />
        </View>

        <BalloonGame onComplete={launchConfetti} />

        <PhotoCarousel />

        <LetterCard />

        <EditableList
          label="REASONS I LOVE YOU"
          items={state.reasons}
          onChange={(next) => update("reasons", next)}
          addLabel="add another reason"
          variant="numbered"
        />

        <SecretMessage />

        <EditableList
          label="MY PROMISES TO YOU"
          items={state.promises}
          onChange={(next) => update("promises", next)}
          addLabel="add a promise"
          variant="hearts"
        />

        <ClosingCard onLockPress={() => setLockMode("setup")} />
      </ScrollView>

      <EditBar onPress={handleEditAction} />
      <EditModals mode={editMode} onClose={() => setEditMode(null)} />
      <LockModal mode={lockMode} onClose={() => setLockMode(null)} />
      <Confetti trigger={confettiTrigger} />
    </View>
  );
}

export default function Home() {
  return (
    <BirthdayProvider>
      <HomeContent />
    </BirthdayProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },
});
