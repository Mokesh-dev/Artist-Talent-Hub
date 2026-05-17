import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type ArtForm, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ART_FORMS: ArtForm[] = [
  "Yakshagana", "Bharatanatyam", "Kathakali", "Kuchipudi", "Madhubani",
  "Warli", "Tanjore", "Pattachitra", "Gond", "Kolam", "Folk Music", "Puppet Theatre",
];

const BASE_URL = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : "";

export default function AddArtworkScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { myProfile, addArtwork } = useApp();
  const [title, setTitle] = useState("");
  const [artForm, setArtForm] = useState<ArtForm | null>(null);
  const [medium, setMedium] = useState("");
  const [description, setDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateDescription = async () => {
    if (!title.trim() || !artForm) {
      Alert.alert("Required", "Please enter a title and select an art form first.");
      return;
    }
    setIsGenerating(true);
    try {
      const response = await fetch(`${BASE_URL}/api/ai/describe-artwork`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artworkTitle: title.trim(),
          artForm,
          medium: medium.trim(),
          artistName: myProfile?.name ?? "Anonymous Artist",
        }),
      });
      if (!response.ok) throw new Error("Failed");
      const data = await response.json() as { description: string };
      setDescription(data.description);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert("Error", "Could not generate description. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = () => {
    if (!title.trim() || !artForm) {
      Alert.alert("Required", "Please fill in title and art form.");
      return;
    }
    if (!myProfile) {
      Alert.alert("No Profile", "Please create your artist profile first.");
      router.push("/create-profile");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addArtwork({
      id: `aw_${Date.now()}`,
      artistId: myProfile.id,
      artistName: myProfile.name,
      title: title.trim(),
      artForm,
      medium: medium.trim() || artForm,
      description: description.trim() || `A beautiful ${artForm} artwork by ${myProfile.name}.`,
      imageKey: `custom_${Date.now()}`,
      likes: 0,
      liked: false,
    });

    Alert.alert("Added!", "Your artwork has been added to the showcase.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Feather name="x" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Add Artwork</Text>
        <Pressable onPress={handleSubmit}>
          <Text style={[styles.saveText, { color: colors.primary }]}>Post</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.field, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.foreground }]}
            placeholder="Artwork Title"
            placeholderTextColor={colors.mutedForeground}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Art Form</Text>
        <View style={styles.artForms}>
          {ART_FORMS.map((form) => (
            <Pressable
              key={form}
              style={[
                styles.chip,
                {
                  backgroundColor: artForm === form ? colors.primary : colors.muted,
                  borderColor: artForm === form ? colors.primary : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setArtForm(form);
              }}
            >
              <Text style={[styles.chipText, { color: artForm === form ? "#fff" : colors.mutedForeground }]}>
                {form}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.field, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.foreground }]}
            placeholder="Medium (e.g. Acrylic on canvas)"
            placeholderTextColor={colors.mutedForeground}
            value={medium}
            onChangeText={setMedium}
          />
        </View>

        <View style={[styles.field, { backgroundColor: colors.muted, borderColor: colors.border, minHeight: 100 }]}>
          <TextInput
            style={[styles.input, { color: colors.foreground }]}
            placeholder="Description of your artwork..."
            placeholderTextColor={colors.mutedForeground}
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </View>

        <Pressable
          style={[styles.aiBtn, { borderColor: `${colors.primary}40`, backgroundColor: `${colors.primary}10` }]}
          onPress={handleGenerateDescription}
          disabled={isGenerating}
        >
          <Feather name="cpu" size={14} color={colors.primary} />
          <Text style={[styles.aiBtnText, { color: colors.primary }]}>
            {isGenerating ? "Generating..." : "Generate Description with AI"}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.submitBtn, { backgroundColor: colors.primary }]}
          onPress={handleSubmit}
        >
          <Feather name="image" size={16} color="#fff" />
          <Text style={styles.submitBtnText}>Post Artwork</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: "700" },
  saveText: { fontSize: 15, fontWeight: "700" },
  content: { padding: 16, gap: 12 },
  field: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  input: { fontSize: 14 },
  sectionLabel: { fontSize: 13, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  artForms: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: "600" },
  aiBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  aiBtnText: { fontSize: 13, fontWeight: "600" },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  submitBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
